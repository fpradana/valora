import {createHmac} from 'node:crypto';
import {DomainError,inScope} from './domain.mjs';
import {stageCashMovementRequest,previewCashMovementDecision,decideCashMovementRequest,validateCashMovementRequests,activeCashScope} from './finance.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
import {permissionRehearsalEnabled,rehearsalDecision} from './permission-runtime-v20.mjs';
import {checkCredentials} from './auth.mjs';
import {verifyMfa,mfaStatus} from './mfa9985.mjs';
import {canonicalJson} from './canonical-json9970.mjs';
import {commandFingerprint,matchesCommandFingerprint} from './command-fingerprint9970.mjs';
import {commandScope} from './command-reconciliation9932.mjs';
import {validCommandKey} from './command-recovery9931.mjs';

const root='cash/requests';
const stageFields=['expected_revision','branch','location','direction','amount_idr','expected_idr','reason','evidence','synthetic'];
const decisionFields=['expected_revision','request_id','decision'];
const roles=['Manager','Admin'];
const require=(condition,code,message,status=409)=>{if(!condition)throw new DomainError(code,message,status)};
const exact=(b,keys)=>require(Object.keys(b).length===keys.length&&keys.every(k=>Object.hasOwn(b,k)),'INVALID_FIELD','Field request tidak sesuai.',422);
const scope=(r,x)=>x.tenant===r.tenant&&x.branch===r.branch&&x.location===r.location;
export function cashRequestRoute(method,path){
 return (method==='GET'&&path===root)||(method==='POST'&&[root+'/stage/preview',root+'/stage',root+'/decision/preview',root+'/decision'].includes(path));
}
export function cashRequestCommand(s,u,method,path,b,token,idem,now=Date.now()){
 require(permissionRehearsalEnabled(),'NOT_FOUND','Endpoint tidak tersedia.',404);
 const a=u&&Object.hasOwn(s.accounts||{},u.id)?s.accounts[u.id]:null;
 require(a&&a.active===true&&roles.includes(a.role)&&rehearsalDecision(s,u,method,path).allowed,'SCOPE_DENIED','Akses kas tidak tersedia.',403);
 const revision=readStagedPolicy(s,a.tenant).revision;
 if(method==='GET'){
  const positions=s.cash.filter(r=>inScope(a,r)&&activeCashScope(s,r)&&s.cash.filter(x=>scope(r,x)).length===1).map(({branch,location,amount})=>({branch,location,amount}));
  return {revision,can_reauthenticate:!!a.mfa&&mfaStatus(a).configured,positions,requests:(s.cash_movement_requests??[]).filter(r=>inScope(a,r)&&Number.isSafeInteger(r.policy_revision))};
 }
 const stage=path.includes('/stage'),previewOnly=path.endsWith('/preview');
 const keys=stage?stageFields:decisionFields;
 exact(b,previewOnly?keys:[...keys,'snapshot','password','mfa_code']);
 require(b.expected_revision===revision,'PERMISSION_REVISION_CONFLICT','Kebijakan sudah berubah. Muat ulang.');
 const fields=Object.fromEntries(keys.map(k=>[k,b[k]]));
 let key,hash;
 const actorScope=commandScope(a);
 if(!previewOnly){
  require(validCommandKey(idem),'IDEMPOTENCY_REQUIRED','Kunci operasi wajib diberikan.',400);
  key=a.id+'|'+idem;
  const payload={...fields,snapshot:b.snapshot}; // Credentials never enter command fingerprints or receipts.
  const previous=s.commands[key];
  if(previous){
   require(previous.scope===actorScope,'IDEMPOTENCY_SCOPE_CHANGED','Scope operasi berubah.');
   require(previous.state!=='SEALED','COMMAND_KEY_SEALED','Kunci operasi telah ditutup.');
   require(matchesCommandFingerprint(previous.hash,method,path,payload,key),'IDEMPOTENCY_CONFLICT','Kunci telah digunakan untuk payload berbeda.');
   return structuredClone(previous.result);
  }
  hash=commandFingerprint(method,path,payload,key);
 }
 const receipt=result=>{
  s.commands[key]={hash,scope:actorScope,tenant:a.tenant,resource_id:result.id,result:structuredClone(result)};
  return result;
 };

 let preview;
 if(stage){
  const {id,created_at,...request}=stageCashMovementRequest(structuredClone(s),a,fields);
  preview={request,before_idr:request.expected_idr,after_idr:String(BigInt(request.expected_idr)+(request.direction==='DEPOSIT'?BigInt(request.amount_idr):-BigInt(request.amount_idr)))};
 }else{
  preview=previewCashMovementDecision(s,a,b.request_id,b.decision);
  require(Number.isSafeInteger(preview.request.policy_revision),'REQUEST_CONFLICT','Request tidak tersedia melalui API.');
  require(b.decision==='REJECT'||preview.request.policy_revision===revision,'PERMISSION_REVISION_CONFLICT','Revisi pengajuan berubah. Tolak dan ajukan ulang.');
  validateCashMovementRequests(s);
 }
 const r=preview.request;
 // Bind to the session, canonical actor, policy revision and scoped event history (including balance ABA).
 const snapshot=createHmac('sha256',token).update(canonicalJson([a.id,a.role,a.branch??null,a.location??null,a.credential_version??0,a.assignment_version??0,fields,preview,s.events.filter(x=>scope(r,x)).map(x=>x.id)])).digest('hex');
 if(previewOnly)return {...preview,snapshot};
 require(b.snapshot===snapshot,'CASH_REQUEST_PREVIEW_CONFLICT','Preview berubah. Review kembali.');
 require(a.mfa&&mfaStatus(a).configured,'MFA_REQUIRED','Aktifkan MFA sebelum mengajukan atau memutuskan mutasi kas.',403);
 const checked=checkCredentials(s,a.username,b.password,now,account=>account.id===a.id?verifyMfa(s,account,b.mfa_code,undefined,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'});
 if(checked.error)return checked;
 if(stage){
  const request=stageCashMovementRequest(s,a,fields);
  const saved=s.cash_movement_requests.find(x=>x.id===request.id);
  saved.policy_revision=revision;
  const event=s.events.find(e=>e.kind==='CASH_MOVEMENT_REQUESTED'&&e.data?.request_id===saved.id);
  event.data.request_snapshot=structuredClone(saved);
  validateCashMovementRequests(s);
  return receipt(structuredClone(saved));
 }
 const result=decideCashMovementRequest(s,a,b.request_id,b.decision,preview);
 validateCashMovementRequests(s);
 return receipt(result);
}
