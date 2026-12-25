import {operatorDirectory,operatorPreview,operatorCommit} from './permission-operator-v20.mjs';
import {sessionDirectory,previewSessionRevocation,commitSessionRevocation} from './permission-session-control-v20.mjs';
import {operationalOverview} from './permission-oversight-v20.mjs';
import {governanceRehearsalEnabled} from './permission-pg-config-v20.mjs';
import {sessionAccount} from './session-identity-v20.mjs';
// Isolated JSON or disposable PostgreSQL governance rehearsal. No access to legacy business routes.
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {governanceMakerDirectory,governanceMakerPreview,governanceMakerCommit,DomainError,governanceReviewDirectory,governanceReviewPreview,governanceReviewCommit,governanceReviewRejectPreview,governanceReviewRejectCommit,governanceRateDirectory,governanceRatePreview,governanceRateCommit,governanceCustomerDirectory,governanceCustomerPreview,governanceCustomerCommit,governanceCustomerRegisterDirectory,governanceCustomerRegisterPreview,governanceCustomerRegisterCommit,governanceBalanceDirectory,governanceStockMinimumPreview,governanceStockMinimumCommit,governanceStockTransferDirectory,governanceStockTransferPreview,governanceStockTransferCommit} from './domain.mjs';
import {checkCredentials,publicUser,revoke} from './auth.mjs';
import {verifyMfa,mfaStatus} from './mfa9985.mjs';
import {sessionIsLive,idleFields,idleSessionSeconds} from './idle-session9988.mjs';
import {requireSessionBinding} from './session-binding9968.mjs';
import {readStagedPolicy,reviseStagedPolicy} from './permission-storage-v20.mjs';
import {assignmentDirectory,previewAdminAssignment,commitAdminAssignment} from './permission-assignment-v20.mjs';
import {previewPermissionImpact} from './permission-impact-v20.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const fail=(code,message,status)=>{throw new DomainError(code,message,status)};
export const governanceEnabled=governanceRehearsalEnabled;
const enabled=()=>{if(!governanceEnabled())fail('NOT_FOUND','Endpoint tidak tersedia.',404)};
const stamp=a=>hash(JSON.stringify([a.id,a.tenant,a.role,a.credential_version??0,a.assignment_version??0,a.mfa?.secret]));
function eligible(a){return a?.active===true&&a.role==='SuperAdmin'&&a.governance_enabled===true&&a.branch==null&&a.location==null&&!!a.mfa&&mfaStatus(a).configured}
function checkedPolicy(s,tenant){try{return readStagedPolicy(s,tenant)}catch{fail('POLICY_UNAVAILABLE','Kebijakan permission tidak tersedia.',503)}}
const exact=(body,keys)=>Object.keys(body).length===keys.length&&keys.every(k=>Object.hasOwn(body,k));
const fields=(body,keys)=>{if(!exact(body,keys))fail('INVALID_FIELD','Field request tidak sesuai.',422)};
function event(s,a,kind,data,now){s.events??=[];s.events.push({id:randomUUID(),tenant:a.tenant,branch:null,location:null,transaction_id:null,actor:a.id,kind,at:new Date(now).toISOString(),data})}
function verify(s,a,code,now){if(!eligible(a))return {error:'AUTH_FAILED',status:401,message:'Akun governance tidak tersedia.'};return verifyMfa(s,a,code,undefined,now)}
export function governanceLogin(s,body,previousToken,now=Date.now()){
 enabled();fields(body,['username','password','mfa_code']);
 const checked=checkCredentials(s,body.username,body.password,now,a=>{if(!eligible(a))return {error:'AUTH_FAILED',status:401,message:'Akun governance tidak tersedia.'};checkedPolicy(s,a.tenant);return verify(s,a,body.mfa_code,now)},true);
 if(checked.error)return checked;const a=checked.account;
 // Single short session; never create a normal application session.
 for(const [k,v] of Object.entries(s.sessions))if(v.user_id===a.id)delete s.sessions[k];
 revoke(s,previousToken);const token=randomBytes(32).toString('hex'),expires=now+900000,idleSeconds=Math.min(300,idleSessionSeconds()||300);
 s.sessions[hash(token)]={user_id:a.id,expires,governance:true,stamp:stamp(a),...idleFields(now,expires,idleSeconds)};
 event(s,a,'SUPER_ADMIN_GOVERNANCE_LOGIN',{account_id:a.id},now);
 return {token,user:publicUser(a),maxAge:900,idleSeconds,scope:'PERMISSION_REHEARSAL'};
}
function actor(s,token,binding,now){enabled();if(!binding)fail('SESSION_BINDING_REQUIRED','Binding sesi wajib.',428);
 const key=typeof token==='string'&&/^[a-f0-9]{64}$/.test(token)?hash(token):null,e=key&&Object.hasOwn(s.sessions||{},key)?s.sessions[key]:null,a=sessionAccount(s,e,'governance');
 if(e?.governance!==true||!sessionIsLive(e,now)||!eligible(a)||e.stamp!==stamp(a))fail('SESSION_EXPIRED','Sesi governance tidak valid.',401);
 requireSessionBinding(binding,token,publicUser(a));return a;
}
function proposal(s,a,body){const p=checkedPolicy(s,a.tenant);if(body.expected_revision!==p.revision)fail('PERMISSION_REVISION_CONFLICT','Kebijakan sudah berubah. Muat ulang.',409);let preview;try{preview=previewPermissionImpact(s,a.tenant,body.role,body.proposed)}catch{fail('INVALID_PERMISSION_POLICY','Konfigurasi permission tidak valid.',422)}return preview}
export function governanceCommand(s,token,binding,method,path,body,now=Date.now()){
 const a=actor(s,token,binding,now);
 if(method==='POST'&&path==='permissions/admin/logout'){fields(body,[]);revoke(s,token);event(s,a,'SUPER_ADMIN_GOVERNANCE_LOGOUT',{account_id:a.id},now);return {ok:true}}
 if(method==='GET'&&path==='permissions/admin/policy')return {scope:'PERMISSION_REHEARSAL',policy:checkedPolicy(s,a.tenant),runtimeCoverage:'PARTIAL'};
 if(method==='GET'&&path==='permissions/admin/history'){const p=checkedPolicy(s,a.tenant),history=s.permission_history.filter(e=>e.tenant===a.tenant);return {revision:p.revision,total:history.length,entries:history.slice(-50).reverse().map(({id,actor,revision,at,policy})=>({id,actor,revision,at,policy}))};}
 if(method==='GET'&&path==='permissions/admin/overview')return operationalOverview(s,a,now);
 if(method==='GET'&&path==='permissions/admin/rates')return governanceRateDirectory(s,a);
 const rateFields=['expected_revision','rate_id','expected_version','buy','sell','reason'];
 if(method==='POST'&&path==='permissions/admin/rate-preview'){fields(body,rateFields);return governanceRatePreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/rate'){
  fields(body,[...rateFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceRatePreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('RATE_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;
  return governanceRateCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/customers')return governanceCustomerDirectory(s,a);
 const customerFields=['expected_revision','customer_id','expected_hash','label','reason'];
 if(method==='POST'&&path==='permissions/admin/customer-preview'){fields(body,customerFields);return governanceCustomerPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/customer'){
  fields(body,[...customerFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceCustomerPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('CUSTOMER_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceCustomerCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/customer-register')return governanceCustomerRegisterDirectory(s,a);
 const customerRegisterFields=['expected_revision','branch','label','type','reason'];
 if(method==='POST'&&path==='permissions/admin/customer-register-preview'){fields(body,customerRegisterFields);return governanceCustomerRegisterPreview(s,a,body);}
 if(method==='POST'&&path==='permissions/admin/customer-register'){
  fields(body,[...customerRegisterFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceCustomerRegisterPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('CUSTOMER_REGISTER_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceCustomerRegisterCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/balances')return governanceBalanceDirectory(s,a);
 const stockFields=['expected_revision','stock_id','expected_hash','minimum','reason'];
 if(method==='POST'&&path==='permissions/admin/stock-minimum-preview'){fields(body,stockFields);return governanceStockMinimumPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/stock-minimum'){
  fields(body,[...stockFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceStockMinimumPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('STOCK_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceStockMinimumCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/stock-transfers')return governanceStockTransferDirectory(s,a);
 const transferFields=['expected_revision','transfer_id','expected_hash','evidence','reason'];
 if(method==='POST'&&path==='permissions/admin/stock-transfer-preview'){fields(body,transferFields);return governanceStockTransferPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/stock-transfer-receive'){
  fields(body,[...transferFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceStockTransferPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('STOCK_TRANSFER_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceStockTransferCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/operator')return operatorDirectory(s,a);
 const operatorFields=['expected_revision','expected_version','action','branch','location','actual_idr','reason'];
 if(method==='POST'&&path==='permissions/admin/operator-preview'){fields(body,operatorFields);return operatorPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/operator'){
  fields(body,[...operatorFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=operatorPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('OPERATOR_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return operatorCommit(s,a,request,true,now);
 }
 if(method==='GET'&&path==='permissions/admin/maker')return governanceMakerDirectory(s,a);
 const makerFields=['expected_revision','expected_context_version','action','transaction_id','expected_version','details','reason'];
 if(method==='POST'&&path==='permissions/admin/maker-preview'){fields(body,makerFields);return governanceMakerPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/maker'){
  fields(body,[...makerFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceMakerPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('MAKER_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceMakerCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/reviews')return governanceReviewDirectory(s,a);
 const reviewFields=['expected_revision','transaction_id','expected_version','expected_hash','reason'];
 if(method==='POST'&&path==='permissions/admin/review-preview'){fields(body,reviewFields);return governanceReviewPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/review'){
  fields(body,[...reviewFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceReviewPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('REVIEW_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceReviewCommit(s,a,request,true);
 }
 if(method==='POST'&&path==='permissions/admin/review-reject-preview'){fields(body,reviewFields);return governanceReviewRejectPreview(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/review-reject'){
  fields(body,[...reviewFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=governanceReviewRejectPreview(s,a,request);if(preview.snapshot!==request.snapshot)fail('REVIEW_PREVIEW_CONFLICT','Preview berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;return governanceReviewRejectCommit(s,a,request,true);
 }
 if(method==='GET'&&path==='permissions/admin/sessions')return sessionDirectory(s,a);
 const revokeFields=['expected_revision','account_id','reason'];
 if(method==='POST'&&path==='permissions/admin/session-preview'){fields(body,revokeFields);return previewSessionRevocation(s,a,body);}
 if(method==='POST'&&path==='permissions/admin/session-revoke'){
  fields(body,[...revokeFields,'snapshot','password','mfa_code']);const {password,mfa_code,...request}=body;
  const preview=previewSessionRevocation(s,a,request);if(preview.snapshot!==request.snapshot)fail('SESSION_REVOCATION_CONFLICT','Sesi akun berubah. Review kembali.',409);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;
  const saved=commitSessionRevocation(s,a,request,true);event(s,a,'OPERATIONAL_SESSIONS_REVOKED',saved,now);return {ok:true,...saved};
 }
 if(method==='GET'&&path==='permissions/admin/assignments')return assignmentDirectory(s,a);
 const assignmentFields=['expected_revision','expected_version','account_id','branch','location','reason'];
 if(method==='POST'&&path==='permissions/admin/assignment-preview'){fields(body,assignmentFields);return previewAdminAssignment(s,a,body);}
 if(method==='PUT'&&path==='permissions/admin/assignment'){
  fields(body,[...assignmentFields,'password','mfa_code']);const {password,mfa_code,...proposal}=body;previewAdminAssignment(s,a,proposal);
  const checked=checkCredentials(s,a.username,password,now,u=>u.id===a.id?verify(s,u,mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;
  const saved=commitAdminAssignment(s,a,proposal,true);event(s,a,'ADMIN_OPERATOR_ASSIGNMENT_CHANGED',saved,now);return {ok:true,...saved};
 }
 if(method==='POST'&&path==='permissions/admin/preview'){fields(body,['expected_revision','role','proposed']);return proposal(s,a,body)}
 if(method==='PUT'&&path==='permissions/admin/policy'){
  fields(body,['expected_revision','role','proposed','password','mfa_code']);const preview=proposal(s,a,body);if(!preview.changes.length)fail('PERMISSION_NO_CHANGE','Tidak ada perubahan permission.',422);
  // Fresh password + unused TOTP in this same write transaction. No client-supplied reauth boolean.
  const checked=checkCredentials(s,a.username,body.password,now,u=>u.id===a.id?verify(s,u,body.mfa_code,now):{error:'AUTH_FAILED',status:401,message:'Akun tidak sesuai.'},true);
  if(checked.error)return checked;
  const saved=reviseStagedPolicy(s,{id:a.id,reauthenticated:true},a.tenant,body.expected_revision,body.role,body.proposed);
  event(s,a,'PERMISSION_POLICY_CHANGED',{role:body.role,previous_revision:body.expected_revision,revision:saved.revision,changes:preview.changes},now);
  return {ok:true,policy:saved,changes:preview.changes,scope:'PERMISSION_REHEARSAL'};
 }
 fail('NOT_FOUND','Endpoint tidak tersedia.',404);
}
