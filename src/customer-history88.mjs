import {DomainError,inScope} from './domain.mjs';
import {validDate} from './calendar.mjs';
import {pageParams,paginate} from './pagination.mjs';
const need=(ok,message)=>{if(!ok)throw new DomainError('INVALID_CUSTOMER_HISTORY_FILTER',message,422)};
export const historyScope88=(s,u,c)=>{const ids=new Set([c.id,...s.customers.filter(y=>y.tenant===u.tenant&&y.canonical_id===c.id).map(y=>y.id)]);return s.transactions.filter(t=>inScope(u,t)&&(!['DRAFT','ARCHIVED'].includes(t.workflow)||u.role!=='Teller'||t.creator===u.id)&&ids.has(t.customer_id));};
export function historyOptions90(q={}){
 const {direction='',workflow='',from='',to='',receipt='',sort='newest'}=q;
 need(['','BNS','BNB'].includes(direction),'Jenis transaksi tidak valid.');
 need(['','DRAFT','SUBMITTED','FINANCIAL_REVIEW','REJECTED','CANCELLED','ARCHIVED'].includes(workflow),'Status transaksi tidak valid.');
 need((!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to),'Periode tanggal bisnis tidak valid.');
 need(typeof receipt==='string'&&receipt.length<=120,'Pencarian resi maksimum 120 karakter.');
 need(['newest','oldest','total_asc','total_desc'].includes(sort),'Urutan histori tidak valid.');
 const p=pageParams(q)||{page:1,limit:12};const search=receipt.trim().toLowerCase();
 return {direction,workflow,from,to,receipt:search,sort,p};
}
export const projectHistory90=t=>({id:t.id,invoice_no:t.invoice_no,direction:t.direction,workflow:t.workflow,business_date:t.business_date??null,created_at:t.created_at??null,branch:t.branch,location:t.location,total_idr:t.total_idr,source_funds:t.source_funds||'',purpose:t.purpose||''});
// PostgreSQL C collation and UTF-8 byte comparison give identical tie ordering.
const cmp=(a,b)=>Buffer.compare(Buffer.from(String(a??'')),Buffer.from(String(b??'')));
export function historyPage90(input,opts){
 const {direction,workflow,from,to,receipt:search,sort,p}=opts;
 const rows=input.filter(t=>(!direction||t.direction===direction)&&(!workflow||t.workflow===workflow)&&(!from||t.business_date>=from)&&(!to||t.business_date<=to)&&(!search||String(t.invoice_no||'').toLowerCase().includes(search)));
 const chronological=(a,b)=>cmp(b.business_date,a.business_date)||cmp(b.created_at,a.created_at)||cmp(a.id,b.id);
 rows.sort((a,b)=>{if(sort.startsWith('total_')){const x=BigInt(a.total_idr),y=BigInt(b.total_idr);if(x!==y)return (x<y?-1:1)*(sort==='total_asc'?1:-1);}return chronological(a,b)*(sort==='oldest'?-1:1)});
 const page=Math.min(p.page,Math.max(1,Math.ceil(rows.length/p.limit)));
 return {...paginate(rows,{page,limit:p.limit},projectHistory90),sort,summary:{count:rows.length,total_idr:String(rows.reduce((n,t)=>n+BigInt(t.total_idr),0n))}};
}

export function customerHistory88(s,u,c,q={}){return historyPage90(historyScope88(s,u,c),historyOptions90(q));}
