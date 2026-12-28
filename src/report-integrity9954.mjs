import {createHash} from 'node:crypto';
// Validate stored report content using the existing v4 fingerprint contract.
// JSONB can reorder object keys. Restore the original metric insertion order before hashing.
import {fingerprintReport15,transactionReport} from './report15.mjs';
import {validDate} from './calendar.mjs';
import {reportBucket78} from './report-bucket78.mjs';
import {canonicalJson} from './canonical-json9970.mjs';
const amount=v=>typeof v==='string'&&/^(0|[1-9]\d*)$/.test(v);
const count=v=>Number.isSafeInteger(v)&&v>=0;
const text=v=>typeof v==='string'&&v.trim().length>0;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const envelopePayload=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!['envelope_hash','envelope_version',...(x.envelope_version===1?['internal_export']:[])].includes(k)));
const envelopeHash=x=>createHash('sha256').update(canonicalJson(envelopePayload(x))).digest('hex');
export function sealReportSnapshot(x){const sealed={...x,envelope_version:2};return {...sealed,envelope_hash:envelopeHash(sealed)};}
const validEnvelopeSeal=x=>x.envelope_version===undefined&&x.envelope_hash===undefined?true:[1,2].includes(x.envelope_version)&&/^[a-f0-9]{64}$/.test(x.envelope_hash||'')&&envelopeHash(x)===x.envelope_hash;

export function validStoredReport(x){
 if(!obj(x)||!text(x.id)||!text(x.code)||!text(x.label)||x.status!=='INTERNAL_SNAPSHOT'||x.official!=='BLOCKED_POLICY'||typeof x.internal_export!=='boolean'||!obj(x.filter)||!text(x.note)||!Array.isArray(x.columns)||!x.columns.length||!x.columns.every(text)||new Set(x.columns).size!==x.columns.length||!Array.isArray(x.rows)||x.rows.length>10000||!x.rows.every(r=>Array.isArray(r)&&r.length===x.columns.length&&r.every(v=>typeof v==='string'||Number.isSafeInteger(v)))||![2,3,4].includes(x.definition_version))return false;
 if(x.definition_version!==4)return x.filter.view!=='ANALYTIC'&&x.preview_hash===undefined&&validEnvelopeSeal(x);
 const tx=transactionReport(x.code),m=x.metrics;if(x.filter.view!=='ANALYTIC'||!obj(m)||!(/^[a-f0-9]{64}$/.test(x.preview_hash||'')))return false;
 const keys=tx?['transactions','submitted_idr','realized_idr','paid','handed_over']:['rows'];
 if(x.code==='DENOMINATION'&&(x.filter.currency||x.filter.face||x.filter.grade))keys.push('selected_subtotal_idr');
 if(x.code==='PAYMENT'&&x.filter.method)keys.push('selected_allocated_idr','selected_realized_idr');
 if(Object.keys(m).length!==keys.length||!keys.every(k=>Object.hasOwn(m,k)&&(k.endsWith('_idr')?amount(m[k]):count(m[k]))))return false;
 if(tx?(x.unique_transactions!==m.transactions||m.paid>m.transactions||m.handed_over>m.transactions||BigInt(m.realized_idr)>BigInt(m.submitted_idr)||(x.code==='PAYMENT'&&x.filter.method&&(BigInt(m.selected_allocated_idr)>BigInt(m.submitted_idr)||BigInt(m.selected_realized_idr)>BigInt(m.selected_allocated_idr)||BigInt(m.selected_realized_idr)>BigInt(m.realized_idr)))||(x.code==='DENOMINATION'&&(x.filter.currency||x.filter.face||x.filter.grade)&&BigInt(m.selected_subtotal_idr)>BigInt(m.submitted_idr))):x.unique_transactions!==null||m.rows!==x.rows.length)return false;
 const contentValid=fingerprintReport15(x,Object.fromEntries(keys.map(k=>[k,m[k]]))).preview_hash===x.preview_hash;return contentValid&&validEnvelopeSeal(x);
}
export function validateReportSnapshots(s){for(const x of s.report_snapshots||[])if(!validStoredReport(x))throw Error('Integritas snapshot laporan tidak valid: '+x.id);return s;}
// The database adapter must reject contradictory groups before generating a fingerprint.
export function validatedAggregateGroups(rows,u,preview){
 const f=preview.filter,seen=new Set(),bad=()=>{throw Error('Invalid report aggregate response')};
 if(!Array.isArray(rows))bad();
 for(const r of rows){
  if(!obj(r)||!text(r.group_key)||seen.has(r.group_key))bad();seen.add(r.group_key);
  if(preview.code==='CONSOLIDATED'){if((u.branch&&r.group_key!==u.branch)||(f.branch&&r.group_key!==f.branch))bad();}
  else {const day=f.bucket==='MONTH'?r.group_key+'-01':r.group_key;if(!validDate(day)||reportBucket78(day,f.bucket)!==r.group_key||(f.from&&r.group_key<reportBucket78(f.from,f.bucket))||(f.to&&r.group_key>reportBucket78(f.to,f.bucket)))bad();}
  if(!['count','paid','handed_over','bns_idr','bnb_idr','total_idr','actual_idr'].every(k=>amount(r[k])))bad();
  const n=Number(r.count),paid=Number(r.paid),handed=Number(r.handed_over);
  if(preview.code==='SUMMARY'){if(!['bns_count','bnb_count'].every(k=>amount(r[k])&&count(Number(r[k])))||BigInt(r.bns_count)+BigInt(r.bnb_count)!==BigInt(r.count)||(f.direction==='BNS'&&r.bnb_count!=='0')||(f.direction==='BNB'&&r.bns_count!=='0')||(r.bns_count==='0'&&r.bns_idr!=='0')||(r.bnb_count==='0'&&r.bnb_idr!=='0'))bad();}
  if(!count(n)||n===0||!count(paid)||!count(handed)||paid>n||handed>n||BigInt(r.bns_idr)+BigInt(r.bnb_idr)!==BigInt(r.total_idr)||BigInt(r.actual_idr)>BigInt(r.total_idr)||(f.direction==='BNS'&&r.bnb_idr!=='0')||(f.direction==='BNB'&&r.bns_idr!=='0'))bad();
 }
 return [...rows].sort((a,b)=>a.group_key.localeCompare(b.group_key));
}
