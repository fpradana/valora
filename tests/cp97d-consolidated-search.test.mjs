import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {seed,run,profiles,inScope} from '../src/domain.mjs';
import {seedHistory} from '../src/rich-seed.mjs';
import {readReport71} from '../src/sql-report71.mjs';
import {reportFilterErrors} from '../src/report-preflight997.mjs';
import {requireSnapshotExport} from '../src/report-view9946.mjs';
import {validStoredReport} from '../src/report-integrity9954.mjs';
import {appliedReportParameters} from '../src/analytics-polish9978.mjs';
import {makeReportPdf} from '../src/report-pdf.mjs';
import {makeXlsx} from '../src/xlsx-export.mjs';
import {csvCell72} from '../src/csv-safety72.mjs';
import {reportGroupQuery,validGroupDetail} from '../src/recap-navigation118.mjs';

const [T,,M,O,C,A,B]=profiles;
const path='reports/preview/CONSOLIDATED';
const active=t=>!['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow);
const read=(s,q={},u=M)=>run(s,u,'GET',path,{},{view:'ANALYTIC',...q});
const write=(s,path,body)=>run(s,M,'POST',path,body,{},randomUUID());
function fixture(){
 const s=seed();seedHistory(s);
 const t=s.transactions.find(t=>inScope(M,t)&&active(t)&&t.lines.length&&s.customers.some(c=>c.id===t.customer_id&&c.tenant===t.tenant));
 assert.ok(t);
 for(const tx of s.transactions)tx.customer_label='Other Demo';
 t.customer_label='Straße CP97D';
 return {s,t};
}
function drill(s,p,u=M){return run(s,u,'GET','reports/drilldown/CONSOLIDATED',{},{...p.filter,group:p.rows[0][0],preview_hash:p.preview_hash});}
for(const layout of ['', 'LINES'])test(`CP97D ${layout||'aggregate'} historical name and receipt search`,()=>{
 const {s,t}=fixture();const p=read(s,{layout,search:'  straße cp97d '});
 assert.equal(p.filter.search,'STRASSE CP97D');assert.equal(p.metrics.transactions,1);assert.equal(p.metrics.submitted_idr,String(t.total_idr));
 assert.equal(p.rows.length,layout?t.lines.length:1);
 assert.deepEqual(read(s,{layout,search:t.invoice_no.toLowerCase()}).rows,p.rows);
 const customer=s.customers.find(c=>c.id===t.customer_id&&c.tenant===t.tenant);customer.label='Current Name';
 assert.equal(read(s,{layout,search:'STRASSE CP97D'}).preview_hash,p.preview_hash);
 assert.equal(read(s,{layout,search:'Current Name'}).rows.length,0);
 assert.equal(read(s,{layout,search:'STRASSE CP97D',direction:t.direction==='BNS'?'BNB':'BNS'}).metrics.transactions,0);
 assert.deepEqual(read(s,{layout,search:'STRASSE CP97D',from:t.business_date,to:t.business_date,currency:t.lines[0].currency,branch:t.branch,location:t.location}).rows,p.rows);
 assert.equal(read(s,{layout,search:'absent'}).metrics.transactions,0);
});
test('CP97D validation and role restrictions',()=>{
 const {s}=fixture();
 for(const search of ['   ','x'.repeat(81),'ß'.repeat(80),'a\n','a\u007f',7,{}]){
  assert.throws(()=>read(s,{search}),e=>e.code==='INVALID_REPORT_FILTER');
  if(typeof search==='string')assert.ok(reportFilterErrors('CONSOLIDATED',{view:'ANALYTIC',search}).search);
 }
 for(const view of ['SUMMARY','EXTENDED'])assert.throws(()=>read(s,{view,search:'CP97D'}),e=>e.code==='INVALID_REPORT_FILTER');
 assert.throws(()=>run(s,M,'GET','reports/preview/SUMMARY',{},{view:'ANALYTIC',search:'CP97D'}),e=>e.code==='INVALID_REPORT_FILTER');
 assert.throws(()=>read(s,{search:'CP97D',layout:'LINES'},T),e=>e.code==='SCOPE_DENIED');
 assert.throws(()=>drill(s,read(s,{search:'CP97D'}),O),e=>e.code==='SCOPE_DENIED');
 assert.throws(()=>read(s,{search:'CP97D',branch:'OTHER'}),e=>e.code==='SCOPE_DENIED');
});
test('CP97D scoped search and group details exclude foreign and inactive records',()=>{
 const {s,t}=fixture();
 s.transactions.push({...t,id:'foreign',tenant:B.tenant,invoice_no:'FOREIGN'},{...t,id:'branch',branch:'OTHER',invoice_no:'OTHER'},{...t,id:'draft',workflow:'DRAFT',invoice_no:'DRAFT'});
 const p=read(s,{search:'CP97D'});assert.equal(p.metrics.transactions,1);
 const d=drill(s,p);const query=new URLSearchParams(reportGroupQuery(p,p.rows[0][0]).split('?')[1]);
 assert.equal(query.get('search'),'CP97D');assert.equal(query.get('preview_hash'),p.preview_hash);assert.ok(validGroupDetail(d,p,p.rows[0][0]));assert.equal(d.total,1);assert.equal(d.items[0].id,t.id);assert.equal(d.summary.submitted_idr,p.rows[0][4]);assert.equal(d.summary.realized_idr,p.rows[0][7]);
 t.customer_label='Changed';assert.throws(()=>drill(s,p),e=>e.code==='STALE_REPORT_PREVIEW');
});
test('CP97D SQL scoped projection matches domain with native aggregation enabled',async()=>{
 const {s}=fixture();
 const client={async query(sql,args){
  assert.equal(args[1],M.tenant);assert.doesNotMatch(sql,/GROUP BY 1/);
  const keys=[...sql.match(/WHERE k IN \(([^)]+)\)/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  if(args[0]==='transactions')assert.ok(keys.includes('customer_label'));
  return {rows:s[args[0]].filter(x=>x.tenant===M.tenant&&x.branch===M.branch&&(args[0]!=='transactions'||active(x))).map(x=>({payload:Object.fromEntries(Object.entries(x).filter(([k])=>keys.includes(k)))}))};
 }};
 for(const layout of ['', 'LINES']){
  const q={view:'ANALYTIC',search:'straße',layout};const p=read(s,q);
  const actual=await readReport71(client,M,path,q,{aggregate:true});assert.deepEqual(actual.rows,p.rows);assert.deepEqual(actual.metrics,p.metrics);assert.equal(actual.preview_hash,p.preview_hash);
  if(!layout){const d=await readReport71(client,M,'reports/drilldown/CONSOLIDATED',{...p.filter,group:p.rows[0][0],preview_hash:p.preview_hash},{aggregate:true});assert.deepEqual(d,drill(s,p));}
 }
});
test('CP97D immutable export, fingerprint and applied search',()=>{
 for(const layout of ['', 'LINES']){
  const {s,t}=fixture();const p=read(s,{search:'CP97D',layout});
  const snap=write(s,'reports/snapshots',{code:p.code,filter:p.filter,preview_hash:p.preview_hash});assert.ok(validStoredReport(snap));assert.equal(snap.preview_hash,p.preview_hash);
  const exportRows=()=>requireSnapshotExport(snap,write(s,'reports/snapshots/'+snap.id+'/export',{}));
  const encode=x=>{const rows=[x.columns,...x.rows];return [rows.map(r=>r.map(csvCell72).join(',')).join('\r\n'),makeXlsx(rows,'Transaksi Konsolidasi'),makeReportPdf(x,snap)];};
  const initial=exportRows(),before=encode(initial);
  assert.match(new TextDecoder().decode(before[1]),/sheet name="Transaksi Konsolidasi"/);
  t.customer_label='Changed';
  assert.deepEqual(exportRows().rows,p.rows);assert.deepEqual(encode(exportRows()),before);
  assert.throws(()=>write(s,'reports/snapshots',{code:p.code,filter:p.filter,preview_hash:p.preview_hash}),e=>e.code==='STALE_REPORT_PREVIEW');
  assert.equal(appliedReportParameters(snap.filter).find(x=>x.key==='search').value,'CP97D');assert.match(before[2],/Nama\/resi: CP97D/);
  assert.equal(validStoredReport({...snap,filter:{...snap.filter,search:'CHANGED'}}),false);
 }
});

test('CP97E consolidated LINES include historical customer snapshot column without changing aggregate columns',()=>{
 const {s,t}=fixture();
 const detail=read(s,{layout:'LINES',search:'straße'});
 assert.equal(detail.columns.at(-1),'Nasabah (snapshot)');
 assert.equal(detail.columns.length,detail.rows[0].length);
 assert.equal(detail.rows.length,t.lines.length);
 assert.ok(detail.rows.every(row=>row.at(-1)==='Straße CP97D'));
 const aggregate=read(s,{search:'straße'});
 assert.ok(!aggregate.columns.includes('Nasabah (snapshot)'));
 const original=read(s,{layout:'LINES',search:'straße'});
 t.customer_label='Modified after preview';
 assert.notEqual(read(s,{layout:'LINES',search:t.invoice_no}).preview_hash,original.preview_hash);
 assert.equal(original.rows[0].at(-1),'Straße CP97D');
 const zipped=new TextDecoder().decode(makeXlsx([detail.columns,...detail.rows],'Transaksi Konsolidasi'));
 assert.match(zipped,/Nasabah \(snapshot\)/);
 assert.match(zipped,/Straße CP97D/);
});

test('CP97F searched drilldown validates historical name or receipt and limits projection',()=>{
 const {s,t}=fixture();const p=read(s,{search:'straße'}),g=p.rows[0][0],d=drill(s,p);
 assert.equal(d.items[0].customer_label,'Straße CP97D');assert.ok(validGroupDetail(d,p,g));
 for(const label of ['Unrelated',null,123]){const bad=structuredClone(d);bad.items[0].customer_label=label;assert.equal(validGroupDetail(bad,p,g),false);}
 const missing=structuredClone(d);delete missing.items[0].customer_label;assert.equal(validGroupDetail(missing,p,g),false);
 const receipt=read(s,{search:t.invoice_no}),rd=drill(s,receipt);rd.items[0].customer_label=null;assert.ok(validGroupDetail(rd,receipt,receipt.rows[0][0]));
 const unfiltered=read(s,{});assert.ok(drill(s,unfiltered).items.every(x=>!Object.hasOwn(x,'customer_label')));
});
