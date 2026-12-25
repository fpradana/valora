import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {DemoStore} from '../src/store.mjs';
import {stagePermissionPolicy,reviseStagedPolicy} from '../src/permission-storage-v20.mjs';
import {rehearsalDecision} from '../src/permission-runtime-v20.mjs';
const dir=mkdtempSync(join(tmpdir(),'valora-grant43-'));
process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;
const {dispatch}=await import('../src/api.mjs');
test('Admin grant via HTTP: default deny, viewer deny, editor create, revoke, no implicit management',async()=>{
 const store=new DemoStore(dir);let cookie='',binding='';
 const call=(path,body,method=body===undefined?'GET':'POST',proof=binding)=>dispatch(new Request('http://localhost:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000',cookie,'content-type':'application/json','idempotency-key':randomUUID(),...(proof?{'x-valora-session-binding':proof}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})}));
 async function login(){cookie='';binding='';const r=await call('auth/login',{username:'admin-01',password:'ValoraDemo!2026'});assert.equal(r.status,200);cookie=r.headers.get('set-cookie').split(';')[0];binding=(await r.json()).session_binding;}
 function grant(level){store.execute(s=>{const p=structuredClone(s.permission_policies.demo.roles.Admin);p.features.exchange=level;reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',s.permission_policies.demo.revision,'Admin',p)},true)}
 try{
 delete process.env.VALORA_RBAC_REHEARSAL;await login();assert.equal((await call('permissions/me')).status,404);assert.equal((await call('transactions',{direction:'BNS'})).status,403);
 store.execute(s=>{stagePermissionPolicy(s,'demo');s.accounts.root={id:'root',tenant:'demo',role:'SuperAdmin',active:true};Object.assign(s.accounts['admin-01'],{branch:'JKT',location:'L01'});s.shifts=[{id:'admin-shift',tenant:'demo',branch:'JKT',location:'L01',operator:'admin-01',status:'OPEN'}]},true);
 process.env.VALORA_RBAC_REHEARSAL='1';await login();assert.equal((await call('transactions',{direction:'BNS'})).status,403);
 grant('VIEWER');await login();assert.equal((await call('transactions',{direction:'BNS'})).status,403);
 grant('EDITOR');await login();assert.equal((await call('permissions/me',undefined,'GET','')).status,428);assert.equal((await call('permissions/me',undefined,'GET','a'.repeat(64))).status,409);
 const own=await call('permissions/me');assert.equal(own.status,200);const snap=await own.json();assert.equal(snap.configured.features.exchange,'EDITOR');assert.equal(snap.adminDraftCreate,true);assert.equal(snap.managementEnabled,false);assert(!snap.roles&&!snap.accounts);
 assert.equal((await call('permissions/me',{})).status,403);
 let r=await call('transactions',{direction:'BNS'});assert.equal(r.status,200);let draft=await r.json();assert.equal(draft.creator,'admin-01');assert.equal(draft.shift_id,'admin-shift');assert.equal(draft.workflow,'DRAFT');
 const info={expected_version:draft.version,source_funds:'Gaji',purpose:'Perjalanan',scenario:'NORMAL'};
 r=await call('transactions/'+draft.id+'/info',info,'PATCH');assert.equal(r.status,200);assert.equal((await r.json()).source_funds,'Gaji');
 assert.equal((await call('transactions/'+draft.id+'/info',info,'PATCH')).status,409);
 assert.equal((await call('transactions/'+draft.id+'/submit',{expected_version:draft.version+1})).status,422);
 r=await call('transactions',{direction:'BNB'});assert.equal(r.status,200);assert.equal((await r.json()).direction,'BNB');
 store.execute(s=>{s.shifts[0].operator='teller-01'},true);assert.equal((await call('transactions',{direction:'BNS'})).status,403);
 store.execute(s=>{s.shifts[0].operator='admin-01';const a=s.accounts['admin-01'];assert.equal(rehearsalDecision(s,{...a,location:'L02'},'POST','transactions').allowed,false)},true);
 grant('NONE');assert.equal((await call('permissions/me')).status,401);await login();assert.equal((await call('transactions',{direction:'BNS'})).status,403);
 }finally{delete process.env.VALORA_RBAC_REHEARSAL;rmSync(dir,{recursive:true,force:true})}
});
