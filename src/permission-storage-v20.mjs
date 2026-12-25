// CP39: staged canonical persistence. No live authorization or login activation.
import {draftPermissionPolicy,validPermissionPolicy,revisePermissionPolicy,SUPER_ADMIN} from './dynamic-permissions-v20.mjs';
import {randomUUID} from 'node:crypto';
const own=(o,k)=>Object.hasOwn(o||{},k);
const safeTenant=t=>typeof t==='string'&&t.length>0&&t.length<=100&&t.trim()===t&&!['__proto__','constructor','prototype'].includes(t);
function known(s,t){return safeTenant(t)&&own(s.counter,t)}
export function validatePermissionStorage(s){
 const policies=s.permission_policies||{};
 for(const [tenant,p] of Object.entries(policies))if(!known(s,tenant)||!validPermissionPolicy(p)||p.tenant!==tenant)throw Error('Invalid stored permission policy');
 const history=s.permission_history||[];const seen=new Set();const revisions=new Map();
 for(const e of history){if(!e||typeof e.id!=='string'||seen.has(e.id)||!known(s,e.tenant)||!own(policies,e.tenant)||typeof e.actor!=='string'||!e.actor||!Number.isSafeInteger(e.revision)||e.revision!==((revisions.get(e.tenant)||0)+1)||!validPermissionPolicy(e.policy)||e.policy.tenant!==e.tenant||e.policy.revision!==e.revision||!Number.isFinite(Date.parse(e.at)))throw Error('Invalid permission history');seen.add(e.id);revisions.set(e.tenant,e.revision)}
 for(const [tenant,p] of Object.entries(policies)){const last=history.filter(e=>e.tenant===tenant).at(-1);if(!last||last.revision!==p.revision||!same(last.policy,p))throw Error('Permission history mismatch')}
 return s;
}
function same(a,b){return JSON.stringify(normalize(a))===JSON.stringify(normalize(b))}
function normalize(x){return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,normalize(x[k])])):x}
function append(s,p,actor){s.permission_policies??={};s.permission_history??=[];s.permission_policies[p.tenant]=structuredClone(p);s.permission_history.push({id:randomUUID(),tenant:p.tenant,actor,revision:p.revision,at:new Date().toISOString(),policy:structuredClone(p)});return structuredClone(p)}
// Internal offline migration only; must run inside store.execute(..., true).
export function stagePermissionPolicy(s,tenant){validatePermissionStorage(s);if(!known(s,tenant))throw Error('Unknown tenant');if(own(s.permission_policies,tenant))return structuredClone(s.permission_policies[tenant]);return append(s,draftPermissionPolicy(tenant),'SYSTEM_MIGRATION')}
export function readStagedPolicy(s,tenant){validatePermissionStorage(s);if(!known(s,tenant)||!own(s.permission_policies,tenant))throw Error('Permission policy missing');return structuredClone(s.permission_policies[tenant])}
// Internal adapter contract; never expose to untrusted requests. No route invokes it yet.
export function reviseStagedPolicy(s,identity,tenant,expectedRevision,role,proposed){
 const p=readStagedPolicy(s,tenant);const a=own(s.accounts,identity?.id)?s.accounts[identity.id]:null;
 if(!a||a.id!==identity.id||a.tenant!==tenant||a.role!==SUPER_ADMIN||a.active!==true||identity.reauthenticated!==true)throw Error('Super Admin and reauthentication required');
 const next=revisePermissionPolicy(p,expectedRevision,role,proposed);const saved=append(s,next,a.id);
 // Revoke sessions for the changed role in this tenant only, in the same store write.
 for(const [key,session] of Object.entries(s.sessions||{})){const target=own(s.accounts,session?.user_id)?s.accounts[session.user_id]:null;if(target?.tenant===tenant&&target.role===role)delete s.sessions[key]}
 return saved
}
// Readiness guard, not a credential provisioning or login mechanism.
export function assertSuperAdminActivationReady(){throw Error('Super Admin activation blocked: runtime authorization migration incomplete')}
