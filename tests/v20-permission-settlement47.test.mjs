import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {DemoStore} from '../src/store.mjs';
import {stagePermissionPolicy,reviseStagedPolicy} from '../src/permission-storage-v20.mjs';
const dir=mkdtempSync(join(tmpdir(),'valora-settlement47-'));
process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;
const {dispatch}=await import('../src/api.mjs');
const store=new DemoStore(dir);
let cookie='',binding='';
const call=(path,body,method=body===undefined?'GET':'POST',key=randomUUID())=>dispatch(new Request('http://localhost:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000',cookie,'content-type':'application/json','idempotency-key':key,...(binding?{'x-valora-session-binding':binding}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})}));
async function ok(path,body,method,key){const r=await call(path,body,method,key);const data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return data;}
async function denied(path,body,code,status=403,method){const r=await call(path,body,method);const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));assert.equal(data.code,code);}
async function login(username='admin-01'){cookie='';binding='';const r=await call('auth/login',{username,password:'ValoraDemo!2026'});assert.equal(r.status,200);cookie=r.headers.get('set-cookie').split(';')[0];const session=await r.json();binding=session.session_binding;return session;}
function grant(level){store.execute(s=>{const p=structuredClone(s.permission_policies.demo.roles.Admin);p.features.exchange=level;reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',s.permission_policies.demo.revision,'Admin',p)},true)}
async function draft(direction,review=false){let t=await ok('transactions',{direction});const upd=async(op,method,b)=>t=await ok('transactions/'+t.id+'/'+op,{expected_version:t.version,...b},method);await upd('customer','PATCH',{customer_id:'demo-c1'});await upd('lines','PUT',{lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});await upd('payment-plan','PUT',{legs:[{method:'CASH',allocated_idr:t.total_idr}]});await upd('info','PATCH',{source_funds:'Gaji',purpose:'Perjalanan',scenario:review?'REVIEW':'NORMAL'});return t;}
const submitBody=t=>({expected_version:t.version,confirmed_total_idr:t.total_idr});
const financial=()=>{const s=store.read();return structuredClone({transactions:s.transactions,stock:s.stock,cash:s.cash,counter:s.counter,events:s.events.filter(e=>e.transaction_id),ledger:s.ledger_entries});};
test('CP47 Manager settlement and handover of Admin-created BNS and BNB through HTTP',async()=>{
 try{
 await login();store.execute(s=>{stagePermissionPolicy(s,'demo');s.accounts.root={id:'root',tenant:'demo',role:'SuperAdmin',active:true};Object.assign(s.accounts['admin-01'],{branch:'JKT',location:'L01'});s.shifts=[{id:'admin-shift',tenant:'demo',branch:'JKT',location:'L01',operator:'admin-01',status:'OPEN'}]},true);
 process.env.VALORA_RBAC_REHEARSAL='1';grant('EDITOR');
 for(const dir of ['BNS','BNB']){await login();let d=await draft(dir,true);d=await ok('transactions/'+d.id+'/documents',{expected_version:d.version,synthetic:true,complete:true},'PUT');d=await ok('transactions/'+d.id+'/submit',submitBody(d));
 const path='transactions/'+d.id,settle=path+'/legs/'+d.legs[0].id+'/settlements',handover=path+'/handover';await denied(settle,{},'RBAC_REHEARSAL_DENIED');const session=await login('manager-01');assert.equal(session.permission_mode,'REHEARSAL');assert.equal(session.permission.configured.features.cash,'EDITOR');assert.equal((await ok('me')).permission.revision,session.permission.revision);d=await ok(path+'/review',{expected_version:d.version,decision:'APPROVE',reason:'Independent QA'});
 const changeCash=level=>store.execute(s=>{const p=structuredClone(s.permission_policies.demo.roles.Manager);p.features.cash=level;reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',s.permission_policies.demo.revision,'Manager',p)},true);changeCash('VIEWER');assert.equal((await call('me')).status,401);const viewer=await login('manager-01');assert.equal(viewer.permission.configured.features.cash,'VIEWER');assert.equal((await call('cash/accounts')).status,200);await denied(settle,{},'RBAC_REHEARSAL_DENIED');await denied(handover,{},'RBAC_REHEARSAL_DENIED');changeCash('EDITOR');await login('manager-01');const before=financial();await denied(handover,{expected_version:d.version,evidence:'QA'},'HANDOVER_BLOCKED',409);assert.deepEqual(financial(),before);
 const payment={expected_version:d.version,amount_idr:d.total_idr,cash_received_idr:d.total_idr,change_idr:'0',evidence:'QA synthetic'};const key=randomUUID();const paid=await ok(settle,payment,'POST',key);assert.equal(paid.payment,'VERIFIED');const after=financial();assert.deepEqual(await ok(settle,payment,'POST',key),paid);assert.deepEqual(financial(),after);
 d=await ok(handover,{expected_version:paid.version,evidence:'QA synthetic'});assert.equal(d.physical,'HANDED_OVER');assert.equal(d.workflow,'FINANCIAL_REVIEW');assert.equal(d.journal,'PENDING_POLICY');assert.equal(d.creator,'admin-01');assert.ok(financial().events.some(e=>e.transaction_id===d.id&&e.kind==='PHYSICAL_RECORDED'&&e.actor==='manager-01'));}
 }finally{delete process.env.VALORA_RBAC_REHEARSAL;rmSync(dir,{recursive:true,force:true})}
});
