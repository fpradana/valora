import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validRehearsalConfiguration} from '../src/permission-runtime-v20.mjs';
import {dispatch} from '../src/api.mjs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('CP56 rehearsal configuration admits only explicit isolated JSON simulation',()=>{
 assert(validRehearsalConfiguration({}));assert(validRehearsalConfiguration({VALORA_STORAGE:'postgresql',DATABASE_URL:'local'}));
 assert(validRehearsalConfiguration({VALORA_RBAC_REHEARSAL:'1',VALORA_SUPER_ADMIN_REHEARSAL:'1',VALORA_STORAGE:'json',VALORA_MODE:'simulation'}));
 for(const env of [{DATABASE_URL:'local',VALORA_RBAC_REHEARSAL:'1'},{VALORA_STORAGE:'postgresql',VALORA_RBAC_REHEARSAL:'1'},{VALORA_SUPER_ADMIN_REHEARSAL:'1'},{VALORA_RBAC_REHEARSAL:'true'},{VALORA_SUPER_ADMIN_REHEARSAL:'yes'},{VALORA_MODE:'production',VALORA_RBAC_REHEARSAL:'1'}])assert.equal(validRehearsalConfiguration(env),false);
});
test('CP56 incompatible PostgreSQL rehearsal fails before database or authentication access',async()=>{
 const old={...process.env};try{Object.assign(process.env,{VALORA_MODE:'simulation',VALORA_STORAGE:'postgresql',DATABASE_URL:'postgresql://never-connect.invalid/postgres',VALORA_RBAC_REHEARSAL:'1',VALORA_SUPER_ADMIN_REHEARSAL:'1'});
 for(const [path,method] of [['health','GET'],['permissions/me','GET'],['auth/login','POST'],['permissions/admin/login','POST']]){const r=await dispatch(new Request('http://127.0.0.1:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000'},...(method==='POST'?{body:'{}'}:{})}));assert.equal(r.status,503);assert.equal((await r.json()).code,'RBAC_CONFIGURATION_INVALID');}
 }finally{for(const k of Object.keys(process.env))if(!Object.hasOwn(old,k))delete process.env[k];Object.assign(process.env,old);}
});
test('CP56 PostgreSQL evidence lookup explicitly selects storage in a mixed run',()=>{const s=read('RUN_PG_ALL_QA.ps1');assert.match(s,/\$info\.run_id -eq \$env:VALORA_QA_RUN_ID/);assert.match(s,/\$info\.storage -eq \$storage/);assert.match(s,/Get-RunFolder 'QA_RESULTS' 'postgresql'/);assert.match(s,/\$matches\.Count -ne 1/);});
test('CP57 PostgreSQL-only wrapper does not start redundant JSON suite and gathers PG logs',()=>{const s=read('RUN_CP57_QA.ps1');assert.match(s,/if \(!\$PostgreSQLOnly\) \{ \$jsonOk = Run-Step 'json'/);assert.match(s,/if \(\$PostgreSQL -or \$PostgreSQLOnly\) \{ \$pgOk/);for(const file of ['pg-standard-migrate.log','pg-rich-migrate.log','pg-standard-integrity.log','pg-rich-integrity.log','pg-performance.log'])assert.ok(s.includes(file));assert.match(s,/checkpoint=57/);assert.match(s,/release_accepted=\$false/);});
