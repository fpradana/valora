import {matchPayment87,matchStockRate84} from './report15.mjs';
import {reportBucket78} from './report-bucket78.mjs';
import {DomainError} from './domain.mjs';
import {pageParams,paginate} from './pagination.mjs';
const need=(ok,code,msg,status=422)=>{if(!ok)throw new DomainError(code,msg,status)};
const sum=(a,f)=>String(a.reduce((n,x)=>n+BigInt(f(x)||0),0n));
// This is a live view of a group with the same validated report filters.
// It is NOT a historical reconstruction of an immutable snapshot.
export function aggregateDrilldown(preview,ts,u,q){
 need(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Rincian transaksi hanya untuk Manager/Admin.',403);
 need(['CONSOLIDATED','SUMMARY','DENOMINATION','PAYMENT'].includes(preview.code)&&preview.definition_version===4&&preview.filter?.layout!=='LINES','INVALID_REPORT_FILTER','Rincian hanya tersedia untuk konsolidasi, rekap, pecahan, atau metode pembayaran analitik.');
 need(typeof q.preview_hash==='string'&&q.preview_hash===preview.preview_hash,'STALE_REPORT_PREVIEW','Laporan berubah. Buat preview ulang.',409);
 const payment=preview.code==='PAYMENT';
 const paymentKey=l=>[l.method,l.direction].join(' / ');
 const matchingLegs=t=>(t.legs||[]).filter(l=>matchPayment87(l,preview.filter)&&paymentKey(l)===q.group);
 need(typeof q.group==='string'&&q.group.length<=80&&(payment?ts.some(t=>matchingLegs(t).length):preview.rows.some(r=>r[0]===q.group)),'NOT_FOUND','Kelompok laporan tidak ditemukan.',404);
 const denomination=preview.code==='DENOMINATION';
 const group=preview.code==='CONSOLIDATED'?'branch':'business_date';
 const matchingLines=t=>(t.lines||[]).filter(l=>matchStockRate84(l,preview.filter)&&[t.branch,t.direction,l.currency,l.face,l.grade].join(' / ')===q.group);
 const matched=ts.filter(t=>denomination?matchingLines(t).length:payment?matchingLegs(t).length:(group==='business_date'?reportBucket78(t[group],preview.filter.bucket):t[group])===q.group).sort((a,b)=>String(b.business_date).localeCompare(String(a.business_date))||String(a.invoice_no||a.id).localeCompare(String(b.invoice_no||b.id))||a.id.localeCompare(b.id));
 const p=pageParams({page:q.page??'1',limit:q.limit??'25'});const page=Math.min(p.page,Math.max(1,Math.ceil(matched.length/p.limit)));
 const summary={transactions:matched.length,submitted_idr:sum(matched,t=>t.total_idr),realized_idr:sum(matched,t=>sum(t.legs||[],l=>l.realized_idr))};
 const paymentAmounts=legs=>({legs:legs.length,allocated_idr:sum(legs,l=>l.allocated_idr),realized_idr:sum(legs,l=>l.realized_idr),remaining_idr:String(BigInt(sum(legs,l=>l.allocated_idr))-BigInt(sum(legs,l=>l.realized_idr)))});
 if(preview.code==='SUMMARY')Object.assign(summary,{bns:matched.filter(t=>t.direction==='BNS').length,bnb:matched.filter(t=>t.direction==='BNB').length});
 if(payment)summary.payment_group=paymentAmounts(matched.flatMap(matchingLegs));
 if(denomination){const lines=matched.flatMap(matchingLines);summary.denomination={pieces:sum(lines,l=>l.pieces),volume_fc:sum(lines,l=>l.volume_fc),subtotal_idr:sum(lines,l=>l.subtotal_idr)};}
 return {...paginate(matched,{page,limit:p.limit},t=>({id:t.id,invoice_no:t.invoice_no,...(preview.code==='CONSOLIDATED'&&preview.filter.search?{customer_label:t.customer_label??null}:{}),business_date:t.business_date,creator:t.creator,created_at:t.created_at,workflow:t.workflow,branch:t.branch,location:t.location,direction:t.direction,total_idr:t.total_idr,realized_idr:sum(t.legs||[],l=>l.realized_idr),payment:t.payment,physical:t.physical,...(payment?{payment_group:paymentAmounts(matchingLegs(t))}:{}),...(denomination?{denomination:{pieces:sum(matchingLines(t),l=>l.pieces),volume_fc:sum(matchingLines(t),l=>l.volume_fc),subtotal_idr:sum(matchingLines(t),l=>l.subtotal_idr)}}:{})})),summary,group:q.group,code:preview.code,preview_hash:preview.preview_hash,live:true};
}
