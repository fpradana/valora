// Offline synthetic sandbox migration & logical backup. Never overwrite a target.
import {readFileSync,writeFileSync,existsSync,openSync,closeSync,unlinkSync} from 'node:fs';import {dirname,join} from 'node:path';import {createHash} from 'node:crypto';import {localPgUrl} from '../src/storage-config.mjs';import {transferToStore,transferEvidence,logicalBackup,logicalRestore} from '../src/pg-transfer.mjs';
const [action,file,backupFile]=process.argv.slice(2);let store,sourceLock,sourceFd;
const sha=b=>createHash('sha256').update(b).digest('hex');
const save=(p,v)=>writeFileSync(p,JSON.stringify(v,null,2),{flag:'wx',mode:0o600});
try{
 if(!file||!['import','backup','restore','verify'].includes(action))throw Error('Usage: import <JSON> <new-private-backup> | backup <new-private-backup> | restore <backup> | verify <backup>');
 if(action==='verify'){console.log(JSON.stringify(transferEvidence(logicalRestore(JSON.parse(readFileSync(file,'utf8')))),null,2))}
 else {
  localPgUrl(process.env.DATABASE_URL);if(process.env.VALORA_PG_TRANSFER_CONFIRM!=='OFFLINE_SYNTHETIC_ONLY')throw Error('Stop all VALORA servers, set VALORA_PG_TRANSFER_CONFIRM=OFFLINE_SYNTHETIC_ONLY.');
  const {PgStore}=await import('../src/pg-store.mjs');store=new PgStore();
  if(action==='backup'){const b=await store.execute(logicalBackup);save(file,b);console.log('Logical backup verified:',transferEvidence(logicalRestore(b)).sha256);}
  else if(action==='restore'){const s=logicalRestore(JSON.parse(readFileSync(file,'utf8')));console.log(JSON.stringify(await transferToStore(store,s),null,2));}
  else {if(!backupFile)throw Error('Import requires a new private backup path.');const lock=join(dirname(file),'writer.lock');try{sourceFd=openSync(lock,'wx',0o600);sourceLock=lock;writeFileSync(sourceFd,JSON.stringify({pid:process.pid,action:'offline-pg-import'}))}catch(e){if(e.code==='EEXIST')throw Error('Source writer lock exists; stop server, do not remove automatically.');throw e}const raw=readFileSync(file),s=JSON.parse(raw.toString('utf8'));const b=logicalBackup(s);save(backupFile,b);if(sha(readFileSync(file))!==sha(raw))throw Error('Source changed during backup; import cancelled.');const result=await transferToStore(store,logicalRestore(b));if(sha(readFileSync(file))!==sha(raw))throw Error('Source changed during import; stop and investigate.');console.log(JSON.stringify(result,null,2));}
 }
}catch(e){console.error('PG DATA ERROR:',e.code||e.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g,'[redacted]'));process.exitCode=1}finally{try{await store?.close()}finally{if(sourceFd!==undefined)closeSync(sourceFd);if(sourceLock)unlinkSync(sourceLock)}}
