// Explicit local sandbox only; read-only rehearsal, no automatic repair.
import {localPgUrl} from '../src/storage-config.mjs';import {PgStore} from '../src/pg-store.mjs';
let store;try{const url=localPgUrl(process.env.DATABASE_URL,process.argv.includes('--qa')?'qa':'dev');store=new PgStore(url.href);const result=await store.shadowDocumentCatalogue();console.log(JSON.stringify(result,null,2));}catch{console.error('Document catalogue shadow check failed; no repair attempted.');process.exitCode=1}finally{await store?.close()}
