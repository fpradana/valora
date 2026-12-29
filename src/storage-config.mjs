import {VERSION} from './version.mjs';
export class RemoteStorageConfigurationError extends Error {
 constructor(){super('Remote deployment requires explicit preview PostgreSQL storage.');this.name='RemoteStorageConfigurationError'}
}
export function remoteDeployment(env=process.env){
 return env.VERCEL_ENV!=='development'&&(env.VERCEL==='1'||env.VERCEL_ENV!==undefined);
}
function validRemoteDatabaseUrl(raw){
 if(typeof raw!=='string'||!raw||/[\s\x00-\x1f\x7f]/.test(raw))return false;
 try{
  const url=new URL(raw);
  if(!['postgres:','postgresql:'].includes(url.protocol)||!url.hostname||!url.username||url.pathname.length<2||url.pathname.slice(1).includes('/')||url.hash)return false;
  if(url.port==='0'||!(/^[a-z0-9.-]+$/i.test(url.hostname)||/^\[[a-f0-9:.]+\]$/i.test(url.hostname)))return false;
  for(const part of [url.username,url.password,url.hostname,url.pathname,url.search])if(/[\x00-\x1f\x7f]/.test(decodeURIComponent(part)))return false;
  for(const key of ['host','port','user','password','database','dbname'])if(url.searchParams.has(key))return false;
  if(!['require','verify-ca','verify-full'].includes(url.searchParams.get('sslmode')))return false;
  return true;
 }catch{return false}
}
// Remote deployment never selects or falls back to filesystem JSON.
// Local explicit PostgreSQL selection and legacy DATABASE_URL remain supported.
export function storageMode(env=process.env){
 if(remoteDeployment(env)){
  if(env.VERCEL_ENV!=='preview'||env.VALORA_STORAGE!=='postgresql'||!validRemoteDatabaseUrl(env.DATABASE_URL))throw new RemoteStorageConfigurationError();
  return 'postgresql';
 }
 const mode=env.VALORA_STORAGE|| (env.DATABASE_URL?'postgresql':'json');
 if(!['postgresql','json'].includes(mode))throw Error('VALORA_STORAGE must be postgresql or json');
 if(mode==='postgresql'&&!env.DATABASE_URL)throw Error('PostgreSQL selected but DATABASE_URL missing; no JSON fallback.');
 if(mode==='json'&&env.DATABASE_URL)throw Error('Conflicting JSON mode and DATABASE_URL; clear DATABASE_URL explicitly.');
 return mode;
}
export function localPgUrl(raw,kind='dev'){
 const u=new URL(raw||'');const db=u.pathname.slice(1);
 if(!['postgres:','postgresql:'].includes(u.protocol)||!['127.0.0.1','localhost','[::1]'].includes(u.hostname)||!u.username||u.search||u.hash)throw Error('Use local PostgreSQL URL, without query or fragment.');
 const pattern=kind==='admin'?/^postgres$/:kind==='qa'?new RegExp('^valora_qa'+VERSION.split('.')[1]+'_[a-f0-9]{16}$'):new RegExp('^valora_dev(?:'+Array.from({length:Number(VERSION.split('.')[1])-13},(_,i)=>i+14).join('|')+')_[a-f0-9]{12}$');
 if(!pattern.test(db))throw Error('Database name outside permitted '+kind+' scope.');return u;
}
