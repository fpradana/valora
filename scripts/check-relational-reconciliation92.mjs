// Local-only read-only reconciliation. Never print record values or repair data.
import {localPgUrl} from '../src/storage-config.mjs';
import {PgStore} from '../src/pg-store.mjs';
let store;try{const url=localPgUrl(process.env.DATABASE_URL,process.argv.includes('--qa')?'qa':'dev');store=new PgStore(url.href);const result=await store.relationalReconciliation();console.log(JSON.stringify(result,null,2));if(result.status!=='PASS')process.exitCode=1}catch{console.error('Relational reconciliation failed; no repair attempted.');process.exitCode=1}finally{await store?.close()}
