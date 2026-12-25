import {monitoringFilters} from './customer-monitor109.mjs';
import {reportReadValidators,readValidatedReportWorkspace} from './report-stock-read9928.mjs';
import {readFinanceWorkspace,financeReadValidators} from './finance-read9927.mjs';
import {validComplianceWorkspace,readComplianceWorkspace} from './compliance-read9926.mjs';
import {isReadDirectory,readScopedData} from './scoped-read9923.mjs';
import {validAuxDirectory} from './aux-directory9925.mjs';
const supported=new Set(['customers','journal','review','audit','kyc-review','rate-history','compliance','stock','cash','reports']);
export const isWorkspaceDirectory=page=>supported.has(page);
const count=n=>Number.isSafeInteger(n)&&n>=0;
export function validWorkspaceDirectory(page,data){
 if(page==='reports')return !!data&&Object.entries(reportReadValidators).every(([k,validate])=>validate(data[k]));
 if(page==='compliance')return validComplianceWorkspace(data);
 if(page==='stock'||page==='cash')return financeReadValidators[page==='stock'?'stock':'cash/accounts'](data);
 if(['audit','kyc-review','rate-history'].includes(page))return validAuxDirectory(page,data);
 if(!supported.has(page)||!isReadDirectory(data)||!Number.isSafeInteger(data.limit)||data.limit<1||data.limit>100||data.pages!==Math.ceil(data.total/data.limit)||data.page>Math.max(1,data.pages)||data.items.length!==Math.min(data.limit,Math.max(0,data.total-(data.page-1)*data.limit))||typeof data.sort!=='string'||!data.sort||!data.items.every(x=>x&&typeof x.id==='string'&&x.id)||new Set(data.items.map(x=>x.id)).size!==data.items.length)return false;
 const s=data.summary;if(!s)return false;
 return page==='customers'?s.total===data.total&&[s.verified,s.pending,s.not_evaluated].every(count)&&s.verified+s.pending+s.not_evaluated===data.total&& (s.monitoring===undefined?data.items.every(x=>x.monitoring===undefined):!!s.monitoring&&['active','screening_pending','high_risk','document_review_needed'].every(k=>count(s.monitoring[k])&&s.monitoring[k]<=data.total)&&data.items.every(x=>x.monitoring&&Object.entries(monitoringFilters).every(([k,values])=>values.includes(x.monitoring[k]))&&typeof x.monitoring.document_review_needed==='boolean')):s.count===data.total&&[s.review,s.unpaid].every(x=>count(x)&&x<=data.total)&&typeof s.total_idr==='string'&&/^\d+$/.test(s.total_idr);
}
// The three paged worklists clamp the requested page after the scoped result shrinks.
// Match the returned page, size and ordering to the request without reading private filters.
export function matchesDirectoryRequest(page,path,data){
 if(!['customers','journal','review'].includes(page))return true;
 const query=new URLSearchParams(typeof path==='string'?path.split('?')[1]||'':'');
 const requestedPage=query.get('page'),requestedLimit=query.get('limit');
 const expectedSort=query.get('sort')||(page==='customers'?'default':'newest');
 if(data.sort!==expectedSort)return false;
 if(requestedPage!==null&&(!/^[1-9]\d{0,5}$/.test(requestedPage)||data.page!==Math.min(Number(requestedPage),Math.max(1,data.pages))))return false;
 if(requestedLimit!==null&&(!/^[1-9]\d{0,2}$/.test(requestedLimit)||data.limit!==Number(requestedLimit)))return false;
 return true;
}
// For imperative workspace loads; never retain a mutation callback as retry.
export function createDirectoryReader(){
 let current=null;
 const cancel=()=>{current?.abort();current=null};
 async function read(api,page,path,{tab}={}){
  cancel();const c=new AbortController();current=c;
  try{return page==='reports'?await readValidatedReportWorkspace(api,c.signal):['stock','cash'].includes(page)?await readFinanceWorkspace(api,page,tab,c.signal):page==='compliance'?await readComplianceWorkspace(api,tab,c.signal):await readScopedData(api,path,c.signal,d=>validWorkspaceDirectory(page,d)&&matchesDirectoryRequest(page,path,d))}
  finally{c.abort();if(current===c)current=null}
 }
 return {read,cancel};
}
export function directoryEmpty(page,filters={},archived=false){
 const filtered=Object.entries(filters).some(([k,v])=>!['page','limit','sort','summary'].includes(k)&&v!=null&&String(v).trim()!==''&&!(k==='archived'&&['false','only','true'].includes(v)));
 if(filtered)return {title:'Tidak ada hasil pencarian',sub:'Ubah atau reset filter untuk menampilkan daftar lainnya.'};
 return {title:page==='customers'?(filters.archived==='only'?'Belum ada CIF diarsipkan':filters.archived==='true'?'Belum ada nasabah':'Belum ada nasabah aktif'):page==='review'?'Tidak ada transaksi menunggu review':archived?'Belum ada transaksi diarsipkan':'Belum ada transaksi',sub:'Tidak ada data yang tersedia dalam cakupan akun Anda.'};
}
