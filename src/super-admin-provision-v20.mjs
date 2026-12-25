import {governanceRehearsalEnabled} from './permission-pg-config-v20.mjs';
// Offline staging and explicitly gated governance-only activation. No HTTP provisioning.
import {randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import {readStagedPolicy} from './permission-storage-v20.mjs';
import {startMfa,confirmMfa,mfaStatus,verifyMfa} from './mfa9985.mjs';
const derive=(p,s)=>scryptSync(p,s,64,{N:16384,r:8,p:1});
const validPassword=p=>typeof p==='string'&&p.length>=20&&p.length<=128;
export function stageSuperAdmin(s,{tenant,username,name,password},now=Date.now()){
 readStagedPolicy(s,tenant);
 if(typeof username!=='string'||!/^sa-[a-z0-9][a-z0-9-]{2,59}$/.test(username)||typeof name!=='string'||!name.trim()||name.length>100||!validPassword(password))throw Error('Invalid provisioning inputs');
 if(Object.values(s.accounts||{}).some(a=>a.username===username||(a.tenant===tenant&&a.role==='SuperAdmin')))throw Error('Duplicate account or tenant Super Admin');
 const salt=randomBytes(16).toString('hex'),id=randomUUID();
 const a={id,tenant,username,name:name.trim(),role:'SuperAdmin',branch:null,location:null,active:false,salt,hash:derive(password,salt).toString('hex'),credential_version:1};
 const token=randomBytes(32).toString('hex');const enrollment=startMfa(s,a,token,now);
 s.accounts??={};s.accounts[id]=a;
 return {id,token,enrollment,active:false};
}
function stagedAccount(s,{id,tenant,password}){
 const a=Object.hasOwn(s.accounts||{},id)?s.accounts[id]:null;
 if(!a||a.tenant!==tenant||a.role!=='SuperAdmin'||a.active!==false||!validPassword(password)||!timingSafeEqual(derive(password,a.salt),Buffer.from(a.hash,'hex')))throw Error('Invalid staged account or credential');
 readStagedPolicy(s,tenant);
 return a;
}
export function restartStagedEnrollment(s,credentials,now=Date.now()){
 const a=stagedAccount(s,credentials);if(a.mfa)throw Error('Enrollment already confirmed');
 const token=randomBytes(32).toString('hex');const enrollment=startMfa(s,a,token,now);return {id:a.id,token,enrollment,active:false};
}
export function confirmStagedSuperAdmin(s,{id,tenant,password,token,code},now=Date.now()){
 const a=stagedAccount(s,{id,tenant,password});if(typeof token!=='string'||!(/^[a-f0-9]{64}$/).test(token))throw Error('Invalid enrollment token');
 const result=confirmMfa(s,a,token,code,now);return {...result,active:false};
}
export function stagedSuperAdminStatus(s,tenant){
 readStagedPolicy(s,tenant);const a=Object.values(s.accounts||{}).find(x=>x.tenant===tenant&&x.role==='SuperAdmin');
 return {staged:!!a,active:a?.active===true,mfaReady:!!a&&a.active===false&&mfaStatus(a).enabled&&mfaStatus(a).configured,governanceActive:a?.active===true&&a.governance_enabled===true,activationBlocked:true};
}

// Trusted maintenance caller only; use a single store write with the service stopped.
export function activateStagedSuperAdmin(s,credentials,now=Date.now()){
 if(!governanceRehearsalEnabled())throw Error('Governance rehearsal disabled');
 const a=stagedAccount(s,credentials),status=mfaStatus(a);
 if(!status.enabled||!status.configured)throw Error('Confirmed MFA required');
 const err=verifyMfa(s,a,credentials.code,undefined,now);if(err)return err;
 a.active=true;a.governance_enabled=true;
 s.events??=[];s.events.push({id:randomUUID(),tenant:a.tenant,branch:null,location:null,transaction_id:null,actor:a.id,kind:'SUPER_ADMIN_GOVERNANCE_ACTIVATED',at:new Date(now).toISOString(),data:{account_id:a.id,scope:'PERMISSION_REHEARSAL'}});
 return {ok:true,id:a.id,active:true,scope:'PERMISSION_REHEARSAL'};
}
