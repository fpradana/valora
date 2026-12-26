import {canManageAdminShift} from './permission-runtime-v20.mjs';
import {stockBalance,stockMovement} from './stock-movement9962.mjs';
import {filterCashHistory,validCashHistory,validCashHistorySort,sortCashHistory} from './cash-history72.mjs';
import {paginate} from './pagination.mjs';
import {scopedCashLocation} from './location36.mjs';
import {clockDate,businessDate} from './demo-clock.mjs';
import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {DomainError,inScope,money} from './domain.mjs';
const now=()=>clockDate().toISOString(),id=()=>randomUUID();
const must=(c,code,msg,status=409)=>{if(!c)throw new DomainError(code,msg,status)};
const role=(u,roles)=>must(roles.includes(u.role),'SCOPE_DENIED','Aksi tidak tersedia untuk role ini.',403);
const str=(x)=>{must(typeof x==='string'&&x.trim().length>0&&x.length<=200,'FIELD_REQUIRED','Alasan/bukti sintetis wajib diisi.',422);return x.trim()};
const amount=x=>{must(typeof x==='string'&&/^[1-9]\d{0,17}$/.test(x),'INVALID_NUMBER','Nominal harus bilangan bulat positif.',422);return BigInt(x)};
export const financeCollections=['shifts','cash_movements','stock_transfers','ledger_entries','correction_cases','cash_movement_requests'];
export function initFinance(s){for(const k of financeCollections)s[k]??=[];return s}
function scoped(s,u,k,key){let r=s[k].find(r=>r.id===key&&inScope(u,r));must(r,'NOT_FOUND','Objek tidak ditemukan.',404);return r}
function loc(s,u,l,branch){return scopedCashLocation(s,u,l,branch)}
function active(s,r){return s.shifts.find(x=>x.tenant===r.tenant&&x.branch===r.branch&&x.location===r.location&&x.status==='OPEN')}
function ev(s,r,u,kind,data={}){let e={id:id(),tenant:r.tenant,branch:r.branch,location:r.location,transaction_id:r.transaction_id||null,actor:u.id,kind,at:now(),data};s.events.push(e);return e}
export function ledger(s,r,e,dr,cr,nominal){initFinance(s);let a=amount(nominal);must(!s.ledger_entries.some(x=>x.event_id===e.id),'DUPLICATE_LEDGER','Event sudah dicatat.');let x={id:id(),tenant:r.tenant,branch:r.branch,location:r.location,event_id:e.id,transaction_id:e.transaction_id||null,at:e.at,kind:e.kind,policy:'SIMULATION_CLEARING_ONLY',lines:[{account:dr,debit:money(a),credit:'0'},{account:cr,debit:'0',credit:money(a)}]};s.ledger_entries.push(x);return x}
export function recordSettlement(s,t,l,e,amt){let account=l.method==='CASH'?'CASH_PHYSICAL':'BANK_CLEARING';ledger(s,t,e,t.direction==='BNS'?account:'FX_SETTLEMENT_CLEARING',t.direction==='BNS'?'FX_SETTLEMENT_CLEARING':account,amt)}
const sameLoc=(x,r)=>x.tenant===r.tenant&&x.branch===r.branch&&x.location===r.location;
export function financeRead(s,u,path,q={}){initFinance(s);if(path==='cash/pending'){role(u,['Teller','Manager','Admin']);return s.transactions.filter(t=>inScope(u,t)&&t.direction==='BNB'&&t.workflow==='SUBMITTED'&&t.legs.some(l=>l.method==='CASH'&&BigInt(l.realized_idr)<BigInt(l.allocated_idr))).map(t=>({id:t.id,invoice_no:t.invoice_no,branch:t.branch,location:t.location,review:t.review,remaining_cash_idr:money(t.legs.filter(l=>l.method==='CASH').reduce((a,l)=>a+BigInt(l.allocated_idr)-BigInt(l.realized_idr),0n))}));}let map={'shifts':'shifts','cash/movements':'cash_movements','stock/transfers':'stock_transfers','accounting/entries':'ledger_entries','corrections':'correction_cases'};if(!map[path])return undefined;role(u,['Teller','Manager','Admin'].includes(u.role)&&path!=='accounting/entries'&&path!=='corrections'?['Teller','Manager','Admin']:['Manager','Admin']);const rows=s[map[path]].filter(x=>inScope(u,x)).slice().reverse();if(['shifts','cash/movements'].includes(path)){const kind=path==='shifts'?'shifts':'movements';must(validCashHistory(q),'INVALID_DATE','Periode histori tidak valid.',422);must(!q.status||(kind==='shifts'?['OPEN','CLOSED']:['DEPOSIT','WITHDRAW']).includes(q.status),'INVALID_ENUM','Status histori tidak valid.',422);must(validCashHistorySort(kind,q),'INVALID_SORT','Urutan histori tidak valid.',422);return paginate(sortCashHistory(filterCashHistory(rows,kind,q),kind,q),q)}return rows}
export function openScopedShift(s,u,b){let c=loc(s,u,b.location,b.branch);must(!active(s,c),'SHIFT_OPEN','Shift masih terbuka.');must(b.actual_idr===c.amount,'SHIFT_VARIANCE','Saldo pembuka harus cocok dengan kas tercatat.');let sh={id:id(),tenant:c.tenant,branch:c.branch,location:c.location,operator:u.id,status:'OPEN',opened_at:now(),opening_idr:c.amount};s.shifts.push(sh);ev(s,sh,u,'SHIFT_OPENED',{shift_id:sh.id,cash_balance:{before_idr:c.amount,after_idr:c.amount}}).at=sh.opened_at;return sh}
export function closeScopedShift(s,u,key,b){let sh=scoped(s,u,'shifts',key),c=loc(s,u,sh.location,sh.branch);must(sh.status==='OPEN','SHIFT_CLOSED','Shift sudah ditutup.');must(s.accounts?.[sh.operator]?.role!=='SuperAdmin'||u.id===sh.operator,'SCOPE_DENIED','Shift Super Admin harus ditutup oleh operator sendiri.',403);if(['Admin','SuperAdmin'].includes(u.role))must(!s.transactions.some(t=>sameLoc(t,sh)&&t.shift_id===sh.id&&t.creator===u.id&&t.workflow==='DRAFT'),'SHIFT_DRAFT_PENDING','Arsipkan atau ajukan draft shift ini sebelum menutup shift.');must(u.role==='Manager'||sh.operator===u.id,'SCOPE_DENIED','Bukan operator shift.',403);must(!s.transactions.some(t=>sameLoc(t,sh)&&t.workflow==='SUBMITTED'),'SHIFT_PENDING','Selesaikan transaksi operasional tertunda dahulu.');must(b.actual_idr===c.amount,'SHIFT_VARIANCE','Selisih harus diselesaikan sebelum tutup.');sh.status='CLOSED';sh.closed_at=now();sh.closing_idr=c.amount;ev(s,sh,u,'SHIFT_CLOSED',{shift_id:sh.id,cash_balance:{before_idr:c.amount,after_idr:c.amount}}).at=sh.closed_at;return sh}
export function applyStockTransferReceive(s,u,x,dst,evidence){must(x.status==='IN_TRANSIT','TRANSFER_CLOSED','Transfer sudah diterima.');must(x.maker!==u.id,'SELF_APPROVAL','Penerima harus berbeda dari pengirim.',403);str(evidence);const before=stockBalance(dst);dst.physical=money(BigInt(dst.physical)+BigInt(x.pieces));x.status='RECEIVED';x.receiver=u.id;x.received_at=now();ev(s,{...x,location:dst.location},u,'STOCK_TRANSFER_RECEIVED',{transfer_id:x.id,pieces:x.pieces,stock_movements:[stockMovement(dst,before)]});return x}
function planCashMovement(s,u,b){let c=loc(s,u,b.location,b.branch),a=amount(b.amount_idr),kind=b.direction;must(['DEPOSIT','WITHDRAW'].includes(kind),'INVALID_ENUM','Arah kas tidak valid.',422);must(c.amount===b.expected_idr,'STALE_VERSION','Saldo berubah.');let reason=str(b.reason),evidence=str(b.evidence);let next=BigInt(c.amount)+(kind==='DEPOSIT'?a:-a);must(next>=0n,'CASH_SHORT','Kas tidak mencukupi.');return {c,a,kind,reason,evidence,next}}
export function activeCashScope(s,r){
 const branches=(s.org_branches??[]).filter(x=>x.tenant===r.tenant&&x.branch===r.branch);
 const locations=(s.org_locations??[]).filter(x=>sameLoc(x,r));
 return branches.length===1&&branches[0].active===true&&locations.length===1&&locations[0].active===true;
}
function requireActiveCashScope(s,r){must(activeCashScope(s,r),'SCOPE_DENIED','Cabang dan loket aktif wajib.',403)}
// Internal rehearsal request primitive; not exposed through HTTP.
export function stageCashMovementRequest(s,u,b){
 role(u,['Manager','Admin']);
 must(typeof u.id==='string'&&u.id.trim().length>0,'SCOPE_DENIED','Identitas pengaju wajib.',403);
 must(b.synthetic===true,'SYNTHETIC_ONLY','Hanya simulasi.',422);
 must(typeof b.branch==='string'&&b.branch.trim()&&typeof b.location==='string'&&b.location.trim(),'FIELD_REQUIRED','Cabang dan loket wajib.',422);
 const {c,a,kind,reason,evidence}=planCashMovement(s,u,b);
 requireActiveCashScope(s,c);
 initFinance(s);
 const request={id:id(),tenant:c.tenant,branch:c.branch,location:c.location,direction:kind,amount_idr:money(a),expected_idr:c.amount,reason,evidence,synthetic:true,maker:u.id,status:'REQUESTED',created_at:now()};
 s.cash_movement_requests.push(request);
 ev(s,request,u,'CASH_MOVEMENT_REQUESTED',{request_id:request.id});
 return structuredClone(request);
}
// Read-only review planning; canonical identity and MFA belong to the API boundary.
export function previewCashMovementDecision(s,u,requestId,decision){
 role(u,['Manager','Admin']);
 must(['APPROVE','REJECT'].includes(decision),'INVALID_ENUM','Keputusan tidak valid.',422);
 const matches=(s.cash_movement_requests??[]).filter(x=>x.id===requestId);
 must(matches.length<=1,'REQUEST_CONFLICT','Identitas request ambigu.',409);
 const r=matches.find(x=>inScope(u,x));
 must(r,'NOT_FOUND','Request tidak ditemukan.',404);
 must(r.synthetic===true&&r.status==='REQUESTED','STALE_VERSION','Request tidak aktif.');
 must(typeof u.id==='string'&&u.id.trim().length>0&&typeof r.maker==='string'&&r.maker.trim().length>0&&u.id!==r.maker,'SCOPE_DENIED','Pemeriksa harus independen.',403);
 requireActiveCashScope(s,r);
 if(decision==='REJECT')return {request:structuredClone(r),decision,checker:u.id};
 const {c,next}=planCashMovement(s,u,r);
 return {request:structuredClone(r),decision,checker:u.id,before_idr:c.amount,after_idr:money(next)};
}
// Internal primitive: caller must supply canonical actor and execute in a locked write transaction.
export function decideCashMovementRequest(s,u,requestId,decision,expectedPreview){
 const preview=previewCashMovementDecision(s,u,requestId,decision);
 must(isDeepStrictEqual(preview,expectedPreview),'STALE_VERSION','Preview berubah.');
 const r=s.cash_movement_requests.find(x=>x.id===requestId);
 const movement=decision==='APPROVE'?applyCashMovement(s,u,r):null;
 r.status=decision==='APPROVE'?'APPROVED':'REJECTED';
 r.checker=u.id;
 r.decided_at=now();
 r.movement_id=movement?.id??null;
 ev(s,r,u,'CASH_MOVEMENT_DECIDED',{request_id:r.id,decision,maker:r.maker,movement_id:r.movement_id});
 return structuredClone(r);
}
// Validate persisted request evidence without relying on current account assignments or balances.
export function validateCashMovementRequests(s){
 const identity=x=>typeof x==='string'&&x.trim().length>0;
 for(const r of s.cash_movement_requests??[]){
  must(identity(r.id)&&identity(r.maker)&&identity(r.branch)&&identity(r.location)&&r.synthetic===true&&['DEPOSIT','WITHDRAW'].includes(r.direction)&&['REQUESTED','APPROVED','REJECTED'].includes(r.status),'REQUEST_CONFLICT','Request kas tidak valid.');
  amount(r.amount_idr);str(r.reason);str(r.evidence);
  must(typeof r.expected_idr==='string'&&/^(0|[1-9]\d*)$/.test(r.expected_idr),'REQUEST_CONFLICT','Saldo request tidak valid.');
  const related=s.events.filter(e=>sameLoc(e,r)&&e.data?.request_id===r.id);
  const requested=related.filter(e=>e.kind==='CASH_MOVEMENT_REQUESTED');
  const decided=related.filter(e=>e.kind==='CASH_MOVEMENT_DECIDED');
  must(requested.length===1&&requested[0].actor===r.maker,'REQUEST_CONFLICT','Bukti pengajuan tidak valid.');
  if(r.policy_revision!==undefined||requested[0].data.request_snapshot!==undefined){
   const {checker,decided_at,movement_id,...original}=r;
   must(Number.isSafeInteger(r.policy_revision)&&r.policy_revision>=1&&isDeepStrictEqual(requested[0].data.request_snapshot,{...original,status:'REQUESTED'}),'REQUEST_CONFLICT','Snapshot pengajuan tidak valid.');
  }
  if(r.status==='REQUESTED'){
   must(decided.length===0&&r.checker===undefined&&r.movement_id===undefined,'REQUEST_CONFLICT','Request belum boleh memiliki keputusan.');
   continue;
  }
  const decision=r.status==='APPROVED'?'APPROVE':'REJECT';
  must(identity(r.checker)&&r.checker!==r.maker&&decided.length===1&&decided[0].actor===r.checker&&decided[0].data.maker===r.maker&&decided[0].data.decision===decision&&decided[0].data.movement_id===r.movement_id,'REQUEST_CONFLICT','Bukti keputusan tidak valid.');
  if(decision==='REJECT'){
   must(r.movement_id===null,'REQUEST_CONFLICT','Request ditolak tidak boleh memiliki mutasi.');
   continue;
  }
  const movements=(s.cash_movements??[]).filter(m=>m.id===r.movement_id&&sameLoc(m,r));
  const m=movements[0];
  must(movements.length===1&&m.actor===r.checker&&m.direction===r.direction&&m.amount_idr===r.amount_idr&&m.before_idr===r.expected_idr&&m.reason===r.reason&&m.evidence===r.evidence,'REQUEST_CONFLICT','Bukti mutasi tidak valid.');
  const next=BigInt(r.expected_idr)+(r.direction==='DEPOSIT'?BigInt(r.amount_idr):-BigInt(r.amount_idr));
  must(next>=0n&&m.after_idr===money(next),'REQUEST_CONFLICT','Saldo mutasi tidak valid.');
  const events=s.events.filter(e=>sameLoc(e,r)&&e.kind==='CASH_'+r.direction&&e.data?.movement_id===m.id);
  must(events.length===1&&events[0].actor===r.checker,'REQUEST_CONFLICT','Event mutasi tidak valid.');
  const entries=(s.ledger_entries??[]).filter(e=>e.event_id===events[0].id);
  const dr=r.direction==='DEPOSIT'?'CASH_PHYSICAL':'INTERNAL_FUNDING_CLEARING',cr=r.direction==='DEPOSIT'?'INTERNAL_FUNDING_CLEARING':'CASH_PHYSICAL';
  must(entries.length===1&&sameLoc(entries[0],r)&&entries[0].policy==='SIMULATION_CLEARING_ONLY'&&isDeepStrictEqual(entries[0].lines,[{account:dr,debit:r.amount_idr,credit:'0'},{account:cr,debit:'0',credit:r.amount_idr}]),'REQUEST_CONFLICT','Ledger mutasi tidak valid.');
 }
 return s;
}
function applyCashMovement(s,u,b){const {c,a,kind,reason,evidence,next}=planCashMovement(s,u,b);let x={id:id(),tenant:c.tenant,branch:c.branch,location:c.location,direction:kind,amount_idr:money(a),before_idr:c.amount,after_idr:money(next),reason,evidence,actor:u.id,at:now()};c.amount=x.after_idr;s.cash_movements.push(x);let e=ev(s,x,u,'CASH_'+kind,{movement_id:x.id,cash_balance:{before_idr:x.before_idr,after_idr:x.after_idr}});ledger(s,x,e,kind==='DEPOSIT'?'CASH_PHYSICAL':'INTERNAL_FUNDING_CLEARING',kind==='DEPOSIT'?'INTERNAL_FUNDING_CLEARING':'CASH_PHYSICAL',x.amount_idr);return x}
function correctionSnapshot(t){return {invoice_no:t.invoice_no??null,direction:t.direction,total_idr:t.total_idr,workflow:t.workflow,payment:t.payment,physical:t.physical}}
export function financeWrite(s,u,path,b){initFinance(s);let [r,key,op]=path.split('/');if(path==='shifts/open'){if(!canManageAdminShift(s,u,path))role(u,['Teller','Manager']);return openScopedShift(s,u,b)}
if(r==='shifts'&&op==='close'){if(!canManageAdminShift(s,u,path))role(u,['Teller','Manager']);return closeScopedShift(s,u,key,b)}
if(path==='cash/movements'){role(u,['Manager','Admin']);return applyCashMovement(s,u,b)}
if(path==='stock/transfers'){role(u,['Manager','Admin']);let src=scoped(s,u,'stock',b.stock_id),dst=s.stock.find(x=>x.tenant===src.tenant&&x.branch===src.branch&&x.location===b.to_location&&x.rate_id===src.rate_id&&inScope(u,x));must(dst&&dst.id!==src.id,'NOT_FOUND','Tujuan harus lokasi lain dalam cabang berizin.',404);let a=amount(b.pieces),reason=str(b.reason),evidence=str(b.evidence);must(src.physical===b.expected_physical,'STALE_VERSION','Stok berubah.');must(BigInt(src.physical)-BigInt(src.reserved)>=a,'STOCK_SHORT','Stok tersedia kurang.');let x={id:id(),tenant:src.tenant,branch:src.branch,location:src.location,to_location:dst.location,source_stock_id:src.id,target_stock_id:dst.id,pieces:money(a),status:'IN_TRANSIT',maker:u.id,at:now(),reason,evidence};const before=stockBalance(src);src.physical=money(BigInt(src.physical)-a);s.stock_transfers.push(x);ev(s,x,u,'STOCK_TRANSFER_DISPATCHED',{transfer_id:x.id,pieces:x.pieces,stock_movements:[stockMovement(src,before)]});return x}
if(r==='stock-transfers'&&op==='receive'){role(u,['Manager','Admin']);let x=scoped(s,u,'stock_transfers',key),dst=scoped(s,u,'stock',x.target_stock_id);return applyStockTransferReceive(s,u,x,dst,b.evidence)}
if(path==='corrections'){role(u,['Manager','Admin']);let t=scoped(s,u,'transactions',b.transaction_id);must(!['DRAFT','ARCHIVED'].includes(t.workflow),'INVALID_STATE','Koreksi hanya untuk transaksi yang pernah diajukan.');must(!s.correction_cases.some(c=>c.tenant===t.tenant&&c.transaction_id===t.id&&['REQUESTED','APPROVED_PENDING_POLICY'].includes(c.status)),'CORRECTION_OPEN','Usulan koreksi masih terbuka.');let reason=str(b.reason),evidence=str(b.evidence);let x={id:id(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,reason,evidence,maker:u.id,at:now(),status:'REQUESTED',transaction_version:t.version,transaction_snapshot:correctionSnapshot(t)};s.correction_cases.push(x);ev(s,x,u,'CORRECTION_REQUESTED',{case_id:x.id});return x}
if(r==='corrections'&&op==='review'){role(u,['Manager','Admin']);let x=scoped(s,u,'correction_cases',key);must(x.status==='REQUESTED','INVALID_STATE','Case sudah direview.');must(u.id!==x.maker,'SELF_APPROVAL','Tidak boleh review sendiri.',403);must(['APPROVE','REJECT'].includes(b.decision),'INVALID_ENUM','Keputusan tidak valid.',422);const reason=str(b.reason);const t=scoped(s,u,'transactions',x.transaction_id);must(b.decision==='REJECT'||((x.transaction_version===undefined||t.version===x.transaction_version)&&(x.transaction_snapshot===undefined||isDeepStrictEqual(x.transaction_snapshot,correctionSnapshot(t)))),'STALE_VERSION','Transaksi berubah sejak pengajuan. Tolak dan ajukan koreksi baru.');x.status=b.decision==='APPROVE'?'APPROVED_PENDING_POLICY':'REJECTED';x.reviewer=u.id;x.review_reason=reason;x.reviewed_at=now();ev(s,x,u,'CORRECTION_REVIEWED',{case_id:x.id,decision:x.status});return x}
return undefined}
