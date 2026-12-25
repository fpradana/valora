// Pending submitted transactions only; existing unpaged callers keep their array contract.
import {validDate} from './calendar.mjs';
import {DomainError} from './domain.mjs';
import {pageParams,paginate} from './pagination.mjs';
import {journalPage} from './journal-page.mjs';
const need=(condition,message)=>{if(!condition)throw new DomainError('INVALID_REVIEW_FILTER',message,422)};
export function validateReviewQuery(q={}){
 const direction=q.direction??'',payment=q.payment??'',from=q.from??'',to=q.to??'',search=q.q??'';
 need(['','BNS','BNB'].includes(direction),'Jenis transaksi tidak valid.');
 need(['','UNPAID','PARTIAL','VERIFIED'].includes(payment),'Status pembayaran tidak valid.');
 need((from===''||validDate(from))&&(to===''||validDate(to))&&(!from||!to||from<=to),'Periode review tidak valid.');
 need(typeof search==='string'&&search.length<=200,'Pencarian review maksimum 200 karakter.');
 return {direction,payment,from,to,search:search.trim().toLowerCase(),page:pageParams(q)};
}
export function reviewMatches(t,f){return (!f.direction||t.direction===f.direction)&&(!f.payment||t.payment===f.payment)&&(!f.from||t.business_date>=f.from)&&(!f.to||t.business_date<=f.to)&&(!f.search||[t.invoice_no,t.customer_label,t.id].some(x=>String(x||'').toLowerCase().includes(f.search)));}
export function reviewDirectory(rows,q,project){const f=validateReviewQuery(q);const list=rows.filter(t=>reviewMatches(t,f));if(q.summary==='1'||q.sort||q.summary!==undefined)return journalPage(list,q,project);return paginate(list,q,project);}
