import {readScopedData,isReadDirectory} from './scoped-read9923.mjs';
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const timestamp=x=>text(x)&&Number.isFinite(Date.parse(x));
const list=(x,check,key)=>Array.isArray(x)&&x.every(check)&&new Set(x.map(key)).size===x.length;
const policy=x=>x.official==='BLOCKED_POLICY'&&typeof x.internal_export==='boolean';
const report=x=>object(x)&&text(x.code)&&text(x.label)&&policy(x);
const snapshot=x=>report(x)&&text(x.id)&&timestamp(x.at)&&x.status==='INTERNAL_SNAPSHOT'&&object(x.filter)&&count(x.row_count);
const branch=x=>object(x)&&text(x.branch)&&text(x.name);
const location=x=>branch(x)&&text(x.location);
export const reportReadValidators={catalog:d=>list(d,x=>report(x)&&text(x.type),x=>x.code),snapshots:d=>list(d,snapshot,x=>x.id),branches:d=>list(d,branch,x=>x.branch),locations:d=>list(d,location,x=>JSON.stringify([x.branch,x.location]))};
export async function readValidatedReportWorkspace(api,signal){
 const keys=Object.keys(reportReadValidators);
 const result=Object.fromEntries(await Promise.all(keys.map(async key=>[key,await readScopedData(api,'reports/'+key,signal,reportReadValidators[key])])));
 signal.throwIfAborted();return result;
}
export function validReportDetail(d,{code,id}={}){
 return report(d)&&(!code||d.code===code)&&(!id||d.id===id&&timestamp(d.at)&&d.status==='INTERNAL_SNAPSHOT')&&object(d.filter)&&Number.isSafeInteger(d.definition_version)&&d.definition_version>=2&&timestamp(d.as_of)&&Array.isArray(d.columns)&&d.columns.length>0&&d.columns.every(text)&&new Set(d.columns).size===d.columns.length&&Array.isArray(d.rows)&&d.rows.length<=10000&&d.rows.every(r=>Array.isArray(r)&&r.length===d.columns.length&&r.every(v=>typeof v==='string'||Number.isSafeInteger(v)))&&text(d.note);
}
export const validOpeningOptions=d=>list(d,x=>location(x)&&list(x.rates,r=>object(r)&&text(r.id)&&text(r.currency)&&text(r.grade)&&/^\d+$/.test(String(r.face)),r=>r.id),x=>JSON.stringify([x.branch,x.location]));
export function validCountHistory(d){return isReadDirectory(d)&&Number.isSafeInteger(d.limit)&&d.limit>=1&&d.limit<=100&&d.pages===Math.ceil(d.total/d.limit)&&d.items.length===Math.min(d.limit,Math.max(0,d.total-(d.page-1)*d.limit))&&list(d.items,x=>object(x)&&[x.id,x.branch,x.location,x.actor].every(text)&&timestamp(x.at)&&['MATCHED','VARIANCE'].includes(x.status)&&count(x.position_count)&&count(x.variance_count)&&x.variance_count<=x.position_count&&['ACKNOWLEDGED','RECOUNT_REQUIRED','PENDING','NOT_REQUIRED'].includes(x.review_status),x=>x.id)}
// GET only. Latest request owns publication; cancellation prevents obsolete results even when fetch ignores AbortSignal.
export function createCountHistoryReader(){let active=null;const cancel=()=>{active?.abort();active=null};return {cancel,async read(api,path,selected,publish){cancel();const c=new AbortController();active=c;const emit=(v)=>{if(active===c&&!c.signal.aborted)publish(v)};emit({status:'loading'});try{const data=await readScopedData(api,path,c.signal,d=>validCountHistory(d)&&d.items.every(x=>x.branch===selected.branch&&x.location===selected.location));emit({status:'success',data});return true}catch(e){if(c.signal.aborted)return false;emit({status:'error',error:e.message});if(e.status===401)throw e;return false}finally{if(active===c)active=null;c.abort()}}}}
