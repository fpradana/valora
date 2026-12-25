import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {DemoStore} from '../src/store.mjs';
import {stagePermissionPolicy,reviseStagedPolicy} from '../src/permission-storage-v20.mjs';
const dir=mkdtempSync(join(tmpdir(),'valora-submit44-'));
process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;
const {dispatch}=await import('../src/api.mjs');
const store=new DemoStore(dir);
let cookie='',binding='';
const call=(path,body,method=body===undefined?'GET':'POST',key=randomUUID())=>dispatch(new Request('http://localhost:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000',cookie,'content-type':'application/json','idempotency-key':key,...(binding?{'x-valora-session-binding':binding}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})}));
async function ok(path,body,method,key){const r=await call(path,body,method,key);const data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return data;}
async function denied(path,body,code,status=403,method){const r=await call(path,body,method);const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));assert.equal(data.code,code);}
async function login(username='admin-01'){cookie='';binding='';const r=await call('auth/login',{username,password:'ValoraDemo!2026'});assert.equal(r.status,200);cookie=r.headers.get('set-cookie').split(';')[0];binding=(await r.json()).session_binding;}
function grant(level){store.execute(s=>{const p=structuredClone(s.permission_policies.demo.roles.Admin);p.features.exchange=level;reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',s.permission_policies.demo.revision,'Admin',p)},true)}
async function draft(direction,review=false){let t=await ok('transactions',{direction});const upd=async(op,method,b)=>t=await ok('transactions/'+t.id+'/'+op,{expected_version:t.version,...b},method);await upd('customer','PATCH',{customer_id:'demo-c1'});await upd('lines','PUT',{lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});await upd('payment-plan','PUT',{legs:[{method:'CASH',allocated_idr:t.total_idr}]});await upd('info','PATCH',{source_funds:'Gaji',purpose:'Perjalanan',scenario:review?'REVIEW':'NORMAL'});return t;}
const submitBody=t=>({expected_version:t.version,confirmed_total_idr:t.total_idr});
const financial=()=>{const s=store.read();return structuredClone({transactions:s.transactions,stock:s.stock,cash:s.cash,counter:s.counter,events:s.events.filter(e=>e.transaction_id),ledger:s.ledger_entries});};
test('CP44 Admin submit and archive HTTP acceptance',async t=>{
 try{
 await login();store.execute(s=>{stagePermissionPolicy(s,'demo');s.accounts.root={id:'root',tenant:'demo',role:'SuperAdmin',active:true};Object.assign(s.accounts['admin-01'],{branch:'JKT',location:'L01'});s.shifts=[{id:'admin-shift',tenant:'demo',branch:'JKT',location:'L01',operator:'admin-01',status:'OPEN'}]},true);
 process.env.VALORA_RBAC_REHEARSAL='1';grant('EDITOR');await login();
 await t.test('BNS submit retains validation, reserves stock once, audit identity and replay',async()=>{
 const d=await draft('BNS'),path='transactions/'+d.id+'/submit';const before=financial();
 await denied(path,{...submitBody(d),confirmed_total_idr:'1'},'TOTAL_MISMATCH',409);assert.deepEqual(financial(),before);
 await denied(path,{...submitBody(d),expected_version:d.version-1},'STALE_VERSION',409);assert.deepEqual(financial(),before);
 const key=randomUUID(),submitted=await ok(path,submitBody(d),'POST',key);assert.equal(submitted.workflow,'SUBMITTED');assert.equal(submitted.review,'NOT_REQUIRED');assert.equal(submitted.physical,'RESERVED');assert.equal(submitted.creator,'admin-01');assert.equal(submitted.shift_id,'admin-shift');assert.ok(submitted.invoice_no);
 const after=financial();const pos=s=>s.stock.find(p=>p.tenant==='demo'&&p.branch==='JKT'&&p.location==='L01'&&p.rate_id==='demo-USD-100-A');assert.equal(BigInt(pos(after).reserved)-BigInt(pos(before).reserved),1n);assert.equal(pos(after).physical,pos(before).physical);assert.deepEqual(after.cash,before.cash);assert.deepEqual(after.ledger,before.ledger);assert.ok(after.events.some(e=>e.transaction_id===d.id&&e.kind==='SUBMITTED'&&e.actor==='admin-01'));
 assert.deepEqual(await ok(path,submitBody(d),'POST',key),submitted);assert.deepEqual(financial(),after);
 await denied('transactions/'+d.id+'/legs/'+d.legs[0].id+'/settlements',{},'RBAC_REHEARSAL_DENIED');await denied('transactions/'+d.id+'/handover',{},'RBAC_REHEARSAL_DENIED');assert.deepEqual(financial(),after);
 });
 await t.test('BNB review requires documents; independent Manager review',async()=>{
 let d=await draft('BNB',true),path='transactions/'+d.id+'/submit';const before=financial();await denied(path,submitBody(d),'DOCS_REQUIRED',422);assert.deepEqual(financial(),before);
 d=await ok('transactions/'+d.id+'/documents',{expected_version:d.version,synthetic:true,complete:true},'PUT');const submitted=await ok(path,submitBody(d));assert.equal(submitted.workflow,'SUBMITTED');assert.equal(submitted.review,'PENDING');assert.equal(submitted.physical,'NOT_RECEIVED');assert.deepEqual(financial().stock,before.stock);
 await denied('transactions/'+d.id+'/review',{expected_version:submitted.version,decision:'APPROVE',reason:'QA'},'RBAC_REHEARSAL_DENIED');await login('manager-01');const approved=await ok('transactions/'+d.id+'/review',{expected_version:submitted.version,decision:'APPROVE',reason:'QA independent'});assert.equal(approved.review,'APPROVED');await login();
 });
 await t.test('original shift and revocation enforced for draft mutations',async()=>{
 const d=await draft('BNS'),path='transactions/'+d.id+'/submit',before=financial();store.execute(s=>{s.shifts[0].status='CLOSED';s.shifts.push({...s.shifts[0],id:'different-shift',status:'OPEN'})},true);await denied(path,submitBody(d),'RBAC_REHEARSAL_DENIED');await denied('transactions/'+d.id+'/info',{expected_version:d.version,source_funds:'Gaji',purpose:'QA',scenario:'NORMAL'},'RBAC_REHEARSAL_DENIED',403,'PATCH');assert.deepEqual(financial(),before);
 store.execute(s=>{s.shifts.pop();s.shifts[0].status='OPEN'},true);grant('VIEWER');await login();await denied(path,submitBody(d),'RBAC_REHEARSAL_DENIED');assert.deepEqual(financial(),before);grant('EDITOR');await login();
 const archived=await ok('transactions/'+d.id+'/archive',{expected_version:d.version,reason:'Tidak dilanjutkan'});assert.equal(archived.workflow,'ARCHIVED');assert.equal(archived.archive.actor,'admin-01');assert.deepEqual(financial().stock,before.stock);assert.deepEqual(financial().cash,before.cash);
 });
 await t.test('legacy mode still denies Admin submit',async()=>{const d=await draft('BNB');delete process.env.VALORA_RBAC_REHEARSAL;await denied('transactions/'+d.id+'/submit',submitBody(d),'SCOPE_DENIED');});
 }finally{delete process.env.VALORA_RBAC_REHEARSAL;rmSync(dir,{recursive:true,force:true})}
});
