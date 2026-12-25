// Explicit local sandbox, read-only; never auto-repair mismatched records.
import {localPgUrl} from '../src/storage-config.mjs';import {PgStore} from '../src/pg-store.mjs';
let store;try{const url=localPgUrl(process.env.DATABASE_URL,process.argv.includes('--qa')?'qa':'dev');store=new PgStore(url.href);const result=await store.integrity();console.log(JSON.stringify(result,null,2));if(result.status!=='PASS')process.exitCode=1}catch(e){console.error('Integrity check failed:',e.code||e.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g,'[redacted]'));process.exitCode=1}finally{await store?.close()}
