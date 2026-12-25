// CP62: targeted operational session revocation, never changes credentials, role or ledger.
import {createHash} from 'node:crypto';
import {DomainError} from './domain.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
import {sessionAccount} from './session-identity-v20.mjs';
const fail=(code,message,status=422)=>{throw new DomainError(code,message,status)};
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
function root(s,actor){const a=own(s.accounts,actor?.id)?s.accounts[actor.id]:null;if(!a||a.id!==actor.id||a.tenant!==actor.tenant||a.role!=='SuperAdmin'||a.active!==true||a.governance_enabled!==true||a.branch!=null||a.location!=null)fail('SCOPE_DENIED','Akses governance diperlukan.',403);return a;}
function target(s,a,id){const u=own(s.accounts,id)?sessionAccount(s,{user_id:id}):null;if(!u||u.tenant!==a.tenant)fail('NOT_FOUND','Akun operasional tidak tersedia.',404);return u;}
function entries(s,u){return Object.entries(s.sessions||{}).filter(([k,e])=>/^[a-f0-9]{64}$/.test(k)&&e?.user_id===u.id&&sessionAccount(s,e)?.id===u.id).sort(([a],[b])=>a.localeCompare(b));}
function snapshot(s,u){const rows=entries(s,u);return {rows, fingerprint:createHash('sha256').update(JSON.stringify([u.id,u.tenant,u.role,u.credential_version??0,u.assignment_version??0,rows.map(([k])=>k)])).digest('hex')};}
const project=(u,n)=>({id:u.id,name:u.name,role:u.role,session_records:n});
export function sessionDirectory(s,actor){const a=root(s,actor),p=readStagedPolicy(s,a.tenant);return {tenant:a.tenant,revision:p.revision,accounts:Object.keys(s.accounts||{}).map(id=>sessionAccount(s,{user_id:id})).filter(u=>u?.tenant===a.tenant).map(u=>project(u,entries(s,u).length))};}
export function previewSessionRevocation(s,actor,b){const a=root(s,actor),p=readStagedPolicy(s,a.tenant);if(b.expected_revision!==p.revision)fail('PERMISSION_REVISION_CONFLICT','Kebijakan berubah. Muat ulang.',409);const u=target(s,a,b.account_id);if(typeof b.reason!=='string'||!b.reason.trim()||b.reason.trim().length>160)fail('INVALID_FIELD','Alasan wajib (maks. 160 karakter).');const {rows,fingerprint}=snapshot(s,u);if(!rows.length)fail('PERMISSION_NO_CHANGE','Tidak ada catatan sesi operasional.',409);return {tenant:a.tenant,revision:p.revision,account:project(u,rows.length),reason:b.reason.trim(),snapshot:fingerprint};}
export function commitSessionRevocation(s,actor,b,reauthenticated){if(reauthenticated!==true)fail('REAUTH_REQUIRED','Autentikasi ulang wajib.',403);const p=previewSessionRevocation(s,actor,b);if(b.snapshot!==p.snapshot)fail('SESSION_REVOCATION_CONFLICT','Sesi akun berubah. Review kembali.',409);const u=target(s,actor,b.account_id);for(const [k] of entries(s,u))delete s.sessions[k];return {tenant:p.tenant,revision:p.revision,account_id:u.id,role:u.role,reason:p.reason,revoked:p.account.session_records};}
