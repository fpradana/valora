import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {seed,run,profiles} from '../src/domain.mjs';import {buildRead20} from '../src/sql-read20.mjs';import {withDemoClock} from '../src/demo-clock.mjs';
const [T,T2,M,O,C,A,B]=profiles;const cmd=(s,u,m,p,b={},key=randomUUID())=>run(s,u,m,p,b,{},key);const get=(s,u,p,q={})=>run(s,u,'GET',p,{},q);const update=(s,u,t,op,m,b)=>cmd(s,u,m,'transactions/'+t.id+'/'+op,{...b,expected_version:t.version});
function submitted(s){let t=cmd(s,T,'POST','transactions',{direction:'BNS'});t=update(s,T,t,'customer','PATCH',{customer_id:'demo-c1'});t=update(s,T,t,'lines','PUT',{lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});t=update(s,T,t,'payment-plan','PUT',{legs:[{method:'CASH',allocated_idr:t.total_idr}]});t=update(s,T,t,'info','PATCH',{source_funds:'Demo',purpose:'Demo',scenario:'NORMAL'});return update(s,T,t,'submit','POST',{confirmed_total_idr:t.total_idr})}
test('DEV27 archive preserves reason, WIB date and maker; filter, visibility, no balance movement',()=>{const s=seed(),t=cmd(s,T,'POST','transactions',{direction:'BNS'}),financial=structuredClone([s.cash,s.stock,s.ledger_entries]);const x=withDemoClock(Date.parse('2026-12-04T18:00:00Z'),()=>update(s,T,t,'archive','POST',{reason:'QA duplikat'}));assert.equal(x.archive.reason,'QA duplikat');assert.equal(x.archive.day,'2026-12-05');assert.equal(x.archive.previous_workflow,'DRAFT');assert.equal(x.archive.actor,T.id);assert.equal(get(s,M,'transactions/archives',{archived_from:'2026-12-05',archived_to:'2026-12-05'}).length,1);assert.equal(get(s,M,'transactions/archives',{archived_to:'2026-12-04'}).length,0);assert.equal(get(s,{...T,id:'other-teller'},'transactions/archives').length,0);assert.throws(()=>get(s,{...T,id:'other-teller'},'transactions/'+t.id),e=>e.code==='NOT_FOUND');assert.throws(()=>get(s,M,'transactions',{archived_from:'2026-12-05'}),e=>e.code==='INVALID_QUERY');assert.deepEqual([s.cash,s.stock,s.ledger_entries],financial);const plan=buildRead20(T,'transactions/archives',{archived_from:'2026-12-05',page:'1'});assert.match(plan.cte,/archive.*day/);assert.ok(plan.args.includes('2026-12-05'))});
test('DEV27 correction snapshot, no duplicate open case, stale approval rejected, no partial invalid mutation',()=>{const s=seed();let t=submitted(s);const b={transaction_id:t.id,reason:'QA',evidence:'SIM'};const c=cmd(s,M,'POST','corrections',b);assert.equal(c.transaction_version,t.version);assert.equal(c.transaction_snapshot.total_idr,t.total_idr);assert.throws(()=>cmd(s,M,'POST','corrections',b),e=>e.code==='CORRECTION_OPEN');assert.throws(()=>cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:''}),e=>e.code==='FIELD_REQUIRED');assert.equal(s.correction_cases[0].status,'REQUESTED');t=update(s,T,t,'legs/'+t.legs[0].id+'/settlements','POST',{amount_idr:t.total_idr,cash_received_idr:t.total_idr,change_idr:'0',evidence:'SIM'});const before=structuredClone([s.cash,s.stock,s.ledger_entries]);assert.throws(()=>cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}),e=>e.code==='STALE_VERSION');assert.equal(cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'REJECT',reason:'Ajukan ulang'}).status,'REJECTED');assert.deepEqual([s.cash,s.stock,s.ledger_entries],before);assert.ok(cmd(s,M,'POST','corrections',b).id)});


test('CP93 correction approval checks recorded snapshot even if version is unchanged',()=>{
 const s=seed(),t=submitted(s),c=cmd(s,M,'POST','corrections',{transaction_id:t.id,reason:'QA',evidence:'SIM'});
 const row=s.transactions.find(x=>x.id===t.id);
 row.total_idr='1';
 const before=structuredClone(s);
 assert.throws(()=>cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}),e=>e.code==='STALE_VERSION');
 assert.deepEqual(s,before);
 assert.equal(cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'REJECT',reason:'Ajukan ulang'}).status,'REJECTED');
});

test('CP93 legacy missing evidence cannot approve but can reject without financial mutation',()=>{
 for(const field of ['transaction_version','transaction_snapshot']){
  const s=seed(),t=submitted(s),c=cmd(s,M,'POST','corrections',{transaction_id:t.id,reason:'QA',evidence:'SIM'});
  delete s.correction_cases.find(x=>x.id===c.id)[field];
  const before=structuredClone(s);
  assert.throws(()=>cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}),e=>e.code==='STALE_VERSION');
  assert.deepEqual(s,before);
  assert.equal(cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'REJECT',reason:'Ajukan ulang'}).status,'REJECTED');
  for(const k of ['cash','stock','ledger_entries','transactions'])assert.deepEqual(s[k],before[k]);
 }
});
test('CP93 independent current correction approval is policy pending and nonfinancial',()=>{
 const s=seed(),t=submitted(s),c=cmd(s,M,'POST','corrections',{transaction_id:t.id,reason:'QA',evidence:'SIM'});
 const before=structuredClone(s);
 assert.throws(()=>cmd(s,M,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}),e=>e.code==='SELF_APPROVAL');
 assert.deepEqual(s,before);
 assert.equal(cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}).status,'APPROVED_PENDING_POLICY');
 const approved=structuredClone(s);
 assert.throws(()=>cmd(s,A,'POST','corrections/'+c.id+'/review',{decision:'APPROVE',reason:'QA'}),e=>e.code==='INVALID_STATE');
 assert.deepEqual(s,approved);
 for(const k of ['cash','stock','ledger_entries','transactions'])assert.deepEqual(s[k],before[k]);
});
