// Local rehearsal only. No production enablement. All mutations must run in a store write transaction.
import {randomBytes,randomUUID,createHmac,createHash,createCipheriv,createDecipheriv,timingSafeEqual} from 'node:crypto';
import {DomainError} from './domain.mjs';
import {mfaKeyring,keyId} from './mfa-keyring9990.mjs';
const digest=x=>createHash('sha256').update(x).digest('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(buf){let acc=0,bits=0,out='';for(const b of buf){acc=(acc<<8)|b;bits+=8;while(bits>=5){bits-=5;out+=alphabet[(acc>>>bits)&31]}}if(bits)out+=alphabet[(acc<<(5-bits))&31];return out}
export function totp(secret,step){const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(step));const h=createHmac('sha1',secret).update(counter).digest(),o=h.at(-1)&15;return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0')}
export function mfaKey(env=process.env){return mfaKeyring(env).active}
const aad=a=>Buffer.from(JSON.stringify(['valora:mfa:v1',a.tenant,a.id]));
const secretAad=(a,id)=>id===undefined?aad(a):Buffer.from(JSON.stringify(['valora:mfa:v2',a.tenant,a.id,id]));
function seal(secret,a,key){const id=keyId(key),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);c.setAAD(secretAad(a,id));return {key_id:id,iv:iv.toString('hex'),ciphertext:Buffer.concat([c.update(secret),c.final()]).toString('hex'),tag:c.getAuthTag().toString('hex')}}
function unseal(record,a,ring){try{const key=ring.resolve(record.key_id),c=createDecipheriv('aes-256-gcm',key,Buffer.from(record.iv,'hex'));c.setAAD(secretAad(a,record.key_id));c.setAuthTag(Buffer.from(record.tag,'hex'));const s=Buffer.concat([c.update(Buffer.from(record.ciphertext,'hex')),c.final()]);if(s.length!==20)throw Error();return s}catch{throw new DomainError('MFA_KEY_UNAVAILABLE','Kredensial MFA tidak dapat dibaca.',503)}}
// Legacy recovery digests used the same key as the original untagged secret.
// A versioned recovery set retains its own key independently of secret rewrapping.
function recoveryKey(mfa,ring){return ring.resolve(mfa.recovery_key_id===undefined?mfa.secret.key_id:mfa.recovery_key_id)}
function match(secret,code,now,last=-1){if(typeof code!=='string'||!/^\d{6}$/.test(code))return null;const current=Math.floor(now/30000);for(const step of [current,current-1,current+1])if(step>=0&&step>last&&equal(totp(secret,step),code))return step;return null}
const recoveryHash=(a,key,code)=>createHmac('sha256',key).update(aad(a)).update('\0recovery\0'+code).digest('hex');
const revokeAll=(s,a)=>{for(const [k,v] of Object.entries(s.sessions||{}))if(v.user_id===a.id)delete s.sessions[k]};
function event(s,a,kind,now){s.events.push({id:randomUUID(),tenant:a.tenant,branch:a.branch??null,location:a.location??null,transaction_id:null,actor:a.id,kind,at:new Date(now).toISOString(),data:{account_id:a.id}})}
const failure=(error,message,status=401)=>({error,message,status});
export function startMfa(s,a,token,now=Date.now()){
 const key=mfaKey();if(a.mfa)throw new DomainError('MFA_ALREADY_ENABLED','MFA sudah aktif.',409);
 const secret=randomBytes(20);a.mfa_pending={secret:seal(secret,a,key),session:digest(token),credential_version:a.credential_version||0,expires:now+300000,attempts:0};return {secret_base32:base32(secret),expires_in:300,issuer:'VALORA Local',algorithm:'SHA1',digits:6,period:30};
}
export function confirmMfa(s,a,token,code,now=Date.now()){
 const ring=mfaKeyring(),key=ring.active,p=a.mfa_pending;if(a.mfa||!p||p.expires<=now||p.session!==digest(token)||p.credential_version!==(a.credential_version||0)||p.attempts>=5)return failure('MFA_ENROLLMENT_INVALID','Mulai ulang pendaftaran MFA.',409);
 const step=match(unseal(p.secret,a,ring),code,now);if(step===null){p.attempts++;return failure('MFA_INVALID','Kode MFA tidak valid.');}
 const codes=Array.from({length:8},()=>randomBytes(16).toString('hex'));a.mfa={secret:seal(unseal(p.secret,a,ring),a,key),last_step:step,recovery_key_id:keyId(key),recovery:codes.map(c=>recoveryHash(a,key,c))};delete a.mfa_pending;delete a.mfa_recovery;revokeAll(s,a);event(s,a,'MFA_ENROLLED',now);return {ok:true,recovery_codes:codes};
}
export function verifyMfa(s,a,code,recovery,now=Date.now()){
 if(!a.mfa)return null;const ring=mfaKeyring(),secret=unseal(a.mfa.secret,a,ring);if(code!==undefined&&recovery!==undefined)return failure('MFA_INVALID','Gunakan satu metode verifikasi.');
 if(recovery!==undefined){if(typeof recovery!=='string'||!/^[a-f0-9]{32}$/.test(recovery))return failure('MFA_INVALID','Kode MFA tidak valid.');const h=recoveryHash(a,recoveryKey(a.mfa,ring),recovery),i=a.mfa.recovery.findIndex(x=>equal(x,h));if(i<0)return failure('MFA_INVALID','Kode MFA tidak valid.');a.mfa.recovery.splice(i,1);event(s,a,'MFA_RECOVERY_USED',now);return null;}
 if(code===undefined)return failure('MFA_REQUIRED','Masukkan kode autentikator atau kode pemulihan.');const step=match(secret,code,now,a.mfa.last_step);if(step===null)return failure('MFA_INVALID','Kode MFA tidak valid atau telah digunakan.');a.mfa.last_step=step;return null;
}
export function disableMfa(s,a,code,now=Date.now()){
 if(!a.mfa)return failure('MFA_NOT_ENABLED','MFA belum aktif.',409);const err=verifyMfa(s,a,code,undefined,now);if(err)return err;delete a.mfa;delete a.mfa_pending;delete a.mfa_recovery;revokeAll(s,a);event(s,a,'MFA_DISABLED',now);return {ok:true};
}

// Never expose pending/enrolled secrets or recovery hashes in account status.
export function mfaStatus(a){let configured=false;try{const ring=mfaKeyring();if(a.mfa){unseal(a.mfa.secret,a,ring);if(a.mfa.recovery.length)recoveryKey(a.mfa,ring)}configured=true}catch{}return {enabled:!!a.mfa,configured};}
export function cancelMfa(a,token){const p=a.mfa_pending;if(p&&p.session===digest(token))delete a.mfa_pending;return {ok:true};}

// Local recovery governance. The account remains MFA-protected until a new
// authenticator has been verified. No temporary application session is issued.
const recoveryRoles=new Set(['Teller','Manager','Compliance']);
const accountStamp=a=>digest(JSON.stringify([a.id,a.tenant,a.role,a.branch??null,a.location??null,a.credential_version||0,a.assignment_version||0,a.mfa?.secret??null]));
const validActor=(s,id,stamp,role,tenant)=>{const a=s.accounts?.[id];return !!(a?.active&&a.mfa&&a.role===role&&a.tenant===tenant&&accountStamp(a)===stamp)};
const validTarget=(a,r,now)=>!!(a?.active&&a.mfa&&recoveryRoles.has(a.role)&&r&&r.expires>now&&r.target_stamp===accountStamp(a));
const govern=(s,a,actor,kind,r,now)=>s.events.push({id:randomUUID(),tenant:a.tenant,branch:a.branch??null,location:a.location??null,transaction_id:null,actor:actor.id,kind,at:new Date(now).toISOString(),data:{account_id:a.id,request_id:r.id,...(kind==='MFA_RECOVERY_REQUESTED'?{reason:r.reason}:{})}});
const deny=()=>failure('MFA_RECOVERY_INVALID','Permintaan pemulihan tidak valid atau telah kedaluwarsa.',409);
function assertRecoveryActor(actor,role){if(!actor?.active||actor.role!==role||!actor.mfa)throw new DomainError('SCOPE_DENIED','Pemulihan memerlukan pejabat berwenang dengan MFA aktif.',403);}
export function requestMfaRecovery(s,actor,targetId,reason,now=Date.now()){
 assertRecoveryActor(actor,'Admin');mfaKey();const a=Object.hasOwn(s.accounts,targetId)?s.accounts[targetId]:null;
 if(!a||a.tenant!==actor.tenant||a.id===actor.id||!a.active||!a.mfa||!recoveryRoles.has(a.role))throw new DomainError('SCOPE_DENIED','Akun sasaran tidak memenuhi kebijakan pemulihan.',403);
 if(typeof reason!=='string'||reason.trim().length<10||reason.trim().length>160)throw new DomainError('INVALID_FIELD','Alasan pemulihan 10–160 karakter.');
 if(validTarget(a,a.mfa_recovery,now))return failure('MFA_RECOVERY_PENDING','Permintaan pemulihan masih berlaku.',409);
 const r={id:randomUUID(),status:'PENDING',maker:actor.id,maker_stamp:accountStamp(actor),target_stamp:accountStamp(a),reason:reason.trim(),expires:now+900000};a.mfa_recovery=r;govern(s,a,actor,'MFA_RECOVERY_REQUESTED',r,now);return {ok:true,request_id:r.id,expires_in:900};
}
export function approveMfaRecovery(s,actor,targetId,requestId,now=Date.now()){
 assertRecoveryActor(actor,'Owner');mfaKey();const a=Object.hasOwn(s.accounts,targetId)?s.accounts[targetId]:null,r=a?.mfa_recovery;
 if(!a||a.tenant!==actor.tenant||a.id===actor.id||!validTarget(a,r,now)||r.id!==requestId||r.status!=='PENDING'||r.maker===actor.id||!validActor(s,r.maker,r.maker_stamp,'Admin',a.tenant))return deny();
 const grant=randomBytes(32).toString('hex');Object.assign(r,{status:'APPROVED',reviewer:actor.id,reviewer_stamp:accountStamp(actor),grant_hash:digest(grant),expires:now+600000});revokeAll(s,a);delete a.mfa_pending;govern(s,a,actor,'MFA_RECOVERY_APPROVED',r,now);return {ok:true,request_id:r.id,recovery_grant:grant,expires_in:600};
}
function recoveryGrant(s,a,grant,now){const r=a.mfa_recovery;return validTarget(a,r,now)&&r.status==='APPROVED'&&validActor(s,r.maker,r.maker_stamp,'Admin',a.tenant)&&validActor(s,r.reviewer,r.reviewer_stamp,'Owner',a.tenant)&&typeof grant==='string'&&/^[a-f0-9]{64}$/.test(grant)&&equal(digest(grant),r.grant_hash)?r:null;}
export function beginMfaRecovery(s,a,grant,now=Date.now()){
 const r=recoveryGrant(s,a,grant,now);if(!r)return deny();const key=mfaKey();if(r.setup)return failure('MFA_RECOVERY_SETUP_EXISTS','Pendaftaran ulang telah dimulai. Gunakan secret yang sudah diberikan atau ajukan pemulihan baru setelah kedaluwarsa.',409);
 const secret=randomBytes(20);r.setup={secret:seal(secret,a,key),expires:Math.min(now+300000,r.expires),attempts:0};govern(s,a,a,'MFA_RECOVERY_SETUP_STARTED',r,now);return {ok:true,secret_base32:base32(secret),algorithm:'SHA1',digits:6,period:30,expires_in:Math.floor((r.setup.expires-now)/1000)};
}
function newRecoveryCodes(a,key){const codes=Array.from({length:8},()=>randomBytes(16).toString('hex'));a.mfa.recovery_key_id=keyId(key);a.mfa.recovery=codes.map(c=>recoveryHash(a,key,c));return codes;}
export function finishMfaRecovery(s,a,grant,code,now=Date.now()){
 const r=recoveryGrant(s,a,grant,now),p=r?.setup;if(!p||p.expires<=now||p.attempts>=5)return deny();const ring=mfaKeyring(),key=ring.active,step=match(unseal(p.secret,a,ring),code,now);if(step===null){p.attempts++;return failure('MFA_INVALID','Kode autentikator baru tidak valid.');}
 a.mfa={secret:seal(unseal(p.secret,a,ring),a,key),last_step:step,recovery:[]};const codes=newRecoveryCodes(a,key);delete a.mfa_pending;delete a.mfa_recovery;revokeAll(s,a);govern(s,a,a,'MFA_RECOVERY_COMPLETED',r,now);return {ok:true,recovery_codes:codes};
}
export function regenerateMfaCodes(s,a,code,now=Date.now()){
 if(!a.mfa)return failure('MFA_NOT_ENABLED','MFA belum aktif.',409);const err=verifyMfa(s,a,code,undefined,now);if(err)return err;const codes=newRecoveryCodes(a,mfaKey());delete a.mfa_recovery;revokeAll(s,a);event(s,a,'MFA_RECOVERY_CODES_REGENERATED',now);return {ok:true,recovery_codes:codes};
}
// Metadata only: reviewers must be able to inspect the exact target and reason.
export function listMfaRecovery(s,actor,now=Date.now()){
 if(!actor?.active||!actor.mfa||!['Admin','Owner'].includes(actor.role))throw new DomainError('SCOPE_DENIED','Daftar pemulihan hanya untuk pejabat berwenang.',403);
 return Object.values(s.accounts).filter(a=>a.tenant===actor.tenant&&a.mfa_recovery&&(actor.role==='Owner'||a.mfa_recovery.maker===actor.id)).map(a=>{const r=a.mfa_recovery;const valid=validTarget(a,r,now)&&validActor(s,r.maker,r.maker_stamp,'Admin',a.tenant)&&(r.status==='PENDING'||validActor(s,r.reviewer,r.reviewer_stamp,'Owner',a.tenant));return {account_id:a.id,username:a.username,role:a.role,request_id:r.id,maker:r.maker,reviewer:r.reviewer??null,reason:r.reason,status:valid?r.status:'INVALID_OR_EXPIRED',expires_at:new Date(r.expires).toISOString()};});
}
export function cancelMfaRecovery(s,actor,targetId,requestId,now=Date.now()){
 if(!actor?.active||!actor.mfa||!['Admin','Owner'].includes(actor.role))throw new DomainError('SCOPE_DENIED','Pembatalan memerlukan pejabat berwenang.',403);
 const a=Object.hasOwn(s.accounts,targetId)?s.accounts[targetId]:null,r=a?.mfa_recovery;
 if(!a||a.tenant!==actor.tenant||!r||r.id!==requestId||(actor.role==='Admin'&&r.maker!==actor.id))return deny();
 delete a.mfa_recovery;govern(s,a,actor,'MFA_RECOVERY_CANCELLED',r,now);return {ok:true};
}

// Rehearsal maintenance only: validate the complete snapshot before changing any
// record. Recovery digests cannot be rehashed without the original codes.
function rotationPlan(s,env){
 const ring=mfaKeyring(env),rows=[];let pending=0,requests=0,previousSets=0,previousCodes=0,rewrap=0,metadata=0,oldPending=0;
 for(const a of Object.values(s.accounts||{})){
  let replacement=null;
  if(a.mfa){
   const m=a.mfa,secret=unseal(m.secret,a,ring);
   if(!Array.isArray(m.recovery)||m.recovery.some(h=>typeof h!=='string'||!/^[a-f0-9]{64}$/.test(h))||new Set(m.recovery).size!==m.recovery.length)throw new DomainError('MFA_KEY_UNAVAILABLE','Metadata pemulihan MFA tidak valid.',503);
   const id=m.recovery.length?keyId(recoveryKey(m,ring)):ring.activeId;
   if(m.recovery.length&&id!==ring.activeId){previousSets++;previousCodes+=m.recovery.length}
   const needsSeal=m.secret.key_id!==ring.activeId,needsMetadata=m.recovery_key_id!==id;
   if(needsSeal)rewrap++;
   if(needsMetadata)metadata++;
   if(needsSeal||needsMetadata)replacement={...m,secret:needsSeal?seal(secret,a,ring.active):m.secret,recovery_key_id:id};
  }
  if(a.mfa_pending){pending++;unseal(a.mfa_pending.secret,a,ring);if(a.mfa_pending.secret.key_id!==ring.activeId)oldPending++}
  if(a.mfa_recovery){requests++;if(a.mfa_recovery.setup){unseal(a.mfa_recovery.setup.secret,a,ring);if(a.mfa_recovery.setup.secret.key_id!==ring.activeId)oldPending++}}
  rows.push({a,replacement});
 }
 const report={accounts_checked:rows.length,secrets_to_rewrap:rewrap,recovery_metadata_to_update:metadata,recovery_sets_on_previous_keys:previousSets,recovery_codes_on_previous_keys:previousCodes,pending_enrollments:pending,recovery_requests:requests,pending_secrets_on_previous_keys:oldPending};
 return {rows,report,needsChange:!!(rewrap||metadata||oldPending)};
}
export function mfaRotationReadiness(s,env=process.env){const {report,needsChange}=rotationPlan(s,env);return {...report,rotation_required:needsChange,previous_keys_can_be_removed_from_live_state:!needsChange&&!report.recovery_sets_on_previous_keys};}
// Caller MUST use a single store write transaction, with service stopped and
// keys/backups secured. All open enrollment/recovery flows are invalidated when
// any change is made, because their credential stamps may refer to old envelopes.
export function rotateMfaKeys(s,env=process.env,now=Date.now()){
 const {rows,report,needsChange}=rotationPlan(s,env);let cancelled=0,changed=0;
 if(needsChange)for(const {a,replacement} of rows){
  const hadPending=!!a.mfa_pending,hadRecovery=!!a.mfa_recovery;
  if(replacement){a.mfa=replacement;changed++}
  if(hadPending){delete a.mfa_pending;cancelled++}if(hadRecovery){delete a.mfa_recovery;cancelled++}
  if(replacement||hadPending||hadRecovery)s.events.push({id:randomUUID(),tenant:a.tenant,branch:a.branch??null,location:a.location??null,transaction_id:null,actor:'SYSTEM_MFA_ROTATION',kind:'MFA_KEY_ROTATED',at:new Date(now).toISOString(),data:{account_id:a.id,credential_rewrapped:!!replacement,enrollment_cancelled:hadPending,recovery_cancelled:hadRecovery}});
 }
 return {accounts_updated:changed,flows_cancelled:cancelled,recovery_sets_on_previous_keys:report.recovery_sets_on_previous_keys,recovery_codes_on_previous_keys:report.recovery_codes_on_previous_keys};
}
