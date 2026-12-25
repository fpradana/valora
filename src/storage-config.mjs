import {VERSION} from './version.mjs';
// Explicit PostgreSQL selection fails closed; legacy DATABASE_URL remains supported.
export function storageMode(env=process.env){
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
