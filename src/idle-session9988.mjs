import {DomainError} from './domain.mjs';
import {sessionTtlSeconds} from './auth-policy9983.mjs';
import {createHash,randomUUID} from 'node:crypto';
export function idleSessionSeconds(env=process.env){
 const raw=env.VALORA_IDLE_SESSION_SECONDS??'0';
 if(raw==='0')return 0;
 if(typeof raw!=='string'||!/^\d{1,5}$/.test(raw)||String(Number(raw))!==raw||Number(raw)<60||Number(raw)>sessionTtlSeconds(env))throw new DomainError('AUTH_POLICY_INVALID','Idle session harus 0 atau 60 detik hingga TTL sesi.',503);
 return Number(raw);
}
// Persisted per-session policy. Passive reads never refresh it, including native SQL reads.
export function sessionIsLive(entry,now=Date.now(),configured=idleSessionSeconds()){
 if(!entry||!Number.isSafeInteger(entry.expires)||entry.expires<=now)return false;
 if(entry.idle_seconds===undefined&&entry.idle_expires===undefined)return configured===0;
 return Number.isSafeInteger(entry.idle_seconds)&&entry.idle_seconds>=60&&entry.idle_seconds<=28800&&Number.isSafeInteger(entry.idle_expires)&&entry.idle_expires<=entry.expires&&entry.idle_expires>now;
}
export function idleFields(now,expires,seconds=idleSessionSeconds()){return seconds?{idle_seconds:seconds,idle_expires:Math.min(expires,now+seconds*1000)}:{}}
const entryFor=(s,token)=>s.sessions?.[createHash('sha256').update(token).digest('hex')];
export function idleStatus(s,token,now=Date.now()){
 const e=entryFor(s,token);if(!sessionIsLive(e,now))throw new DomainError('SESSION_EXPIRED','Sesi telah berakhir.',401);
 return e.idle_seconds===undefined?{enabled:false}:{enabled:true,remaining_ms:e.idle_expires-now,absolute_remaining_ms:e.expires-now,idle_seconds:e.idle_seconds};
}
export function extendIdle(s,token,u,now=Date.now()){
 const e=entryFor(s,token);if(!u||e?.user_id!==u.id||!sessionIsLive(e,now))throw new DomainError('SESSION_EXPIRED','Sesi telah berakhir.',401);
 if(!e.idle_seconds)throw new DomainError('IDLE_POLICY_DISABLED','Idle session tidak diaktifkan.',409);
 // Do not shorten an existing deadline on backward clock movement; never cross absolute expiry.
 e.idle_expires=Math.max(e.idle_expires,Math.min(e.expires,now+e.idle_seconds*1000));
 s.events.push({id:randomUUID(),tenant:u.tenant,branch:u.branch??null,location:u.location??null,transaction_id:null,actor:u.id,kind:'SESSION_IDLE_EXTENDED',at:new Date(now).toISOString(),data:{account_id:u.id}});
 return idleStatus(s,token,now);
}
