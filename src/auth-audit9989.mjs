import {randomUUID} from 'node:crypto';
// Known authenticated actors only. Never include credentials, raw session IDs, or caller data.
const kinds=new Set(['AUTH_LOGIN_SUCCEEDED','AUTH_LOGOUT_SUCCEEDED','AUTH_PASSWORD_CHANGED']);
export function recordAuthEvent(s,user,kind,now=Date.now()){
 if(!user||!kinds.has(kind))return false;
 s.events??=[];s.events.push({id:randomUUID(),tenant:user.tenant,branch:user.branch??null,location:user.location??null,transaction_id:null,actor:user.id,kind,at:new Date(now).toISOString(),data:{account_id:user.id}});return true;
}
