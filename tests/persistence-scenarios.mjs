import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {run,profiles} from '../src/domain.mjs';import {initAuth} from '../src/auth.mjs';
const [T,T2,M,O,C,A,B,C2]=profiles;
// Each operation is a separate commit/read. Works with serialized harness and actual PgStore.
export async function persistenceScenario(store){
 const cmd=(u,m,p,b,key=randomUUID())=>store.execute(s=>run(s,u,m,p,b,{},key),true),get=(u,p,q={})=>store.execute(s=>run(s,u,'GET',p,{},q));
 await store.execute(s=>{initAuth(s)},true);
 const balance=()=>store.execute(s=>({cash:BigInt(s.cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount),stock:BigInt(s.stock.find(x=>x.id==='demo-L01-USD-100-A').physical),reserved:BigInt(s.stock.find(x=>x.id==='demo-L01-USD-100-A').reserved),ledger:s.ledger_entries.length}));
 for(const dir of ['BNB','BNS']){
  let base=await balance(),t=await cmd(T,'POST','transactions',{direction:dir});
  const upd=async(op,m,b,key)=>{t=await cmd(T,m,'transactions/'+t.id+'/'+op,{expected_version:t.version,...b},key);{const {events,...persisted}=await get(T,'transactions/'+t.id);assert.deepEqual(persisted,t)};return t};
  await upd('customer','PATCH',{customer_id:'demo-c1'});assert.equal(t.customer_label,'Ayu Demo');await upd('lines','PUT',{lines:[{rate_id:'demo-USD-100-A',pieces:'3'}]});
  await upd('payment-plan','PUT',{legs:[{method:'CASH',allocated_idr:t.total_idr}]});await upd('info','PATCH',{source_funds:'Tabungan',purpose:'Demo',scenario:'REVIEW'});await upd('documents','PUT',{synthetic:true,complete:true});await upd('submit','POST',{confirmed_total_idr:t.total_idr});
  const total=BigInt(t.total_idr);assert.equal((await balance()).reserved,base.reserved+(dir==='BNS'?3n:0n));
  t=await cmd(M,'POST','transactions/'+t.id+'/review-amend',{synthetic:true,expected_version:t.version,source_funds:'Penghasilan QA',purpose:'Demo',reason:'QA persistence'});assert.equal((await get(T,'transactions/'+t.id)).source_funds,'Penghasilan QA');assert.equal(t.review,'PENDING');
  t=await cmd(M,'POST','transactions/'+t.id+'/review',{expected_version:t.version,decision:'APPROVE',reason:'QA'});assert.equal((await get(T,'transactions/'+t.id)).review,'APPROVED');
  const leg=t.legs[0].id, key=randomUUID(),body={expected_version:t.version,amount_idr:t.total_idr,cash_received_idr:t.total_idr,change_idr:'0',evidence:'SIM'};
  t=await cmd(T,'POST','transactions/'+t.id+'/legs/'+leg+'/settlements',body,key);assert.deepEqual(await cmd(T,'POST','transactions/'+t.id+'/legs/'+leg+'/settlements',body,key),t);assert.equal((await get(T,'transactions/'+t.id)).payment,'VERIFIED');
  assert.equal((await balance()).cash,base.cash+(dir==='BNS'?total:-total));await upd('handover','POST',{evidence:'SIM'});assert.equal(t.physical,'HANDED_OVER');let end=await balance();assert.equal(end.stock,base.stock+(dir==='BNS'?-3n:3n));assert.equal(end.reserved,base.reserved);assert.ok(end.ledger>base.ledger);await assert.rejects(get(B,'transactions/'+t.id));
 }
 const location='Q'+randomUUID().slice(0,8).toUpperCase();await cmd(A,'POST','admin/locations',{synthetic:true,branch:'JKT',location,name:'Loket QA'});await cmd(A,'POST','admin/locations/'+location+'/rename',{synthetic:true,expected_name:'Loket QA',name:'Loket QA baru'});assert.equal(await store.execute(s=>s.org_locations.find(x=>x.location===location).name),'Loket QA baru');
 let b={synthetic:true,branch:'JKT',location,rows:[['demo-USD-100-A','12','3']]};let p=await cmd(M,'POST','stock/opening/preview',b);await cmd(M,'POST','stock/opening/commit',{...b,fingerprint:p.fingerprint,evidence:'DEMO-QA-OPENING'});assert.ok((await get(M,'stock')).some(x=>x.location===location&&x.physical==='12'&&x.minimum==='3'));
 const code='QA_'+randomUUID().slice(0,8).toUpperCase();let d={synthetic:true,code,label:'Dokumen QA',active:true,expected_version:0,reason:'QA'};await cmd(A,'POST','admin/document-types',d);await cmd(A,'POST','admin/document-types',{...d,expected_version:1,label:'Dokumen QA baru'});assert.ok((await get(A,'document-types')).some(x=>x.code===code&&x.label==='Dokumen QA baru'&&x.version===2));
 let x=await cmd(C,'POST','compliance/screenings',{synthetic:true,customer_id:'demo-c1',risk:'HIGH',pep:'NO_DEMO',due_diligence:'EDD',reason:'QA'});await cmd(C2,'POST','screenings/'+x.id+'/review',{expected_version:x.version,decision:'NO_MATCH_DEMO',reason:'QA'});assert.equal((await get(C,'compliance/workspace')).screenings.find(y=>y.id===x.id).status,'NO_MATCH_DEMO');
}
