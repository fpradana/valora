// Run exclusively on the disposable QA database; output contains counts and a digest, never records.
import {localPgUrl} from '../src/storage-config.mjs';
import {PgStore} from '../src/pg-store.mjs';
import {validatePermissionStorage} from '../src/permission-storage-v20.mjs';
import {digest} from '../src/pg-transfer.mjs';
const target=localPgUrl(process.env.DATABASE_URL,'qa');
if(target.href!==localPgUrl(process.env.VALORA_TEST_DATABASE_URL,'qa').href)throw Error('QA target mismatch');
const store=new PgStore(target.href);
try{const snapshot=await store.execute(s=>{validatePermissionStorage(s);return {policies:Object.keys(s.permission_policies||{}).length,history:s.permission_history.length,sha256:digest({policies:s.permission_policies,history:s.permission_history})}});if(snapshot.policies<2||snapshot.history<3)throw Error('Permission persistence fixture missing');console.log(JSON.stringify(snapshot));}finally{await store.close()}
