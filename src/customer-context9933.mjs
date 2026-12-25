import {isReadDirectory} from './scoped-read9923.mjs';
const count=x=>Number.isSafeInteger(x)&&x>=0;
const text=x=>typeof x==='string'&&x.length>0;
const amount=x=>typeof x==='string'&&/^\d+$/.test(x);
const optional=x=>x==null||typeof x==='string';
export function customerHistoryPath(id,{filters={},page=1,limit=12,sort='newest'}={}){
 const q=new URLSearchParams();for(const key of ['direction','workflow','from','to','receipt'])if(filters[key]!=null)q.set(key,String(filters[key]));
 q.set('page',String(page));q.set('limit',String(limit));q.set('sort',sort);return 'customers/'+encodeURIComponent(id)+'/history?'+q;
}
export function validCustomerHistory(d){
 return isReadDirectory(d)&&Number.isSafeInteger(d.limit)&&d.limit>=1&&d.limit<=100&&d.pages===Math.ceil(d.total/d.limit)&&d.page<=Math.max(1,d.pages)&&d.items.length===Math.min(d.limit,Math.max(0,d.total-(d.page-1)*d.limit))&&['newest','oldest','total_asc','total_desc'].includes(d.sort)&&d.summary?.count===d.total&&amount(d.summary.total_idr)&&d.items.every(x=>x&&text(x.id)&&['BNS','BNB'].includes(x.direction)&&text(x.workflow)&&text(x.branch)&&text(x.location)&&amount(x.total_idr)&&[x.invoice_no,x.business_date,x.created_at,x.source_funds,x.purpose].every(optional))&&new Set(d.items.map(x=>x.id)).size===d.items.length;
}
export function validReviewCustomer(d){
 return !!d&&[d.id,d.cif,d.label,d.type,d.branch,d.status].every(text)&&count(d.version)&&typeof d.pending==='boolean'&&typeof d.archived==='boolean'&&!!d.profile&&Object.values(d.profile).every(optional)&&[undefined,'•••• DEMO'].includes(d.profile.identity_display)&&!!d.documents&&['total','verified','pending','rejected'].every(k=>count(d.documents[k]))&&d.documents.total===d.documents.verified+d.documents.pending+d.documents.rejected;
}
