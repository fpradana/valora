import {createHmac,timingSafeEqual} from 'node:crypto';
import {DomainError} from './domain.mjs';
// Domain-separated proof; never expose the cookie or its database lookup digest.
export function sessionBinding(token,user){return createHmac('sha256',token).update('valora:workspace-binding:v1:'+JSON.stringify([user.id,user.tenant,user.branch??null,user.location??null,user.role])).digest('hex');}
export function requireSessionBinding(expected,token,user){
 if(expected===null||expected===undefined)return; // retain compatibility for existing API clients
 if(!user)throw new DomainError('SESSION_EXPIRED','Sesi telah berakhir.',401);
 if(!/^[a-f0-9]{64}$/.test(expected)||!timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(sessionBinding(token,user),'hex')))throw new DomainError('SESSION_SCOPE_CHANGED','Sesi atau scope telah berubah. Muat ulang workspace.',409);
}
