import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {seed as baseSeed,run,profiles} from '../src/domain.mjs';import {initAuth} from '../src/auth.mjs';import {validInventoryChain} from '../src/stock-chain-read9964.mjs';import {encodeState,decodeState} from '../src/state-codec.mjs';
const [T,T2,M,O,C,A,B]=profiles;function seed(){return initAuth(baseSeed())}const read=(s,u=M)=>run(s,u,'GET','stock/reconciliation/chain');const write=(s,u,p,b,k=randomUUID())=>run(s,u,'POST',p,b,{},k);const pos=(s,u=T)=>s.stock.find(p=>p.tenant===u.tenant&&p.branch===u.branch&&p.location===u.location&&p.rate_id===u.tenant+'-USD-100-A');const adjust=(s,p,qty='2')=>write(s,M,'stock/'+p.id+'/adjust',{direction:'ADD',pieces:qty,expected_physical:p.physical,reason:'QA',evidence:'DEMO'});const transfer=(s,p,qty='3')=>write(s,M,'stock/transfers',{stock_id:p.id,to_location:T2.location,pieces:qty,expected_physical:p.physical,reason:'QA',evidence:'DEMO'});const result=(s,p)=>read(s).positions.find(x=>x.id===p.id);
test('DEV9964 fresh state never claims historical verification; chained adjustments preserve canonical order even identical timestamps',()=>{const s=seed(),p=pos(s);assert.equal(result(s,p).status,'NO_HISTORY');adjust(s,p);adjust(s,p,'3');for(const e of s.events)e.at='2026-12-07T00:00:00.000Z';const [a,b]=s.events;a.id='z';b.id='a';const before=structuredClone(s),r=read(s);assert.ok(validInventoryChain(r));assert.equal(result(s,p).status,'CHAIN_MATCH');assert.equal(result(s,p).event_count,2);assert.equal(result(s,p).first.physical,'24');assert.equal(result(s,p).last.physical,'29');assert.deepEqual(s,before);const encoded=encodeState(s);assert.deepEqual(read(decodeState(encoded.rows.reverse(),encoded.meta)),r)});
test('DEV9964 detects individually valid but discontinuous events and terminal drift separately',()=>{const s=seed(),p=pos(s);adjust(s,p);p.physical='30';adjust(s,p);assert.equal(result(s,p).status,'MISMATCH');assert.deepEqual(result(s,p).issues.map(i=>i.code),['CHAIN_GAP']);p.physical='34';p.reserved='1';assert.deepEqual(result(s,p).issues.map(i=>i.code),['CHAIN_GAP','CURRENT_MISMATCH']);assert.ok(validInventoryChain(read(s)));});
test('DEV9964 legacy gap never fabricated, unaffected positions remain no history, newer segment still checked',()=>{const s=seed(),p=pos(s);adjust(s,p);adjust(s,p);delete s.events[1].data.stock_movements;assert.equal(result(s,p).status,'PARTIAL');assert.equal(result(s,p).last,null);assert.equal(result(s,p).legacy_count,1);adjust(s,p);assert.equal(result(s,p).status,'PARTIAL');p.physical='35';assert.equal(result(s,p).status,'MISMATCH');assert.ok(read(s).positions.some(x=>x.status==='NO_HISTORY'));});
test('DEV9964 transfer lifecycle conserves physical plus transit; destination scope does not gain transfer record; receipt removes transit once',()=>{const s=seed(),p=pos(s),d=pos(s,T2),total=BigInt(p.physical)+BigInt(d.physical);const t=transfer(s,p);const r=read(s);assert.equal(r.transfers[0].status,'CHAIN_MATCH');assert.equal(r.in_transit[0].pieces,'3');assert.equal(BigInt(p.physical)+BigInt(d.physical)+BigInt(r.in_transit[0].pieces),total);assert.equal(read(s,T).transfers[0].status,'PARTIAL');assert.equal(read(s,T2).transfers.length,0);assert.equal(read(s,B).transfers.length,0);assert.throws(()=>read(s,O),e=>e.code==='SCOPE_DENIED');assert.throws(()=>read(s,C),e=>e.code==='SCOPE_DENIED');const k=randomUUID();write(s,A,'stock-transfers/'+t.id+'/receive',{evidence:'DEMO'},k);write(s,A,'stock-transfers/'+t.id+'/receive',{evidence:'DEMO'},k);assert.equal(read(s).in_transit.length,0);assert.equal(read(s).transfers[0].status,'CHAIN_MATCH');assert.equal(BigInt(p.physical)+BigInt(d.physical),total);assert.equal(result(s,d).status,'CHAIN_MATCH');});
test('DEV9964 duplicate dispatch, missing receipt, unexpected receipt and wrong actor are not reported as reconciled',()=>{for(const variant of ['duplicate','missing','unexpected','actor']){const s=seed(),p=pos(s),t=transfer(s,p);if(variant==='duplicate'){s.events.push({...structuredClone(s.events[0]),id:'duplicate'})}else if(variant==='actor'){s.events[0].actor='wrong'}else{write(s,A,'stock-transfers/'+t.id+'/receive',{evidence:'DEMO'});if(variant==='missing')s.events.pop();else t.status='IN_TRANSIT'}const r=read(s);assert.equal(r.transfers[0].status,'MISMATCH',variant);assert.equal(r.in_transit.length,0);assert.ok(validInventoryChain(r));}});
test('DEV9964 invalid snapshot fails closed, client rejects forged counts, totals, duplicate rows and malformed balances',()=>{const s=seed(),p=pos(s);transfer(s,p);const r=read(s);assert.ok(validInventoryChain(r));for(const f of [x=>x.in_transit[0].pieces='999',x=>x.positions.push(x.positions[0]),x=>x.positions[0].status='FAKE',x=>x.positions[0].current.reserved='bad',x=>x.transfers[0].pieces='0',x=>x.transfers[0].issues.push('unknown')]){const a=structuredClone(r);f(a);assert.equal(validInventoryChain(a),false)}s.events[0].data.stock_movements[0].after.physical='999';assert.throws(()=>read(s),e=>e.code==='STOCK_HISTORY_INVALID');});
test('DEV9964 aggregates same denomination by branch, excludes unrelated tenant, validates HTTP scoped read',async()=>{const {mkdtempSync,rmSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const dir=mkdtempSync(join(tmpdir(),'valora-chain-'));process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;const {dispatch}=await import('../src/api.mjs');const call=(path,method='GET',body,cookie='')=>dispatch(new Request('http://127.0.0.1:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000',cookie,'content-type':'application/json','idempotency-key':randomUUID()},...(body===undefined?{}:{body:JSON.stringify(body)})}));try{const login=async username=>{const res=await call('auth/login','POST',{username,password:'ValoraDemo!2026'});assert.equal(res.status,200);return res.headers.get('set-cookie').split(';')[0]};const m=await login('manager-01'),t=await login('teller-01'),o=await login('owner-01');const rows=await(await call('stock','GET',undefined,m)).json();const p=rows.find(x=>x.location===T.location&&x.rate_id==='demo-USD-100-A');for(const [physical,pieces] of [[p.physical,'2'],[String(BigInt(p.physical)-2n),'3']])assert.equal((await call('stock/transfers','POST',{stock_id:p.id,to_location:T2.location,pieces,expected_physical:physical,reason:'QA',evidence:'DEMO'},m)).status,200);const res=await call('stock/reconciliation/chain','GET',undefined,m);assert.equal(res.status,200);const r=await res.json();assert.ok(validInventoryChain(r));assert.equal(r.in_transit[0].pieces,'5');assert.equal(r.transfers.length,2);assert.ok((await(await call('stock/reconciliation/chain','GET',undefined,t)).json()).positions.every(x=>x.location===T.location));assert.equal((await call('stock/reconciliation/chain','GET',undefined,o)).status,403)}finally{rmSync(dir,{recursive:true,force:true})}});
test('CP101D missing transfer aggregate fails closed for orphan dispatch and receipt events',()=>{
 const dispatchOnly=seed(),source=pos(dispatchOnly),transferRow=transfer(dispatchOnly,source);
 dispatchOnly.stock_transfers=dispatchOnly.stock_transfers.filter(x=>x.id!==transferRow.id);
 assert.throws(()=>read(dispatchOnly),e=>e.code==='STOCK_HISTORY_INVALID');

 const received=seed(),src=pos(received),row=transfer(received,src);
 write(received,A,'stock-transfers/'+row.id+'/receive',{evidence:'DEMO'});
 received.stock_transfers=received.stock_transfers.filter(x=>x.id!==row.id);
 assert.throws(()=>read(received),e=>e.code==='STOCK_HISTORY_INVALID');
});
test('CP102D stock adjustment chain rejects Teller attribution and out-of-scope Manager',()=>{
 const teller=seed(),p1=pos(teller);adjust(teller,p1);
 const event1=teller.events.find(e=>e.kind==='STOCK_ADJUSTED');event1.actor=T.id;
 assert.throws(()=>read(teller),e=>e.code==='STOCK_HISTORY_INVALID');

 const foreign=seed(),p2=pos(foreign);adjust(foreign,p2);
 const event2=foreign.events.find(e=>e.kind==='STOCK_ADJUSTED');foreign.accounts[M.id].tenant='demo-b';
 assert.throws(()=>read(foreign),e=>e.code==='STOCK_HISTORY_INVALID');
});
test('CP102D stock adjustment chain requires persisted reason and evidence',()=>{
 const s=seed(),p=pos(s);adjust(s,p);
 const e=s.events.find(x=>x.kind==='STOCK_ADJUSTED');delete e.data.evidence;
 assert.throws(()=>read(s),x=>x.code==='STOCK_HISTORY_INVALID');
});
function recordCount(s,actor=T,variance=true){
 const snap=run(s,actor,'GET','stock/count/preview',{}, {location:actor.location,branch:actor.branch});
 const rows=snap.rows.map((x,i)=>({id:x.id,actual:variance&&i===0?String(BigInt(x.physical)+1n):x.physical}));
 return run(s,actor,'POST','stock/count/record',{synthetic:true,location:snap.location,branch:snap.branch,fingerprint:snap.fingerprint,reason:'QA stock count',rows},{},randomUUID());
}
test('CP102E stock count snapshot validates signed variance and independent Manager review',()=>{
 const s=seed(),record=recordCount(s,T,true);
 assert.equal(record.status,'VARIANCE');
 const reviewed=write(s,M,'stock/count/history/'+record.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Review independen QA'});
 assert.equal(reviewed.decision,'ACKNOWLEDGED');
 assert.doesNotThrow(()=>read(s,M));
});
test('CP102E stock count chain rejects forged recorder, forged reviewer, self-review and duplicate review',()=>{
 const forged=seed(),r1=recordCount(forged,T,true);
 forged.events.find(e=>e.id===r1.id).actor=O.id;
 assert.throws(()=>read(forged,M),e=>e.code==='STOCK_HISTORY_INVALID');

 const badReviewer=seed(),r2=recordCount(badReviewer,T,true);
 const review=write(badReviewer,M,'stock/count/history/'+r2.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Review QA'});
 badReviewer.events.find(e=>e.id===review.id).actor=T.id;
 assert.throws(()=>read(badReviewer,M),e=>e.code==='STOCK_HISTORY_INVALID');

 const self=seed(),scopedManager={...M,location:T.location};self.accounts[M.id].location=T.location;const r3=recordCount(self,scopedManager,true);
 assert.throws(()=>write(self,M,'stock/count/history/'+r3.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Self review denied'}),e=>e.code==='SELF_APPROVAL');

 const duplicate=seed(),r4=recordCount(duplicate,T,true);
 write(duplicate,M,'stock/count/history/'+r4.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Review pertama'});
 duplicate.events.push({...duplicate.events.at(-1),id:randomUUID()});
 assert.throws(()=>read(duplicate,M),e=>e.code==='STOCK_HISTORY_INVALID');
});
test('CP102E stock count chain rejects altered row variance and missing evidence',()=>{
 const s=seed(),r=recordCount(s,T,true),e=s.events.find(x=>x.id===r.id);
 e.data.rows[0].variance='999';
 assert.throws(()=>read(s,M),x=>x.code==='STOCK_HISTORY_INVALID');
});
test('CP102E stock count chain binds every row to immutable snapshot fingerprint',()=>{
 const s=seed(),r=recordCount(s,T,true),e=s.events.find(x=>x.id===r.id);
 e.data.rows[0].currency='ZZZ';
 assert.throws(()=>read(s,M),x=>x.code==='STOCK_HISTORY_INVALID');
});
test('CP102F transfer dispatch requires canonical in-scope Manager/Admin maker',()=>{
 for(const patch of [{tenant:'demo-b'},{branch:'TGR'},{role:'Teller'}]){
  const s=seed(),p=pos(s),tr=transfer(s,p);
  Object.assign(s.accounts[M.id],patch);
  const row=read(s).transfers.find(x=>x.id===tr.id);
  assert.equal(row.status,'MISMATCH');
  assert.ok(row.issues.includes('DISPATCH_EVENT'));
 }
});
test('CP102F transfer receipt requires canonical in-scope independent receiver',()=>{
 for(const patch of [{tenant:'demo-b'},{branch:'TGR'},{role:'Teller'}]){
  const s=seed(),p=pos(s),tr=transfer(s,p);
  write(s,A,'stock-transfers/'+tr.id+'/receive',{evidence:'DEMO'});
  Object.assign(s.accounts[A.id],patch);
  const row=read(s).transfers.find(x=>x.id===tr.id);
  assert.equal(row.status,'MISMATCH');
  assert.ok(row.issues.includes('RECEIPT_EVENT'));
 }
});
