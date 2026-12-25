import {listQuery,readListQuery} from './workspace-query9916.mjs';
// Portable journal state only. Never copy private free-text criteria into detail URLs.
export function journalDetailQuery(filters={},view={},archived=false){
 const p=new URLSearchParams(listQuery('journal',{...filters,...view},archived));
 if(archived)p.set('list','archives');
 const q=p.toString();return q?'?'+q:'';
}
export function journalDetailState(search=''){
 const p=new URLSearchParams(search),archived=p.getAll('list').length===1&&p.get('list')==='archives';
 const {filters,view}=readListQuery('journal',search,archived);
 return {filters:{q:'',direction:'',workflow:'',...filters},view,archived};
}
export function canonicalJournalDetailQuery(search=''){
 const {filters,view,archived}=journalDetailState(search);return journalDetailQuery(filters,view,archived);
}
const uint=v=>typeof v==='string'&&/^\d+$/.test(v);
const line=l=>!!l&&typeof l.currency==='string'&&typeof l.grade==='string'&&['face','pieces','rate','subtotal_idr'].every(k=>uint(l[k]))&&(l.volume_fc==null||uint(l.volume_fc));
const leg=l=>!!l&&typeof l.method==='string'&&uint(l.allocated_idr)&&uint(l.realized_idr)&&BigInt(l.realized_idr)<=BigInt(l.allocated_idr);
export function validTransactionDetail(t,id){return !!t&&t.id===id&&Number.isSafeInteger(t.version)&&t.version>0&&['BNB','BNS'].includes(t.direction)&&uint(t.total_idr)&&Array.isArray(t.lines)&&t.lines.every(line)&&Array.isArray(t.legs)&&t.legs.every(leg)&&Array.isArray(t.events);}
export async function readTransactionDetail(api,id){const t=await api('transactions/'+encodeURIComponent(id));if(!validTransactionDetail(t,id))throw Error('Respons detail transaksi tidak sesuai.');return t;}
export function validTransactionInvoice(x,t){return !!x&&!!t?.invoice_no&&x.invoice_no===t.invoice_no&&x.direction===t.direction&&x.total_idr===t.total_idr&&Array.isArray(x.lines)&&x.lines.every(line)&&Array.isArray(x.currency_totals)&&x.currency_totals.every(c=>!!c&&typeof c.currency==='string'&&['volume_fc','pieces','subtotal_idr'].every(k=>uint(c[k])))&&Array.isArray(x.payment_legs)&&x.payment_legs.every(l=>leg(l)&&uint(l.remaining_idr)&&BigInt(l.allocated_idr)-BigInt(l.realized_idr)===BigInt(l.remaining_idr))&&!!x.statuses&&typeof x.statuses==='object'&&!Array.isArray(x.statuses);}
export async function readTransactionInvoice(api,t){if(!t?.invoice_no)throw Error('Nota final belum tersedia.');const x=await api('transactions/'+encodeURIComponent(t.id)+'/invoice');if(!validTransactionInvoice(x,t))throw Error('Respons nota transaksi tidak sesuai.');return x;}
