// Operator-controlled evidence gate. A structural check, not independent certification.
import {readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {join,resolve,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {VERSION} from '../src/version.mjs';
import {candidateFingerprint,assertCandidate} from './candidate-source-v20.mjs';
import {readAcceptance,validateAcceptance} from './acceptance97.mjs';
import {verifyFolders,assertBuildIdentity} from './release-gate99.mjs';
import {verifySecurityEvidence} from './security-gate9991.mjs';
import {loadSandbox} from './beta-local.mjs';
import {publicHost} from '../src/beta-gateway.mjs';
const project=resolve(fileURLToPath(new URL('..',import.meta.url)));
export const HOST_CHECKS=Object.freeze(['trusted-tls-dns-firewall','production-browser-navigation-assets','invitation-session-cookie-binding','role-isolation-mfa-logout','bns-bnb-review-invoice-download','lku-feedback-exports','backup-restore-reset-isolation','dependency-and-host-security-review','synthetic-only-and-invite-revocation','operator-release-approval']);
const requireOk=(ok,label)=>{if(!ok)throw Error('Beta release blocked: '+label);};
const ref=v=>typeof v==='string'&&v.trim()===v&&v.length>=3&&v.length<=240&&!/[\r\n\x00-\x1f]/.test(v);
const blank=id=>({id,status:'NOT_RUN',reviewer:'',evidence:'',note:''});
export function makeReview(id,host,trace=readAcceptance()){
 assertBuildIdentity();validateAcceptance(trace);publicHost(host);
 return {schema:2,version:VERSION,source_fingerprint:candidateFingerprint(),sandbox:id,host,mode:'SYNTHETIC_CLOSED_BETA',qa:{app:'',pg:'',scale:'',security:''},manual:trace.manual_pages.map(r=>blank(r.id)),uat:trace.uat.map(r=>blank(r.id)),hosting:HOST_CHECKS.map(blank)};
}
export function verifyReview(review,{id,host,trace=readAcceptance()}={}){
 assertBuildIdentity();validateAcceptance(trace);publicHost(host);
 requireOk(review?.schema===2&&review.version===VERSION&&review.sandbox===id&&review.host===host&&review.mode==='SYNTHETIC_CLOSED_BETA','release identity/version/host');
 assertCandidate(review.source_fingerprint);
 function rows(actual,expected,allowed){requireOk(Array.isArray(actual)&&actual.length===expected.length,'incomplete acceptance list');const seen=new Set();for(const r of actual){const item=expected.find(x=>x.id===r?.id);requireOk(item&&!seen.has(r.id),'unknown or duplicate acceptance ID');seen.add(r.id);requireOk(allowed(item,r.status)&&ref(r.reviewer)&&ref(r.evidence)&&ref(r.note),'unaccepted or undocumented '+r.id);}}
 // All manual steps must be exercised; a documented scoped alternative/limitation requires human acceptance.
 rows(review.manual,trace.manual_pages,(item,status)=>item.status==='POLICY_BLOCKED'?status==='APPROVED_SIM_LIMIT':status==='PASS'||status==='APPROVED_ALTERNATIVE');
 rows(review.uat,trace.uat,(_item,status)=>status==='PASS');
 rows(review.hosting,HOST_CHECKS.map(id=>({id})),(_item,status)=>status==='PASS');
 requireOk(review.qa&&['app','pg','scale','security'].every(k=>typeof review.qa[k]==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(review.qa[k])&&basename(review.qa[k])===review.qa[k]),'missing or invalid QA run folders');
 return {manual:review.manual.length,uat:review.uat.length,hosting:review.hosting.length,alternatives:review.manual.filter(r=>r.status!=='PASS').length};
}
function regularJSON(path){const s=lstatSync(path);requireOk(s.isFile()&&!s.isSymbolicLink()&&s.nlink===1&&s.size<=8*1024*1024,'invalid review file');return JSON.parse(readFileSync(path,'utf8'));}
function runDir(root,base,name){const parent=join(root,base),dir=join(parent,name);for(const p of [parent,dir]){const s=lstatSync(p);requireOk(s.isDirectory()&&!s.isSymbolicLink(),'invalid QA folder');}return dir;}
export function verifyBetaRelease(root,dir,id,host){
 const review=regularJSON(join(dir,'PRIVATE-RELEASE.json'));const acceptance=verifyReview(review,{id,host});
 const q=review.qa,app=runDir(root,'QA_RESULTS',q.app),pg=runDir(root,'QA_PG_RESULTS',q.pg),scale=runDir(root,'QA_PG_APP_RESULTS',q.scale),security=runDir(root,'QA_SECURITY_RESULTS',q.security);
 const automated=verifyFolders(app,pg,scale);const report=regularJSON(join(security,'SUMMARY.json'));verifySecurityEvidence(report,report.run_id);
 return {version:VERSION,source_fingerprint:automated.source_fingerprint,status:'OPERATOR_EVIDENCE_CHECK_PASSED',automated:automated.total,security:report.cases.length,...acceptance,note:'Operator attestations and evidence structure only; not independent certification or production authorization.'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const [action,id,...rest]=process.argv.slice(2);if(!id||rest.length||!['init','check'].includes(action))throw Error('beta:release -- init|check <sandbox-id>');const {dir}=loadSandbox(join(project,'private-beta'),id);const invite=regularJSON(join(dir,'PRIVATE-WEB-INVITE.json'));requireOk(invite.id===id&&invite.format==='VALORA_BETA_WEB_1','invalid invite identity');if(action==='init'){writeFileSync(join(dir,'PRIVATE-RELEASE.json'),JSON.stringify(makeReview(id,invite.host),null,2),{flag:'wx',mode:0o600});console.log('Private acceptance template created. All checks start NOT_RUN.');}else console.log(JSON.stringify(verifyBetaRelease(project,dir,id,invite.host),null,2));}catch(e){console.error('BETA RELEASE:',e.code||e.message);process.exitCode=1;}
}
