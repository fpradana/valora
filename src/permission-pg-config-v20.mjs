// CP59: opt-in canonical PostgreSQL rehearsal, strictly limited to disposable local QA databases.
import {localPgUrl} from './storage-config.mjs';
export function pgPermissionRehearsalEnabled(env=process.env){
 if(!['0','1'].includes(env.VALORA_SUPER_ADMIN_REHEARSAL??'0')||env.VALORA_PG_RBAC_REHEARSAL!=='1'||env.VALORA_RBAC_REHEARSAL!=='1'||env.VALORA_STORAGE!=='postgresql'||env.VALORA_MODE!=='simulation'||env.VALORA_SESSION_BINDING_MODE!=='required'||env.VALORA_PG_QA_CONFIRM!=='CREATE_DISPOSABLE_LOCAL_DATABASE'||env.VALORA_ALLOW_PERSONA==='1')return false;
 try{localPgUrl(env.DATABASE_URL,'qa');return true}catch{return false}
}
export function validPermissionRehearsal(env=process.env){
 const r=env.VALORA_RBAC_REHEARSAL??'0',g=env.VALORA_SUPER_ADMIN_REHEARSAL??'0',p=env.VALORA_PG_RBAC_REHEARSAL??'0';
 if([r,g,p].some(x=>!['0','1'].includes(x))||g==='1'&&r!=='1')return false;
 if(p==='1')return pgPermissionRehearsalEnabled(env);
 if(r==='0')return true;
 return !env.DATABASE_URL&&(env.VALORA_STORAGE??'json')==='json'&&(env.VALORA_MODE??'simulation')==='simulation';
}
export function governanceRehearsalEnabled(env=process.env){return env.VALORA_RBAC_REHEARSAL==='1'&&env.VALORA_SUPER_ADMIN_REHEARSAL==='1'&&validPermissionRehearsal(env)}
