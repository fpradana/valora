import {canonicalJson} from './canonical-json9970.mjs';
import {validReportDetail} from './report-stock-read9928.mjs';
import {liveReportGroups,reportGroupQuery,validGroupDetail} from './recap-navigation118.mjs';
import {sameHistoryEntry} from './workspace-history9920.mjs';

const scope=user=>JSON.stringify([user?.tenant,user?.id,user?.role,user?.branch,user?.location]);
const key=entry=>entry?.browserKey?`browser:${entry.browserKey}`:entry?.entryId?`entry:${entry.entryId}`:null;
const changed='Data laporan berubah. Parameter dipulihkan; buat preview ulang sebelum membuka rincian.';
const denied='Laporan atau rincian tidak tersedia dalam hak akses aktif.';

// Only scoped criteria and a fingerprint are retained in the mounted workspace.
// Live report rows and transaction details are always read again on return.
export function reportReturnContext(preview,detail,id,role){
 if(!liveReportGroups(preview,role)||!validReportDetail(preview)||!validGroupDetail(detail,preview,detail?.group,detail?.page,detail?.limit)||!detail.items.some(t=>t.id===id))throw Error('Asal laporan tidak valid. Buat preview ulang.');
 return {code:preview.code,filter:{...preview.filter},hash:preview.preview_hash,group:detail.group,page:detail.page,limit:detail.limit,id};
}

export function createReportReturnHistory(){
 const reports=new Map(),details=new Map();
 const remember=(map,entry,origin)=>{const k=key(entry);if(!k)return;map.delete(k);map.set(k,{entry:{...entry},origin});if(map.size>24)map.delete(map.keys().next().value)};
 const lookup=(map,entry,user)=>{const value=map.get(key(entry));return value&&sameHistoryEntry(value.entry,entry)&&value.origin.scope===scope(user)?value.origin:null};
 return {
  capture(entry,context,user){const origin={source:{...entry},context,scope:scope(user)};remember(reports,entry,origin);return origin},
  bindDetail(entry,origin){if(origin)remember(details,entry,origin)},
  report(entry,user){return lookup(reports,entry,user)},
  detail(entry,user,id){const origin=lookup(details,entry,user);return origin?.context.id===id?origin:null},
  clear(){reports.clear();details.clear()},
 };
}

export async function restoreReportReturn(api,context,role,checkRead=()=>{}){
 if(!['Manager','Admin'].includes(role))return {notice:denied};
 try{
  const preview=await api('reports/preview/'+context.code+'?'+new URLSearchParams(context.filter));checkRead();
  if(!validReportDetail(preview,{code:context.code})||preview.id||canonicalJson(preview.filter)!==canonicalJson(context.filter))throw Error('Respons preview laporan tidak sesuai.');
  if(preview.preview_hash!==context.hash||!liveReportGroups(preview,role))return {filter:context.filter,notice:changed};
  const detail=await api(reportGroupQuery(preview,context.group,context.page,context.limit));checkRead();
  if(!validGroupDetail(detail,preview,context.group,context.page,context.limit))throw Error('Rincian laporan tidak sesuai.');
  return {filter:context.filter,preview,detail};
 }catch(e){
  checkRead();
  if(e.status===401||e.name==='AbortError')throw e;
  if(e.status===403||e.code==='SCOPE_DENIED')return {notice:denied};
  if(e.status===409||e.code==='STALE_REPORT_PREVIEW')return {filter:context.filter,notice:changed};
  return {filter:context.filter,notice:'Pemulihan laporan gagal. Buat preview ulang.'};
 }
}
