import {validDate} from './calendar.mjs';
import {reportBucket78} from './report-bucket78.mjs';
const count=n=>Number.isSafeInteger(n)&&n>=0;
const amount=v=>typeof v==='string'&&/^(0|[1-9]\d*)$/.test(v);
const text=v=>typeof v==='string'&&v.length>0;
export function liveReportGroups(preview,role){
 return !!preview&&!preview.id&&preview.definition_version===4&&preview.filter?.layout!=='LINES'&&['Manager','Admin'].includes(role)&&['CONSOLIDATED','SUMMARY','DENOMINATION','PAYMENT'].includes(preview.code)&&Array.isArray(preview.rows)&&preview.rows.length>0&&/^[a-f0-9]{64}$/.test(preview.preview_hash||'');
}
export const reportGroupKey=(preview,row)=>preview.code==='PAYMENT'?[row[5],row[6]].join(' / '):row[0];
export function reportGroupQuery(preview,group,page=1,limit=25){
 if(!liveReportGroups(preview,'Manager')||!preview.rows.some(r=>reportGroupKey(preview,r)===group)||!count(page)||page<1||!count(limit)||limit<1||limit>100)throw Error('Kelompok laporan tidak tersedia. Buat preview ulang.');
 return 'reports/drilldown/'+preview.code+'?'+new URLSearchParams({...preview.filter,preview_hash:preview.preview_hash,group,page:String(page),limit:String(limit)});
}
// Validate transport and selected group before rendering a live result. Backend remains authoritative for scope.
export function validGroupDetail(d,preview,group,page=1,limit=25){
 if(!d||d.code!==preview.code||d.group!==group||d.preview_hash!==preview.preview_hash||d.live!==true||!count(d.total)||d.total<1||d.limit!==limit||d.pages!==Math.ceil(d.total/limit)||d.page!==Math.min(page,d.pages)||!Array.isArray(d.items)||d.items.length!==Math.min(limit,d.total-(d.page-1)*limit)||new Set(d.items.map(x=>x?.id)).size!==d.items.length)return false;
 const s=d.summary,f=preview.filter;
 if(!s||s.transactions!==d.total||!amount(s.submitted_idr)||!amount(s.realized_idr)||BigInt(s.realized_idr)>BigInt(s.submitted_idr))return false;
 const selected=preview.rows.find(r=>reportGroupKey(preview,r)===group);
 if(!selected)return false;
 if(['SUMMARY','CONSOLIDATED'].includes(preview.code)&&(s.transactions!==selected[1]||s.submitted_idr!==selected[4]||s.realized_idr!==selected[7]))return false;
 if(preview.code==='SUMMARY'&&(!count(s.bns)||!count(s.bnb)||s.bns+s.bnb!==s.transactions||s.bns!==selected.at(-2)||s.bnb!==selected.at(-1)))return false;
 return d.items.every(t=>t&&[t.id,t.branch,t.location,t.creator,t.workflow,t.payment,t.physical].every(text)&&['BNS','BNB'].includes(t.direction)&&validDate(t.business_date)&&amount(t.total_idr)&&amount(t.realized_idr)&&BigInt(t.realized_idr)<=BigInt(t.total_idr)&&(!f.branch||t.branch===f.branch)&&(!f.location||t.location===f.location)&&(!f.direction||t.direction===f.direction)&&(!f.from||t.business_date>=f.from)&&(!f.to||t.business_date<=f.to)&&(preview.code!=='SUMMARY'||reportBucket78(t.business_date,f.bucket)===group)&&(preview.code!=='CONSOLIDATED'||t.branch===group)&&(!f.workflow||t.workflow===f.workflow)&&(!f.payment||t.payment===f.payment)&&(!f.physical||(f.physical==='PENDING'?t.physical!=='HANDED_OVER':t.physical===f.physical))&&(!f.receipt||String(t.invoice_no||'').toUpperCase().includes(f.receipt))&&(!f.search||(preview.code==='CONSOLIDATED'&&Object.hasOwn(t,'customer_label')&&(t.customer_label===null||typeof t.customer_label==='string')&&[t.invoice_no,t.customer_label].some(v=>String(v??'').toUpperCase().includes(f.search)))));
}
