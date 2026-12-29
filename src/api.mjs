import {cashRequestRoute,cashRequestCommand} from './cash-request-v20.mjs';
import {governanceEnabled,governanceLogin,governanceCommand} from './permission-governance-v20.mjs';
import {permissionRehearsalEnabled,validRehearsalConfiguration,rehearsalDecision,rehearsalCapabilities,ownPermissionSnapshot} from './permission-runtime-v20.mjs';
import {recordAuthEvent} from './auth-audit9989.mjs';
import {idleSessionSeconds,idleStatus,extendIdle} from './idle-session9988.mjs';
import {startMfa,confirmMfa,disableMfa,mfaStatus,cancelMfa,requestMfaRecovery,approveMfaRecovery,beginMfaRecovery,finishMfaRecovery,regenerateMfaCodes,verifyMfa,listMfaRecovery,cancelMfaRecovery} from './mfa9985.mjs';
import {sessionTtlSeconds,guardSimulationMode,guardPersonaLogin} from './auth-policy9983.mjs';
import {sessionBindingMode,guardSessionPolicy} from './session-policy9982.mjs';
import {sessionBinding,requireSessionBinding} from './session-binding9968.mjs';
import {VERSION} from './version.mjs';
import {boundedJson,guardQuery,guardLocalRequest,guardApiPath} from './request-security.mjs';
import {randomUUID} from 'node:crypto';
import {profiles,run,DomainError,capabilities} from './domain.mjs';

import {createStore} from './runtime-store.mjs';
import {storageMode,remoteDeployment,RemoteStorageConfigurationError} from './storage-config.mjs';
import {validateEnv,EnvConfigurationError} from './env-config.mjs';
import {initAuth,login,checkCredentials,createSession,sessionToken,authenticate,revoke,changePassword} from './auth.mjs';
let storeEntry;
const getStore=()=>{
 if(!storeEntry){
  const env={VALORA_STORAGE:process.env.VALORA_STORAGE,DATABASE_URL:process.env.DATABASE_URL,VALORA_DATA_DIR:process.env.VALORA_DATA_DIR,VERCEL:process.env.VERCEL,VERCEL_ENV:process.env.VERCEL_ENV};
  const entry={mode:storageMode(env),databaseUrl:env.DATABASE_URL};
  entry.promise=createStore(env).catch(e=>{if(storeEntry===entry)storeEntry=undefined;throw e});
  storeEntry=entry;
 }
 return storeEntry.promise;
};
function guardRemoteStorage(){
 if(!remoteDeployment())return;
 const mode=storageMode();
 if(storeEntry&&(storeEntry.mode!==mode||storeEntry.databaseUrl!==process.env.DATABASE_URL))throw new RemoteStorageConfigurationError();
}
const cookie=(t,url,maxAge=0)=>'valora_session='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(t?maxAge:0)+(url.protocol==='https:'?'; Secure':'');
function json(v,status=200,h={}){return new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",...h}})}
export async function dispatch(req){const url=new URL(req.url),path=url.pathname.replace(/^\/api\/v1\//,'').replace(/\/$/,'');const m=req.method,write=m!=='GET',maxBody=['imports/preview','customer-imports/preview','stock/opening/preview','stock/opening/commit'].includes(path)?1048576:65536;let corr=randomUUID();try{guardQuery(url);if(!['GET','POST','PUT','PATCH'].includes(m))return json({code:'METHOD_NOT_ALLOWED',message:'Metode HTTP tidak tersedia.',correlation_id:corr},405,{'allow':'GET, POST, PUT, PATCH'});guardSimulationMode();if(!validRehearsalConfiguration())throw new DomainError('RBAC_CONFIGURATION_INVALID','Konfigurasi rehearsal tidak didukung. Gunakan konfigurasi simulasi terisolasi yang didukung.',503);const ttl=sessionTtlSeconds(),idle=idleSessionSeconds();guardLocalRequest(req,url);guardApiPath(url);guardRemoteStorage();validateEnv();const bindingMode=sessionBindingMode(),binding=req.headers.get('x-valora-session-binding');guardSessionPolicy(bindingMode,m,path,binding);const body=write?await boundedJson(req,maxBody):{};
if(path==='health'&&m==='GET'){const store=await getStore();if(store.ping)await store.ping();else await store.execute(s=>({schema:s.schema}));return json({ok:true,version:VERSION,storage:storeEntry.mode==='postgresql'?'postgresql':'json-single-process',mode:'SIMULATION_ONLY',session_binding_mode:bindingMode,session_ttl_seconds:ttl,idle_session_seconds:idle})}
if(path==='demo/profiles'&&m==='GET'){if(remoteDeployment())throw new DomainError('NOT_FOUND','Endpoint tidak tersedia.',404);return json(profiles.map(({id,name,role,tenant,location})=>({id,name,role,tenant,location})));}
if(path.startsWith('permissions/admin/')&&!governanceEnabled())throw new DomainError('NOT_FOUND','Endpoint tidak tersedia.',404);
const store=await getStore(),token=sessionToken(req);
if(path.startsWith('permissions/admin/')){
 if(url.search)throw new DomainError('INVALID_QUERY','Parameter tidak diizinkan.',400);
 if(path==='permissions/admin/login'&&m==='POST'){
  const r=await store.execute(s=>governanceLogin(s,body,token),true);
  if(r.error)return json({code:r.error,message:r.message,correlation_id:corr},r.status);
  return json({user:r.user,scope:r.scope,session_binding:sessionBinding(r.token,r.user),maxAge:r.maxAge,idle_seconds:r.idleSeconds},200,{'set-cookie':cookie(r.token,url,r.maxAge)});
 }
 const r=await store.execute(s=>governanceCommand(s,token,binding,m,path,body),write);
 if(r.error)return json({code:r.error,message:r.message,correlation_id:corr},r.status);
 return json(r,200,path==='permissions/admin/logout'?{'set-cookie':cookie('',url)}:{});
}

if(path==='auth/login'&&m==='POST'){let r=await store.execute(s=>{const result=login(s,body.username,body.password,Date.now(),{code:body.mfa_code,recovery:body.recovery_code});if(!result.error){revoke(s,token);recordAuthEvent(s,result.user,'AUTH_LOGIN_SUCCEEDED');}return result.error?result:{...result,...(permissionRehearsalEnabled()?{capabilities:rehearsalCapabilities(s,result.user,capabilities[result.user.role]),permission_mode:"REHEARSAL",permission:ownPermissionSnapshot(s,result.user,capabilities[result.user.role])}:{}),idle_session:idleStatus(s,result.token)}},true);if(r.error)return json({code:r.error,message:r.message,correlation_id:corr},r.status);return json({user:r.user,capabilities:r.capabilities??capabilities[r.user.role],...(r.permission_mode?{permission_mode:r.permission_mode,permission:r.permission}:{}),session_binding:sessionBinding(r.token,r.user),...(r.idle_session?.enabled?{idle_session:r.idle_session}:{})},200,{'set-cookie':cookie(r.token,url,r.maxAge)})}
if(path==='demo/login'&&m==='POST'){guardPersonaLogin(bindingMode);let u=profiles.find(x=>x.id===body.profile_id);if(!u)throw new DomainError('AUTH_FAILED','Akun simulasi tidak dikenal.',401);let r=await store.execute(s=>{initAuth(s);if(!s.accounts[u.id]?.active)throw new DomainError('AUTH_FAILED','Akun tidak aktif.',401);if(s.accounts[u.id].mfa)throw new DomainError('MFA_REQUIRED','Gunakan login dengan MFA.',403);revoke(s,token);const result=createSession(s,s.accounts[u.id]);return {...result,...(permissionRehearsalEnabled()?{capabilities:rehearsalCapabilities(s,result.user,capabilities[result.user.role]),permission_mode:"REHEARSAL",permission:ownPermissionSnapshot(s,result.user,capabilities[result.user.role])}:{}),idle_session:idleStatus(s,result.token)}},true);return json({user:r.user,capabilities:r.capabilities??capabilities[r.user.role],...(r.permission_mode?{permission_mode:r.permission_mode,permission:r.permission}:{}),session_binding:sessionBinding(r.token,r.user),...(r.idle_session?.enabled?{idle_session:r.idle_session}:{})},200,{'set-cookie':cookie(r.token,url,r.maxAge)})}
if((path==='auth/session/status'&&m==='GET')||(path==='auth/session/extend'&&m==='POST')){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib.',428);
 return json(await store.execute(s=>{const now=Date.now(),u=authenticate(s,token,now);if(!u)throw new DomainError('SESSION_EXPIRED','Sesi telah berakhir.',401);requireSessionBinding(binding,token,u);return write?extendIdle(s,token,u,now):idleStatus(s,token,now)},write));
}
if(path==='auth/mfa/status'&&m==='GET'){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib untuk membaca status MFA.',428);
 return json(await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);return mfaStatus(s.accounts[u.id]);}));
}
if(m==='POST'&&['auth/mfa/start','auth/mfa/confirm','auth/mfa/disable','auth/mfa/cancel'].includes(path)){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib untuk perubahan MFA.',428);
 const r=await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);const a=s.accounts[u.id];if(path==='auth/mfa/cancel')return cancelMfa(a,token);if(path==='auth/mfa/confirm')return confirmMfa(s,a,token,body.code);const checked=checkCredentials(s,a.username,body.password,Date.now(),path==='auth/mfa/disable'?()=>{const r=disableMfa(s,a,body.code);return r.error?r:null}:undefined);if(checked.error)return checked;return path==='auth/mfa/start'?startMfa(s,a,token):{ok:true}},true);
 if(r.error)return json({code:r.error,message:r.message,correlation_id:corr},r.status);return json(r,200,['auth/mfa/start','auth/mfa/cancel'].includes(path)?{}:{'set-cookie':cookie('',url)});
}
// Recovery redemption authenticates credentials and grant, but never creates a session.
if(m==='POST'&&['auth/mfa/recovery/start','auth/mfa/recovery/finish'].includes(path)){
 const r=await store.execute(s=>{let result;const checked=checkCredentials(s,body.username,body.password,Date.now(),a=>{result=path.endsWith('/start')?beginMfaRecovery(s,a,body.recovery_grant):finishMfaRecovery(s,a,body.recovery_grant,body.code);return result.error?result:null});return checked.error?checked:result},true);
 return r.error?json({code:r.error,message:r.message,correlation_id:corr},r.status):json(r,200,{'set-cookie':cookie('',url)});
}
if(m==='GET'&&path==='auth/mfa/recovery/requests'){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib.',428);
 return json(await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);return listMfaRecovery(s,s.accounts[u.id]);}));
}
if(m==='POST'&&['auth/mfa/recovery/request','auth/mfa/recovery/approve','auth/mfa/recovery/cancel','auth/mfa/regenerate'].includes(path)){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib untuk tindakan keamanan.',428);
 const r=await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);const a=s.accounts[u.id];if(!a.mfa||(!path.endsWith('/regenerate')&&!(path.endsWith('/cancel')?['Admin','Owner'].includes(a.role):a.role===(path.endsWith('/request')?'Admin':'Owner'))))throw new DomainError('SCOPE_DENIED','Tindakan keamanan tidak diizinkan.',403);
 let result;const checked=checkCredentials(s,a.username,body.password,Date.now(),()=>{if(path.endsWith('/regenerate'))result=regenerateMfaCodes(s,a,body.code);else {const err=verifyMfa(s,a,body.code,undefined);if(err)return err;result=path.endsWith('/request')?requestMfaRecovery(s,a,body.account_id,body.reason):path.endsWith('/cancel')?cancelMfaRecovery(s,a,body.account_id,body.request_id):approveMfaRecovery(s,a,body.account_id,body.request_id);}return result.error?result:null});return checked.error?checked:result},true);
 return r.error?json({code:r.error,message:r.message,correlation_id:corr},r.status):json(r,200,path.endsWith('/regenerate')?{'set-cookie':cookie('',url)}:{});
}
if(path==='auth/logout'&&m==='POST'){await store.execute(s=>{const u=authenticate(s,token);requireSessionBinding(binding,token,u);const result=revoke(s,token);recordAuthEvent(s,u,'AUTH_LOGOUT_SUCCEEDED');return result},true);return json({ok:true},200,{'set-cookie':cookie('',url)})}
if(path==='auth/password'&&m==='POST'){await store.execute(s=>{const u=authenticate(s,token);requireSessionBinding(binding,token,u);const result=changePassword(s,u,body.old_password,body.new_password);recordAuthEvent(s,u,'AUTH_PASSWORD_CHANGED');return result},true);return json({ok:true},200,{'set-cookie':cookie('',url)})}
if(path==='permissions/me'&&m==='GET'){
 if(!permissionRehearsalEnabled())throw new DomainError('NOT_FOUND','Endpoint tidak tersedia.',404);
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib.',428);
 return json(await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);const result=ownPermissionSnapshot(s,u,capabilities[u.role]);if(!result)throw new DomainError('RBAC_REHEARSAL_DENIED','Kebijakan tidak tersedia.',403);return result;}));
}
if(cashRequestRoute(m,path)){
 if(!binding)throw new DomainError('SESSION_BINDING_REQUIRED','Binding sesi wajib.',428);
 if(url.search)throw new DomainError('INVALID_QUERY','Parameter tidak diizinkan.',400);
 const r=await store.execute(s=>{const u=authenticate(s,token);if(!u)throw new DomainError('SESSION_EXPIRED','Masuk kembali.',401);requireSessionBinding(binding,token,u);return cashRequestCommand(s,u,m,path,body,token,req.headers.get('idempotency-key')??'');},write&&!path.endsWith('/preview'));
 return r.error?json({code:r.error,message:r.message,correlation_id:corr},r.status):json(r);
}
if(!write&&store.readNative&&!permissionRehearsalEnabled()){const native=await store.readNative(token,path,Object.fromEntries(url.searchParams),binding);if(native!==undefined)return json(native)}
const result=await store.execute(s=>{const now=Date.now(),u=authenticate(s,token,now);requireSessionBinding(binding,token,u);if(permissionRehearsalEnabled()&&!(m==='GET'&&path==='me')){const decision=rehearsalDecision(s,u,m,path);if(!decision.allowed)throw new DomainError('RBAC_REHEARSAL_DENIED','Akses ditolak oleh kebijakan uji.',403);}const result=run(s,u,m,path,body,Object.fromEntries(url.searchParams),req.headers.get('idempotency-key')||'');return path==='me'&&m==='GET'?{...result,...(permissionRehearsalEnabled()?{capabilities:rehearsalCapabilities(s,u,result.capabilities),permission_mode:"REHEARSAL",permission:ownPermissionSnapshot(s,u,result.capabilities)}:{}),session_binding:sessionBinding(token,u),...(idleStatus(s,token,now).enabled?{idle_session:idleStatus(s,token,now)}:{})}:result},write);return json(result)

}catch(e){if(e instanceof EnvConfigurationError)return json({code:e.code,message:e.message,correlation_id:corr},503);if(e instanceof RemoteStorageConfigurationError)return json({code:'STORAGE_CONFIGURATION_INVALID',message:'Konfigurasi penyimpanan deployment tidak valid.',correlation_id:corr},503);if(e instanceof DomainError)return json({code:e.code,message:e.message,correlation_id:corr},e.status);if(remoteDeployment())console.error(corr,'Remote request failed');else console.error(corr,e);return json({code:'INTERNAL_ERROR',message:'Terjadi kesalahan. Muat ulang dan periksa status operasi.',correlation_id:corr},500)}}
