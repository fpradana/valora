import {validMovementSnapshot,validMovementEffect,movementValues} from './stock-movement9962.mjs';
// Read-only event enrichment. Preserve original event and financial balances.
import {inScope,requireThat} from './domain.mjs';
import {validStockHistoryPeriod,stockHistoryDay} from './stock-history54.mjs';
const kinds={PHYSICAL_RECORDED:'Serah fisik transaksi',STOCK_ADJUSTED:'Penyesuaian stok',STOCK_TRANSFER_DISPATCHED:'Pengiriman antar loket',STOCK_TRANSFER_RECEIVED:'Penerimaan antar loket',STOCK_OPENING_IMPORTED:'Impor stok awal',SUBMITTED:'Reservasi transaksi',SUBMISSION_CANCELLED:'Pelepasan reservasi (batal)',REVIEW_DECISION:'Pelepasan reservasi (ditolak)'};
export function stockMovementDirectory(s,u,q={}){
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses mutasi stok tidak tersedia.',403);
 return scopedMovementDirectory(s,u,q);
}
// Internal scoped projection; public inventory routes retain their role guard.
export function scopedMovementDirectory(s,u,q={}){
 const {from='',to='',currency='',location='',branch='',kind=''}=q;
 requireThat(validStockHistoryPeriod(from,to),'INVALID_DATE','Periode mutasi tidak valid.');
 requireThat(!branch||(typeof branch==='string'&&s.org_branches.some(b=>b.tenant===u.tenant&&b.branch===branch&&(!u.branch||u.branch===branch))),'SCOPE_DENIED','Cabang mutasi tidak tersedia.',403);
 requireThat(!kind||Object.hasOwn(kinds,kind),'INVALID_ENUM','Jenis mutasi tidak valid.');
 requireThat(!currency||/^[A-Z]{3}$/.test(currency),'INVALID_ENUM','Kode valuta tidak valid.');
 const stock=new Map(s.stock.filter(x=>inScope(u,x)).map(x=>[x.id,x]));
 const rates=new Map(s.rates.filter(x=>x.tenant===u.tenant&&(!u.branch||x.branch===u.branch)).map(x=>[x.id,x]));
 // Transfers may be seen from either scoped event, but only expose the stock position at that event's location.
 const transfers=new Map(s.stock_transfers.filter(x=>x.tenant===u.tenant&&(!u.branch||x.branch===u.branch)).map(x=>[x.id,x]));
 const result=[];
 for(const e of s.events){if(!inScope(u,e)||!Object.hasOwn(kinds,e.kind)||(kind&&kind!==e.kind)||(location&&location!==e.location)||(branch&&branch!==e.branch))continue;
  const day=stockHistoryDay(e.at);if(((from||to)&&!day)||(from&&day<from)||(to&&day>to))continue;
  const d=e.data||{};let lines=[];
  const sameEventScope=x=>x&&x.tenant===e.tenant&&x.branch===e.branch&&x.location===e.location;
  const safeStock=id=>{const x=stock.get(id);return sameEventScope(x)?x:null};
  const safeRate=id=>{const x=rates.get(id);return x&&x.tenant===e.tenant&&x.branch===e.branch?x:null};
  if(Object.hasOwn(d,'stock_movements')){
   const ms=d.stock_movements;
   const reservation=['SUBMITTED','SUBMISSION_CANCELLED','REVIEW_DECISION'].includes(e.kind);
   requireThat(Array.isArray(ms)&&(reservation||ms.length>0),'STOCK_HISTORY_INVALID','Snapshot mutasi tidak konsisten.',409);
   if(!ms.length)continue;
   const tx=reservation?s.transactions.find(t=>t.id===e.transaction_id&&sameEventScope(t)):null;
   const t=['STOCK_TRANSFER_DISPATCHED','STOCK_TRANSFER_RECEIVED'].includes(e.kind)?transfers.get(d.transfer_id):null;
   const single=['STOCK_ADJUSTED','STOCK_OPENING_IMPORTED','STOCK_TRANSFER_DISPATCHED','STOCK_TRANSFER_RECEIVED'].includes(e.kind);
   requireThat((!single||ms.length===1)&&(!reservation||(tx?.direction==='BNS'&&ms.length===tx.lines.length&&(e.kind!=='REVIEW_DECISION'||d.decision==='REJECT')))&&(e.kind!=='PHYSICAL_RECORDED'||Array.isArray(d.lines)&&ms.length===d.lines.length),'STOCK_HISTORY_INVALID','Referensi mutasi tidak konsisten.',409);
   for(const [i,m] of ms.entries()){
    requireThat(validMovementSnapshot(m),'STOCK_HISTORY_INVALID','Saldo mutasi tidak konsisten.',409);
    const p=safeStock(m.stock_id),l=reservation?tx.lines[i]:e.kind==='PHYSICAL_RECORDED'?d.lines[i]:null;
    let pieces=l?.pieces??d.pieces;
    if(e.kind==='STOCK_ADJUSTED'||e.kind==='STOCK_OPENING_IMPORTED'){
     const b=d.previous??d.before,a=d.next??d.after;
     requireThat(b===m.before.physical&&a===m.after.physical&&d.stock_id===m.stock_id,'STOCK_HISTORY_INVALID','Referensi penyesuaian tidak konsisten.',409);
     const delta=BigInt(a)-BigInt(b);pieces=String(delta<0n?-delta:delta);
    }
    requireThat(p&&p.rate_id===m.rate_id&&(!l||l.rate_id===m.rate_id)&&(!t||(t.tenant===e.tenant&&t.branch===e.branch&&t.pieces===d.pieces&&(e.kind==='STOCK_TRANSFER_DISPATCHED'?t.source_stock_id:t.target_stock_id)===m.stock_id))&&(!['STOCK_TRANSFER_DISPATCHED','STOCK_TRANSFER_RECEIVED'].includes(e.kind)||t)&&validMovementEffect(m,e.kind,d.direction,pieces),'STOCK_HISTORY_INVALID','Mutasi tidak sesuai referensi dan jumlah lembar.',409);
    if(currency&&m.currency!==currency)continue;
    result.push({id:e.id+':'+i,at:e.at,branch:e.branch,location:e.location,kind:e.kind,label:kinds[e.kind],...movementValues(m),actor:e.actor,reference:e.transaction_id||d.transfer_id||d.batch_id||e.id});
   }
   continue;
  }
  // Older events did not record a reservation snapshot. Do not invent one.
  if(['SUBMITTED','SUBMISSION_CANCELLED','REVIEW_DECISION'].includes(e.kind))continue;
  if(e.kind==='PHYSICAL_RECORDED')lines=(d.lines||[]).map(l=>({ref:safeRate(l.rate_id),delta:String(BigInt(l.pieces)*(d.direction==='BNS'?-1n:1n)),before:null,after:null}));
  else if(e.kind==='STOCK_ADJUSTED'||e.kind==='STOCK_OPENING_IMPORTED'){const before=d.previous??d.before,after=d.next??d.after;lines=[{ref:safeStock(d.stock_id),delta:before!=null&&after!=null?String(BigInt(after)-BigInt(before)):null,before,after}];}
  else{const t=transfers.get(d.transfer_id),out=e.kind==='STOCK_TRANSFER_DISPATCHED';lines=[{ref:safeStock(out?t?.source_stock_id:t?.target_stock_id),delta:d.pieces!=null?String(BigInt(d.pieces)*(out?-1n:1n)):null,before:null,after:null}];}
  for(const [i,l] of lines.entries()){if(currency&&l.ref?.currency!==currency)continue;result.push({id:e.id+':'+i,at:e.at,branch:e.branch,location:e.location,kind:e.kind,label:kinds[e.kind],currency:l.ref?.currency??null,face:l.ref?.face??null,grade:l.ref?.grade??null,delta:l.delta,before:l.before??null,after:l.after??null,snapshot_source:'LEGACY',actor:e.actor,reference:e.transaction_id||d.transfer_id||d.batch_id||e.id});}
 }
 return result.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||a.id.localeCompare(b.id));
}
