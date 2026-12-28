import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {seed,run,profiles} from '../src/domain.mjs';import {seedHistory} from '../src/rich-seed.mjs';import {validStoredReport,validatedAggregateGroups} from '../src/report-integrity9954.mjs';import {aggregateReport78} from '../src/sql-report78.mjs';import {requireSnapshotExport} from '../src/report-view9946.mjs';import {validateState} from '../src/backup.mjs';
const [T,T2,M,O,C,A,B]=profiles;const get=(s,u,p,q={})=>run(s,u,'GET',p,{},q),write=(s,u,m,p,b)=>run(s,u,m,p,b,{},randomUUID()),preview=(s,u,c,q={})=>get(s,u,'reports/preview/'+c,{view:'ANALYTIC',...q}),save=(s,u,p)=>write(s,u,'POST','reports/snapshots',{code:p.code,filter:p.filter,preview_hash:p.preview_hash});const sum=(xs,f)=>xs.reduce((a,x)=>a+BigInt(f(x)),0n).toString();const err=(fn,code)=>assert.throws(fn,e=>e.code===code);
const group={group_key:'JKT',count:'2',bns_count:'1',bnb_count:'1',paid:'1',handed_over:'1',bns_idr:'9007199254740993',bnb_idr:'2',total_idr:'9007199254740995',actual_idr:'1'};
test('DEV9954 SQL aggregate accepts exact precision and rejects inconsistent/duplicate/out-of-scope groups before fingerprint',async()=>{const p=preview(seed(),M,'CONSOLIDATED');const client=rows=>({query:async()=>({rows})});const r=await aggregateReport78(client([group]),M,p);assert.equal(r.metrics.submitted_idr,group.total_idr);assert.equal(r.rows[0][4],group.total_idr);for(const rows of [[group,group],...[{group_key:'TGR'},{count:'0'},{count:'1e2'},{paid:'3'},{handed_over:'3'},{actual_idr:'9007199254740996'},{total_idr:'9007199254740994'},{bnb_idr:'-1'},{count:'9007199254740993'}].map(patch=>[{...group,...patch}])])await assert.rejects(aggregateReport78(client(rows),M,p),/Invalid report aggregate/);assert.deepEqual((await aggregateReport78(client([]),M,p)).rows,[]);});
test('DEV9954 aggregate bucket validates period boundaries including week spanning year and rejects malformed dates',()=>{const p={code:'SUMMARY',filter:{bucket:'WEEK',from:'2026-01-01',to:'2026-01-04'}};assert.equal(validatedAggregateGroups([{...group,group_key:'2025-12-29'}],M,p).length,1);for(const k of ['2025-12-28','2026-01-05','2026-02-30'])assert.throws(()=>validatedAggregateGroups([{...group,group_key:k}],M,p),/Invalid report aggregate/);assert.throws(()=>validatedAggregateGroups([{...group,group_key:'2026-01-01'}],M,{code:'SUMMARY',filter:{direction:'BNB'}}));});
test('DEV9954 immutable analytical snapshot detects corrupted rows, metrics, filter and hash; backup rejects, no new export event',()=>{const s=seed();seedHistory(s);const p=preview(s,M,'SUMMARY'),snap=save(s,M,p),path='reports/snapshots/'+snap.id;assert.ok(validStoredReport(snap));const original=structuredClone(s.report_snapshots[0]);for(const mutate of [x=>x.rows[0][4]='1',x=>x.metrics.submitted_idr='1',x=>x.filter.from='2000-01-01',x=>x.preview_hash='0'.repeat(64),x=>x.unique_transactions++]){s.report_snapshots[0]=structuredClone(original);mutate(s.report_snapshots[0]);const before=s.events.length;err(()=>get(s,M,path),'REPORT_INTEGRITY');err(()=>write(s,M,'POST',path+'/export',{}),'REPORT_INTEGRITY');assert.equal(s.events.length,before);assert.throws(()=>validateState(s),/Integritas snapshot/);err(()=>get(s,B,path),'NOT_FOUND');}s.report_snapshots[0]=original;assert.deepEqual(write(s,M,'POST',path+'/export',{}).rows,p.rows);assert.doesNotThrow(()=>validateState(s));});
test('DEV9954 all 14 analytical reports reconcile to source in nonempty multi-branch fixture; snapshot/export policy retained',()=>{const s=seed();seedHistory(s);const tx=s.transactions.find(t=>t.branch==='JKT'&&t.tenant==='demo');tx.documents='COMPLETE_DEMO';for(const type of ['THRESHOLD','TKT','TKM'])write(s,C,'POST','compliance/cases',{synthetic:true,customer_id:tx.customer_id,transaction_id:tx.id,type,indicator:'DEMO review'});write(s,T,'POST','customers',{synthetic:true,label:'DEMO report registered',type:'Perorangan'});const ts=s.transactions.filter(t=>t.tenant==='demo'&&!['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow)),lines=ts.flatMap(t=>t.lines),legs=ts.flatMap(t=>t.legs),codes=new Set();for(const u of [A,C])for(const d of get(s,u,'reports/catalog')){if(codes.has(d.code))continue;codes.add(d.code);const p=preview(s,u,d.code);assert.ok(p.rows.length,d.code);const col=name=>{const i=p.columns.indexOf(name);assert.ok(i>=0,name);return p.rows.map(r=>r[i])};switch(d.code){case 'ALL':assert.equal(p.rows.length,lines.length);assert.equal(sum(col('Subtotal IDR'),x=>x),sum(ts,t=>t.total_idr));break;case 'CONSOLIDATED':case 'SUMMARY':assert.equal(col('Jumlah unik').reduce((a,b)=>a+b,0),ts.length);assert.equal(sum(col('Total IDR'),x=>x),sum(ts,t=>t.total_idr));assert.equal(sum(col('IDR aktual'),x=>x),sum(legs,l=>l.realized_idr));break;case 'PAYMENT':assert.equal(p.rows.length,legs.length);assert.equal(sum(col('Alokasi IDR'),x=>x),sum(legs,l=>l.allocated_idr));assert.equal(sum(col('Aktual IDR'),x=>x),sum(legs,l=>l.realized_idr));break;case 'DENOMINATION':assert.equal(sum(col('Subtotal IDR'),x=>x),sum(lines,l=>l.subtotal_idr));assert.equal(sum(col('Lembar'),x=>x),sum(lines,l=>l.pieces));break;case 'UKA_STOCK':assert.equal(p.rows.length,s.stock.filter(x=>x.tenant===u.tenant).length);assert.equal(sum(col('Tersedia'),x=>x),sum(s.stock.filter(x=>x.tenant===u.tenant),x=>BigInt(x.physical)-BigInt(x.reserved)));break;case 'RATES':assert.equal(p.rows.length,s.events.filter(x=>x.tenant===u.tenant&&x.kind==='RATE_CHANGED').length);break;case 'SIPESAT':assert.deepEqual(col('CIF').sort(),s.customers.filter(x=>x.tenant===u.tenant&&x.created_at).map(x=>x.cif).sort());break;case 'UNDERLYING':assert.deepEqual(col('Resi'),[tx.invoice_no]);break;case 'THRESHOLD':case 'TKT':case 'TKM':case 'GOAML':assert.deepEqual(col('Case').sort(),s.aml_cases.filter(x=>x.tenant===u.tenant&&(d.code==='GOAML'?['TKT','TKM'].includes(x.type):x.type===d.code)).map(x=>x.id).sort());break;case 'LKU':{const ys=ts.filter(t=>t.business_date>=p.filter.from&&t.business_date<=p.filter.to);assert.equal(col('Jumlah transaksi').reduce((a,b)=>a+b,0),ys.length);assert.equal(sum(col('BNS IDR'),x=>x),sum(ys.filter(t=>t.direction==='BNS'),t=>t.total_idr));assert.equal(sum(col('BNB IDR'),x=>x),sum(ys.filter(t=>t.direction==='BNB'),t=>t.total_idr));break;}}const snap=save(s,u,p);assert.ok(validStoredReport(snap));assert.deepEqual(snap.rows,p.rows);if(d.internal_export)assert.deepEqual(requireSnapshotExport(snap,write(s,u,'POST','reports/snapshots/'+snap.id+'/export',{})).rows,p.rows);else err(()=>write(s,u,'POST','reports/snapshots/'+snap.id+'/export',{}),'EXPORT_BLOCKED');}assert.equal(codes.size,14);});
test('DEV9954 JSONB metric reorder preserves old fingerprint, legacy snapshot supported without claiming hash, blocked export cannot be enabled by stored flag',()=>{const s=seed();const p=preview(s,M,'PAYMENT',{method:'CASH'}),snap=save(s,M,p);s.report_snapshots[0].metrics=Object.fromEntries(Object.entries(snap.metrics).reverse());assert.ok(validStoredReport(get(s,M,'reports/snapshots/'+snap.id)));for(const view of ['SUMMARY','EXTENDED']){const x=save(s,M,preview(s,M,'SUMMARY',{view}));assert.ok(validStoredReport(x));assert.equal(x.preview_hash,undefined);}const blocked=save(s,C,preview(s,C,'UNDERLYING'));s.report_snapshots.find(x=>x.id===blocked.id).internal_export=true;err(()=>write(s,C,'POST','reports/snapshots/'+blocked.id+'/export',{}),'REPORT_INTEGRITY');});
test('DEV9954 client export requires exact snapshot id, columns and cells for all download formats',()=>{const snapshot={id:'demo',internal_export:true,columns:['Total'],rows:[['9007199254740993']]};const result={id:snapshot.id,columns:snapshot.columns,rows:snapshot.rows};assert.equal(requireSnapshotExport(snapshot,result),result);for(const x of [{...result,id:'other'},{...result,rows:[['9007199254740992']]},{...result,rows:[[9007199254740992]]},{...result,columns:['Changed']},null])assert.throws(()=>requireSnapshotExport(snapshot,x),/Tidak ada file/);assert.throws(()=>requireSnapshotExport({...snapshot,internal_export:false},result));});
test('CP104A report history and detail reject tampered snapshot envelope metadata without mutation',()=>{
 const s=seed();seedHistory(s);const p=preview(s,M,'SUMMARY'),snap=save(s,M,p),path='reports/snapshots';
 const pristine=structuredClone(s.report_snapshots[0]),beforeEvents=s.events.length;
 assert.equal(get(s,M,path).length,1);
 assert.equal(get(s,M,path)[0].row_count,pristine.rows.length);
 for(const mutate of [
  x=>x.label='Laporan yang dipalsukan',
  x=>x.rows[0][4]='1',
  x=>x.at='not-a-timestamp',
  x=>x.official='APPROVED',
  x=>x.internal_export='true',
  x=>x.status='OFFICIAL'
 ]){
  s.report_snapshots[0]=structuredClone(pristine);mutate(s.report_snapshots[0]);
  err(()=>get(s,M,path),'REPORT_INTEGRITY');
  err(()=>get(s,M,path+'/'+snap.id),'REPORT_INTEGRITY');
  assert.equal(s.events.length,beforeEvents);
 }
 s.report_snapshots[0]=pristine;
 assert.doesNotThrow(()=>get(s,M,path));
 assert.doesNotThrow(()=>get(s,M,path+'/'+snap.id));
});
test('CP104A snapshot history and detail preserve actor, role, tenant and branch isolation',()=>{
 const s=seed(),snap=save(s,M,preview(s,M,'SUMMARY'));
 assert.equal(get(s,M,'reports/snapshots').length,1);
 err(()=>get(s,{...M,id:'manager-other'},'reports/snapshots/'+snap.id),'NOT_FOUND');
 err(()=>get(s,{...M,branch:'TGR'},'reports/snapshots/'+snap.id),'NOT_FOUND');
 err(()=>get(s,{...M,tenant:'demo-b'},'reports/snapshots/'+snap.id),'NOT_FOUND');
 assert.equal(get(s,{...M,id:'manager-other'},'reports/snapshots').length,0);
});
test('CP104B newly saved snapshots seal source time and all envelope identity metadata',()=>{
 const s=seed();seedHistory(s);const snap=save(s,M,preview(s,M,'SUMMARY'));
 assert.equal(snap.envelope_version,2);assert.match(snap.envelope_hash,/^[a-f0-9]{64}$/);assert.ok(validStoredReport(snap));
 for(const mutate of [
  x=>x.as_of='2020-01-01T00:00:00.000Z',
  x=>x.label='Rewritten report label',
  x=>x.actor='manager-forged',
  x=>x.tenant='demo-b',
  x=>x.scope='["Manager","TGR",null]',
  x=>x.at='2020-01-01T00:00:00.000Z',
  x=>x.note='Rewritten report note',
  x=>x.envelope_hash='0'.repeat(64)
 ]){const forged=structuredClone(snap);mutate(forged);assert.equal(validStoredReport(forged),false);}
 const policyOnly=structuredClone(snap);policyOnly.internal_export=!policyOnly.internal_export;
 assert.equal(validStoredReport(policyOnly),false,'new seal binds stored capability; current policy remains a separate gate');
});

test('CP104C stale analytical preview cannot be saved after source changes; saved snapshot remains immutable',()=>{const s=seed();seedHistory(s);const actor=[A,C].find(u=>get(s,u,'reports/catalog').some(d=>d.code==='SIPESAT'));assert.ok(actor,'SIPESAT authorized actor');err(()=>preview(s,M,'SIPESAT'),'SCOPE_DENIED');const p=preview(s,actor,'SIPESAT'),snap=save(s,actor,p);write(s,T,'POST','customers',{synthetic:true,label:'DEMO CP104C source drift',type:'Perorangan'});const fresh=preview(s,actor,'SIPESAT');assert.notEqual(fresh.preview_hash,p.preview_hash);const before=s.events.length;err(()=>save(s,actor,p),'STALE_REPORT_PREVIEW');assert.equal(s.events.length,before);assert.deepEqual(get(s,actor,'reports/snapshots/'+snap.id).rows,snap.rows);});
