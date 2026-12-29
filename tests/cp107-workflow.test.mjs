import test from 'node:test';import assert from 'node:assert/strict';
import {seed,profiles,run} from '../src/domain.mjs';
const user=id=>profiles.find(p=>p.id===id);
const idem=()=>'cp107-'+Math.random().toString(36).slice(2,12);
const sim=(s,u,b)=>run(s,u,'POST','imports/negative-stock-simulation',b,{},idem());

test('DG-09 manual is role-scoped with no existence leak',()=>{
 const s=seed();
 const teller=run(s,user('teller-01'),'GET','help/manual');
 assert.ok(teller.sections.some(x=>x.id==='teller-transaction'));
 assert.ok(!teller.sections.some(x=>x.id==='compliance-goaml-draft'));
 assert.equal(run(s,user('compliance-01'),'GET','help/manual/compliance-goaml-draft').id,'compliance-goaml-draft');
 for(const id of ['compliance-goaml-draft','does-not-exist'])
  assert.throws(()=>run(s,user('teller-01'),'GET','help/manual/'+id),e=>e.code==='NOT_FOUND'&&e.status===404);
 const ctx=run(s,user('teller-01'),'GET','help/manual',{},{context:'import'});
 assert.deepEqual(ctx.sections.map(x=>x.id),['teller-import-stock']);
 assert.throws(()=>run(s,user('teller-01'),'GET','help/manual',{},{q:'x'}),e=>e.code==='SEARCH_TOO_SHORT');
 assert.throws(()=>run(s,user('teller-01'),'GET','help/manual',{},{context:'import',q:'stok'}),e=>e.code==='INVALID_QUERY');
 assert.throws(()=>run(s,user('teller-01'),'GET','help/manual',{},{tenant:'demo-b'}),e=>e.code==='INVALID_QUERY');
});

test('DG-09 notifications are in-app only and maker-checker aware',()=>{
 const s=seed();
 s.transactions.push(
  {id:'tx-own',tenant:'demo',branch:'JKT',location:'L01',creator:'manager-01',review:'PENDING',workflow:'SUBMITTED'},
  {id:'tx-other',tenant:'demo',branch:'JKT',location:'L01',creator:'teller-01',review:'PENDING',workflow:'SUBMITTED'},
  {id:'tx-foreign',tenant:'demo-b',branch:'JKT',location:'L01',creator:'other-01',review:'PENDING',workflow:'SUBMITTED'});
 const mgr=run(s,user('manager-01'),'GET','notifications');
 assert.equal(mgr.delivery,'NOT_IMPLEMENTED_NO_SEND_INFRASTRUCTURE');
 assert.equal(mgr.items.find(i=>i.type==='review_pending').count,1);
 const teller=run(s,user('teller-01'),'GET','notifications');
 assert.ok(!teller.items.some(i=>i.type==='review_pending'));
 assert.ok(teller.items.every(i=>i.channel==='in_app_only'));
});

test('DG-12 simulation uses scoped stock, never posts, queues corrections',()=>{
 const s=seed();const before=structuredClone(s.stock);
 const r=sim(s,user('teller-01'),{synthetic:true,reference:'SIM-1',lines:[
  {group:'JKT/L01/A',currency:'USD',denomination:'100',direction:'BNS',pieces:'30',reference:'IMP-1'}]});
 assert.equal(r.posting_permitted,false);assert.equal(r.negative_posting_permitted,false);
 assert.equal(r.summary.negative_group_count,1);
 assert.equal(r.correction_queue[0].shortfall_pieces,'6'); // 24 available - 30 out
 assert.deepEqual(s.stock,before);
 assert.ok(s.events.some(e=>e.kind==='IMPORT_NEGATIVE_STOCK_SIMULATED'));
});

test('DG-12 authorization and negative cases',()=>{
 const s=seed();const line={group:'JKT/L01/A',currency:'USD',denomination:'100',direction:'BNS',pieces:'1'};
 for(const id of ['owner-01','compliance-01'])
  assert.throws(()=>sim(s,user(id),{synthetic:true,reference:'X',lines:[line]}),e=>e.status===403);
 assert.throws(()=>sim(s,user('teller-01'),{synthetic:false,reference:'X',lines:[line]}),e=>e.code==='SYNTHETIC_ONLY');
 assert.throws(()=>sim(s,user('teller-01'),{synthetic:true,reference:'X',lines:[{...line,pieces:'0'}]}),e=>e.code==='INVALID_LINE');
 assert.throws(()=>sim(s,user('teller-01'),{synthetic:true,batch_id:'nope'}),e=>e.status===404);
 assert.throws(()=>sim(s,user('teller-01'),{synthetic:true,reference:'X',lines:[line],positions:[]}),e=>e.code==='IMMUTABLE_FIELD');
});

test('DG-12 batch simulation respects actor and tenant isolation',()=>{
 const s=seed();
 s.import_batches.push({id:'batch-1',tenant:'demo',branch:'JKT',location:'L01',actor:'teller-01',filename:'x.csv',status:'PREVIEW',version:1});
 s.import_groups.push({id:'g1',batch_id:'batch-1',tenant:'demo',branch:'JKT',location:'L01',actor:'teller-01',
  external_code:'IMP-9',status:'READY',rows:[{direction:'BNS',currency:'USD',face:'100',grade:'A',pieces:'30'}]});
 const r=sim(s,user('teller-01'),{synthetic:true,batch_id:'batch-1'});
 assert.equal(r.correction_queue[0].shortfall_pieces,'6');
 assert.throws(()=>sim(s,user('teller-02'),{synthetic:true,batch_id:'batch-1'}),e=>e.status===404);
 assert.throws(()=>sim(s,user('other-01'),{synthetic:true,batch_id:'batch-1'}),e=>e.status===404);
 assert.equal(sim(s,user('manager-01'),{synthetic:true,batch_id:'batch-1'}).summary.has_negative,true);
});
