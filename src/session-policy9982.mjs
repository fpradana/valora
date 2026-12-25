import {DomainError} from './domain.mjs';
// Local-only rehearsal; never enables production. Exact values, no silent fallback on typo.
export function sessionBindingMode(env=process.env){
 const mode=env.VALORA_SESSION_BINDING_MODE??'compatibility';
 if(!['compatibility','required'].includes(mode))throw new DomainError('SESSION_POLICY_INVALID','Konfigurasi binding sesi tidak valid.',503);
 return mode;
}
const bootstrap=new Set(['GET health','GET demo/profiles','POST auth/login','POST permissions/admin/login','POST demo/login','GET me','POST auth/mfa/recovery/start','POST auth/mfa/recovery/finish']);
// Check presence before either the native SQL or domain dispatch path. Existing
// requireSessionBinding still verifies the proof against the authenticated user in its snapshot.
export function guardSessionPolicy(mode,method,path,binding){
 if(mode==='required'&&!bootstrap.has(`${method} ${path}`)&&(binding===null||binding===undefined||binding===''))throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib. Masuk atau muat ulang workspace.',428);
}
