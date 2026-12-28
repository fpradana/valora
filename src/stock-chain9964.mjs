import {createHash} from 'node:crypto';
import {inScope,requireThat} from './domain.mjs';
import {scopedMovementDirectory} from './operations17.mjs';
const uint=v=>typeof v==='string'&&/^\d+$/.test(v);
const eq=(a,b)=>a.physical===b.physical&&a.reserved===b.reserved;
const balance=p=>({physical:p.physical,reserved:p.reserved});
const validBalance=p=>p&&uint(p.physical)&&uint(p.reserved)&&BigInt(p.physical)>=BigInt(p.reserved);
const key=(...x)=>JSON.stringify(x);
const reservation=new Set(['SUBMITTED','SUBMISSION_CANCELLED','REVIEW_DECISION']);
const movement=new Set([...reservation,'PHYSICAL_RECORDED','STOCK_ADJUSTED','STOCK_OPENING_IMPORTED','STOCK_TRANSFER_DISPATCHED','STOCK_TRANSFER_RECEIVED']);
// Canonical persisted event array order, not timestamps or UUID sorting. No opening baseline is fabricated.
export function inventoryChain(s,u){
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses rekonsiliasi inventaris tidak tersedia.',403);
 return scopedInventoryChain(s,u);
}
// Internal read-only chain projection for authorized report services.
export function scopedInventoryChain(s,u){
 const scopedAdjustments=s.events.filter(e=>inScope(u,e)&&e.kind==='STOCK_ADJUSTED'&&Array.isArray(e.data?.stock_movements));
 for(const e of scopedAdjustments){
  const actor=s.accounts?.[e.actor],d=e.data||{};
  requireThat(actor&&['Manager','Admin'].includes(actor.role)&&inScope(actor,e),'STOCK_HISTORY_INVALID','Aktor penyesuaian stok tidak memiliki kewenangan atau scope yang valid.',409);
  requireThat(typeof d.reason==='string'&&d.reason.trim().length>0&&d.reason.length<=200&&typeof d.evidence==='string'&&d.evidence.trim().length>0&&d.evidence.length<=200,'STOCK_HISTORY_INVALID','Alasan atau bukti penyesuaian stok tidak valid.',409);
 }
 const countRecords=s.events.filter(e=>inScope(u,e)&&e.kind==='STOCK_COUNT_RECORDED');
 const countById=new Map();
 for(const e of countRecords){
  const a=s.accounts?.[e.actor],d=e.data||{},rows=d.rows;
  requireThat(a&&['Teller','Manager','Admin'].includes(a.role)&&inScope(a,e),'STOCK_HISTORY_INVALID','Aktor stock count tidak memiliki akun atau scope yang valid.',409);
  requireThat(typeof d.fingerprint==='string'&&/^[a-f0-9]{64}$/.test(d.fingerprint)&&typeof d.reason==='string'&&d.reason.trim().length>0&&d.reason.length<=200&&Array.isArray(rows)&&rows.length>0&&rows.length<=100,'STOCK_HISTORY_INVALID','Snapshot stock count tidak valid.',409);
  const ids=new Set();
  const snapshotRows=rows.map(({id,branch,location,currency,face,grade,physical,reserved})=>({id,branch,location,currency,face,grade,physical,reserved}));
  requireThat(createHash('sha256').update(JSON.stringify(snapshotRows)).digest('hex')===d.fingerprint,'STOCK_HISTORY_INVALID','Fingerprint stock count tidak cocok dengan snapshot.',409);
  for(const row of rows){
   const p=s.stock.find(x=>x.id===row.id&&inScope(u,x)&&x.branch===e.branch&&x.location===e.location);
   requireThat(p&&p.branch===row.branch&&p.location===row.location&&p.currency===row.currency&&p.face===row.face&&p.grade===row.grade&&!ids.has(row.id)&&uint(row.physical)&&uint(row.reserved)&&uint(row.actual)&&typeof row.variance==='string'&&/^-?(0|[1-9]\d{0,17})$/.test(row.variance)&&BigInt(row.physical)>=BigInt(row.reserved)&&BigInt(row.actual)-BigInt(row.physical)===BigInt(row.variance),'STOCK_HISTORY_INVALID','Baris stock count tidak valid.',409);
   ids.add(row.id);
  }
  requireThat(['MATCHED','VARIANCE'].includes(d.status)&&((rows.some(x=>x.variance!=='0'))===(d.status==='VARIANCE')),'STOCK_HISTORY_INVALID','Status stock count tidak konsisten.',409);
  requireThat(!countById.has(e.id),'STOCK_HISTORY_INVALID','ID stock count duplikat.',409);countById.set(e.id,e);
 }
 const reviewed=new Set();
 for(const e of s.events.filter(e=>inScope(u,e)&&e.kind==='STOCK_COUNT_REVIEWED')){
  const a=s.accounts?.[e.actor],d=e.data||{},record=countById.get(d.count_id);
  requireThat(a&&['Manager','Admin'].includes(a.role)&&inScope(a,e)&&record&&record.actor!==e.actor&&record.data.status==='VARIANCE'&&record.branch===e.branch&&record.location===e.location,'STOCK_HISTORY_INVALID','Review stock count tidak memiliki reviewer atau referensi yang valid.',409);
  requireThat(!reviewed.has(d.count_id)&&['ACKNOWLEDGED','RECOUNT_REQUIRED'].includes(d.decision)&&typeof d.reason==='string'&&d.reason.trim().length>0&&d.reason.length<=200,'STOCK_HISTORY_INVALID','Keputusan review stock count tidak valid atau berulang.',409);
  reviewed.add(d.count_id);
 }
 const positions=s.stock.filter(p=>inScope(u,p));
 const byId=new Map(positions.map(p=>[p.id,p]));
 const byScope=new Map();for(const p of positions){const k=key(p.tenant,p.branch,p.location);if(!byScope.has(k))byScope.set(k,[]);byScope.get(k).push(p);}
 const states=new Map(positions.map(p=>[p.id,{id:p.id,branch:p.branch,location:p.location,currency:p.currency,face:p.face,grade:p.grade,current:balance(p),first:null,last:null,event_count:0,legacy_count:0,issues:[]} ]));
 const rows=scopedMovementDirectory(s,u); // existing event-level validation; invalid input fails closed
 const rowById=new Map(rows.map(r=>[r.id,r]));
 const events=s.events.filter(e=>inScope(u,e)&&movement.has(e.kind));
 const seen=new Set(), transfersById=new Map(), txById=new Map(s.transactions.filter(t=>inScope(u,t)).map(t=>[t.id,t]));
 for(const e of events){
  requireThat(!seen.has(e.id),'STOCK_HISTORY_INVALID','ID event inventaris duplikat.',409);seen.add(e.id);
  const d=e.data||{},ms=d.stock_movements;
  if(e.kind.startsWith('STOCK_TRANSFER_')){const k=key(e.tenant,e.branch,d.transfer_id);if(!transfersById.has(k))transfersById.set(k,[]);transfersById.get(k).push(e);}
  const tx=reservation.has(e.kind)?txById.get(e.transaction_id):null;
  const expectedReservation=reservation.has(e.kind)&&tx?.direction==='BNS'&&(e.kind!=='REVIEW_DECISION'||d.decision==='REJECT');
  if(Array.isArray(ms)&&ms.length){
   for(const [i,m] of ms.entries()){const r=rowById.get(e.id+':'+i),p=states.get(m.stock_id);requireThat(r&&p&&p.currency===m.currency&&p.face===m.face&&p.grade===m.grade,'STOCK_HISTORY_INVALID','Posisi event inventaris tidak valid.',409);
    const before={physical:r.before,reserved:r.reserved_before},after={physical:r.after,reserved:r.reserved_after};
    if(p.last&&!eq(p.last,before))p.issues.push({code:'CHAIN_GAP',event_id:e.id,expected:p.last,actual:before});
    p.first??=before;p.last=after;p.event_count++;
   }continue;
  }
  if(Array.isArray(ms)&&!expectedReservation)continue;
  if(reservation.has(e.kind)&&!expectedReservation&&tx)continue;
  // Legacy event (including old reservation events hidden by the directory) breaks continuity.
  const scope=byScope.get(key(e.tenant,e.branch,e.location))||[];
  const t=e.kind.startsWith('STOCK_TRANSFER_')?s.stock_transfers.find(t=>t.id===d.transfer_id&&t.tenant===e.tenant&&t.branch===e.branch):null;
  const explicit=d.stock_id||(t&&(e.kind==='STOCK_TRANSFER_DISPATCHED'?t.source_stock_id:t.target_stock_id));
  const lines=tx?.lines||d.lines;const rates=Array.isArray(lines)?new Set(lines.map(l=>l.rate_id)):null;
  let affected=scope.filter(p=>explicit?p.id===explicit:rates?.size?rates.has(p.rate_id):true);
  if(!affected.length)affected=scope; // unknown linkage must not imply verified coverage
  for(const p of affected){const a=states.get(p.id);a.legacy_count++;a.last=null;}
 }
 for(const p of states.values()){
  if(!validBalance(p.current))p.issues.push({code:'INVALID_CURRENT'});
  else if(p.last&&!eq(p.last,p.current))p.issues.push({code:'CURRENT_MISMATCH',expected:p.last,actual:p.current});
  p.status=p.issues.length?'MISMATCH':p.legacy_count?'PARTIAL':p.event_count?'CHAIN_MATCH':'NO_HISTORY';
 }
 // Preserve existing transfer directory's source-location scope; never expose destination-only records to tellers.
 const transit=[];const totals=new Map();const transferIds=new Set();
 for(const t of s.stock_transfers.filter(t=>inScope(u,t))){
  requireThat(!transferIds.has(t.id),'STOCK_HISTORY_INVALID','ID transfer duplikat.',409);transferIds.add(t.id);
  const src=byId.get(t.source_stock_id),dst=byId.get(t.target_stock_id),full=!u.location||u.location===t.to_location;
  const issues=[];const es=transfersById.get(key(t.tenant,t.branch,t.id))||[];
  const out=es.filter(e=>e.kind==='STOCK_TRANSFER_DISPATCHED'),inc=es.filter(e=>e.kind==='STOCK_TRANSFER_RECEIVED');
  const validQty=uint(t.pieces)&&BigInt(t.pieces)>0n;
  if(!src||src.branch!==t.branch||src.location!==t.location||t.location===t.to_location||!validQty||!['IN_TRANSIT','RECEIVED'].includes(t.status))issues.push('TRANSFER_REFERENCE');
  if(full&&(!dst||dst.branch!==t.branch||dst.location!==t.to_location||src?.rate_id!==dst.rate_id))issues.push('TRANSFER_DESTINATION');
  const dispatch=out[0],maker=s.accounts?.[t.maker],makerAuthorized=!!maker&&['Manager','Admin'].includes(maker.role)&&maker.id===t.maker&&inScope(maker,dispatch||{});
  if(out.length!==1||dispatch?.location!==t.location||dispatch?.actor!==t.maker||dispatch?.data?.pieces!==t.pieces||!makerAuthorized)issues.push('DISPATCH_EVENT');
  if(full){if(t.status==='IN_TRANSIT'&&(inc.length||t.receiver||t.received_at))issues.push('UNEXPECTED_RECEIPT');
   const receipt=inc[0],receiver=s.accounts?.[t.receiver],receiverAuthorized=!!receiver&&['Manager','Admin','SuperAdmin'].includes(receiver.role)&&receiver.id===t.receiver&&inScope(receiver,receipt||{});
   if(t.status==='RECEIVED'&&(inc.length!==1||receipt?.branch!==t.branch||receipt?.location!==t.to_location||receipt?.actor!==t.receiver||!t.receiver||t.receiver===t.maker||!receiverAuthorized||!Number.isFinite(Date.parse(t.received_at))||receipt?.data?.pieces!==t.pieces||es.indexOf(receipt)<=es.indexOf(dispatch)))issues.push('RECEIPT_EVENT');}
  const legacy=es.some(e=>!Array.isArray(e.data?.stock_movements));
  const status=issues.length?'MISMATCH':!full||legacy?'PARTIAL':'CHAIN_MATCH';
  transit.push({id:t.id,branch:t.branch,location:t.location,to_location:t.to_location,currency:src?.currency??null,face:src?.face??null,grade:src?.grade??null,pieces:validQty?t.pieces:null,transfer_status:t.status,status,issues});
  // Group by denomination and grade, never sum face values or currencies as money. Invalid rows excluded explicitly.
  if(t.status==='IN_TRANSIT'&&validQty&&src&&status!=='MISMATCH'){const k=key(t.branch,src.currency,src.face,src.grade);const a=totals.get(k)||{branch:t.branch,currency:src.currency,face:src.face,grade:src.grade,pieces:'0'};a.pieces=String(BigInt(a.pieces)+BigInt(t.pieces));totals.set(k,a);}
 }
 return {positions:[...states.values()],transfers:transit,in_transit:[...totals.values()],coverage:'RECORDED_EVENTS_ONLY',transfer_scope:u.location?'SOURCE_LOCATION':'SCOPED_BRANCHES'};
}
