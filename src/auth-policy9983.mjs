import {DomainError} from './domain.mjs';
export const DEFAULT_SESSION_TTL_SECONDS=28800;
export function sessionTtlSeconds(env=process.env){
 const raw=env.VALORA_SESSION_TTL_SECONDS;
 if(raw===undefined)return DEFAULT_SESSION_TTL_SECONDS;
 if(typeof raw!=='string'||!/^\d{1,5}$/.test(raw)||String(Number(raw))!==raw||Number(raw)<900||Number(raw)>28800)throw new DomainError('AUTH_POLICY_INVALID','Masa berlaku sesi harus 900–28800 detik.',503);
 return Number(raw);
}
export function guardSimulationMode(env=process.env){
 const mode=env.VALORA_MODE??'simulation';
 if(mode==='production')throw new DomainError('DEMO_ONLY','Production is disabled; policy and security sign-off required.',503);
 if(mode!=='simulation')throw new DomainError('AUTH_POLICY_INVALID','Konfigurasi lingkungan tidak valid untuk simulasi.',503);
}
export function guardPersonaLogin(bindingMode,env=process.env){
 if(bindingMode==='required'||env.VALORA_ALLOW_PERSONA!=='1')throw new DomainError('PERSONA_DISABLED','Gunakan login username dan kata sandi.',403);
}
