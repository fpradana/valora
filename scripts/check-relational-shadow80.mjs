// Explicit local sandbox only, no repair or changes to stored data.
import {localPgUrl} from '../src/storage-config.mjs';import {PgStore} from '../src/pg-store.mjs';
let store;try{const url=localPgUrl(process.env.DATABASE_URL,process.argv.includes('--qa')?'qa':'dev');store=new PgStore(url.href);console.log(JSON.stringify(await store.shadowAdministrativeMasters(),null,2))}catch{console.error('Administrative master shadow check failed; no repair attempted.');process.exitCode=1}finally{await store?.close()}
