import assert from 'node:assert/strict';
import {localPgUrl} from '../src/storage-config.mjs';
import {PgStore} from '../src/pg-store.mjs';
import {logicalBackup,logicalRestore,transferEvidence,transferToStore} from '../src/pg-transfer.mjs';
if(process.env.VALORA_CP105_CHILD!=='ISOLATED_DATABASES_ONLY')throw Error('Disposable recovery only');
const sourceUrl=localPgUrl(process.env.DATABASE_URL,'qa');
const targetUrl=localPgUrl(process.env.VALORA_CP105_RECOVERY_URL,'qa');
assert.notEqual(sourceUrl.pathname,targetUrl.pathname);
assert.equal(sourceUrl.host,targetUrl.host);
assert.equal(sourceUrl.username,targetUrl.username);
const source=new PgStore(sourceUrl.href),target=new PgStore(targetUrl.href);
try{
 const backup=await source.execute(logicalBackup);
 const expected=await source.execute(transferEvidence);
 const restored=logicalRestore(JSON.parse(JSON.stringify(backup)));
 assert.equal(transferEvidence(restored).sha256,expected.sha256);
 assert(expected.transactions>0);
 const corrupted=structuredClone(backup);
 for(const key of Object.keys(corrupted))delete corrupted[key];
 assert.throws(()=>logicalRestore(corrupted));
 assert.throws(()=>logicalRestore({...backup,payload:backup.payload+' '}),/Checksum/);
 assert.throws(()=>logicalRestore({...backup,sha256:'0'.repeat(64)}),/Checksum/);
 const pristine=await target.execute(transferEvidence);
 await assert.rejects(async()=>transferToStore(target,logicalRestore({...backup,payload:backup.payload+' '})),/Checksum/);
 assert.deepEqual(await target.execute(transferEvidence),pristine);
 const actual=await transferToStore(target,restored);
 assert.deepEqual(actual,expected);
 assert.equal((await target.integrity()).status,'PASS');
 await assert.rejects(transferToStore(target,restored),/not pristine/);
 assert.deepEqual(await target.execute(transferEvidence),expected);
 assert.deepEqual(await source.execute(transferEvidence),expected);
 console.log(JSON.stringify({status:'PASS',transactions:expected.transactions,ledger_entries:expected.ledger_entries,events:expected.events,checksum_match:true,overwrite_denied:true,invalid_backup_denied:true}));
}catch(error){process.exitCode=1;console.log(JSON.stringify({status:'FAIL',error_type:error.name,detail:String(error.message).slice(0,120)}));}
finally{await Promise.all([source.close(),target.close()]);}
