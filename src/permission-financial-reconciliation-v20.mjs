// CP72: independent operational acknowledgment, not final accounting posting.
import {createHash,randomUUID} from 'node:crypto';
import {DomainError,inScope} from './domain.mjs';
import {clockDate} from './demo-clock.mjs';
import {governanceRehearsalEnabled} from './permission-pg-config-v20.mjs';
import {evaluatePermission} from './dynamic-permissions-v20.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
import {validMovementEffect} from './stock-movement9962.mjs';
const kind='SUPER_ADMIN_OPERATIONAL_RECONCILED';
const uint=x=>typeof x==='string'&&/^(0|[1-9]\d{0,17})$/.test(x);
const positive=x=>uint(x)&&BigInt(x)>0n;
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=200;
const same=(a,b)=>a.tenant===b.tenant&&a.branch===b.branch&&a.location===b.location;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const hash=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const must=(v,c,m,status=409)=>{if(!v)throw new DomainError(c,m,status)};
function account(s,id){return typeof id==='string'&&Object.hasOwn(s.accounts||{},id)&&s.accounts[id]?.id===id?s.accounts[id]:null}
function scopedActor(s,u){const a=account(s,u?.id);must(governanceRehearsalEnabled()&&a&&a.active===true&&a.role==='Manager'&&u.role===a.role&&u.tenant===a.tenant&&(u.branch??null)===(a.branch??null)&&(u.location??null)===(a.location??null),'SCOPE_DENIED','Review operasional hanya untuk Manager berizin.',403);return a}
// CP75–77: validate the existing simulation clearing evidence, not a bank integration.
export const syntheticBankEvidence=x=>typeof x==='string'&&/^SIM-BANK:[A-Za-z0-9_-]{1,80}$/.test(x);
export function validMakerSettlement(s,t,pay){
 try{
  const leg=t.legs[0],d=pay.data;
  if(!same(pay,t)||pay.transaction_id!==t.id||pay.kind!=='SETTLEMENT_RECORDED'||pay.actor!==t.creator||d.leg_id!==leg.id||d.method!==leg.method||d.amount_idr!==t.total_idr||!positive(t.total_idr)||!text(d.evidence)||!Number.isFinite(Date.parse(pay.at)))return false;
  if(leg.method==='BANK'){
   if(!syntheticBankEvidence(d.evidence)||Object.hasOwn(d,'cash_balance')||d.cash_received_idr!==null||d.change_idr!==null)return false;
  }else if(leg.method==='CASH'){
   const cash=d.cash_balance;
   if(!uint(cash?.before_idr)||!uint(cash?.after_idr)||BigInt(cash.after_idr)-BigInt(cash.before_idr)!==(t.direction==='BNS'?1n:-1n)*BigInt(t.total_idr))return false;
   if(t.direction==='BNS'&&(!uint(d.cash_received_idr)||!uint(d.change_idr)||BigInt(d.cash_received_idr)-BigInt(d.change_idr)!==BigInt(t.total_idr)))return false;
   if(t.direction==='BNB'&&(d.cash_received_idr!==null||d.change_idr!==null))return false;
  }else return false;
  const entries=s.ledger_entries.filter(e=>e.tenant===t.tenant&&(e.transaction_id===t.id||e.event_id===pay.id));if(entries.length!==1)return false;
  const [entry]=entries,account=leg.method==='BANK'?'BANK_CLEARING':'CASH_PHYSICAL',dr=t.direction==='BNS'?account:'FX_SETTLEMENT_CLEARING',cr=t.direction==='BNS'?'FX_SETTLEMENT_CLEARING':account;
  return same(entry,t)&&entry.transaction_id===t.id&&entry.event_id===pay.id&&entry.kind===pay.kind&&entry.policy==='SIMULATION_CLEARING_ONLY'&&entry.at===pay.at&&Array.isArray(entry.lines)&&entry.lines.length===2&&entry.lines.some(x=>x.account===dr&&x.debit===t.total_idr&&x.credit==='0')&&entry.lines.some(x=>x.account===cr&&x.credit===t.total_idr&&x.debit==='0');
 }catch{return false}
}
function inspectEvidence(s,t){
 if(!t||s.transactions.filter(x=>x.id===t.id).length!==1||t.workflow!=='FINANCIAL_REVIEW'||t.journal!=='PENDING_POLICY'||t.payment!=='VERIFIED'||t.physical!=='HANDED_OVER'||t.review!=='APPROVED'||t.documents!=='COMPLETE_DEMO'||t.scenario!=='REVIEW'||t.representation!=='SELF'||t.import_group_id||t.tkm_active!==false||!Array.isArray(t.tkm_indicators)||t.tkm_indicators.length||!['BNS','BNB'].includes(t.direction)||!positive(t.total_idr)||!Number.isSafeInteger(t.version))return null;
 const maker=account(s,t.creator);if(!maker||maker.active!==true||maker.tenant!==t.tenant||maker.role!=='SuperAdmin'||!inScope(maker,t))return null;
 const customer=s.customers.filter(c=>c.id===t.customer_id&&c.tenant===t.tenant&&c.branch===t.branch);if(customer.length!==1||customer[0].synthetic!==true)return null;
 const shifts=s.shifts.filter(x=>x.id===t.shift_id);if(shifts.length!==1||!same(shifts[0],t)||shifts[0].operator!==t.creator)return null;
 if(!Array.isArray(t.lines)||t.lines.length!==1||!Array.isArray(t.legs)||t.legs.length!==1)return null;
 const [l]=t.lines,[leg]=t.legs;if(!positive(l.pieces)||l.subtotal_idr!==t.total_idr||!['CASH','BANK'].includes(leg.method)||leg.allocated_idr!==t.total_idr||leg.realized_idr!==t.total_idr)return null;
 if((s.correction_cases||[]).some(x=>x.tenant===t.tenant&&x.transaction_id===t.id&&x.status!=='REJECTED'))return null;
 const events=s.events.filter(e=>e.transaction_id===t.id&&e.tenant===t.tenant&&['REVIEW_DECISION','SETTLEMENT_RECORDED','PHYSICAL_RECORDED'].includes(e.kind));
 if(events.length!==3||events.some(e=>!same(e,t))||new Set(events.map(e=>e.id)).size!==3)return null;
 const review=events.find(e=>e.kind==='REVIEW_DECISION'),pay=events.find(e=>e.kind==='SETTLEMENT_RECORDED'),hand=events.find(e=>e.kind==='PHYSICAL_RECORDED');
 const reviewer=review?account(s,review.actor):null;
 if(!review||!pay||!hand||!reviewer||reviewer.active!==true||reviewer.role!=='Manager'||reviewer.tenant!==t.tenant||!inScope(reviewer,t)||review.actor===t.creator||review.data?.decision!=='APPROVE'||pay.actor!==t.creator||hand.actor!==t.creator||pay.data?.leg_id!==leg.id||pay.data?.method!==leg.method||pay.data?.amount_idr!==t.total_idr||!text(pay.data?.evidence)||!text(hand.data?.evidence)||hand.data?.direction!==t.direction)return null;
 const times=[review,pay,hand].map(e=>Date.parse(e.at));if(times.some(v=>!Number.isFinite(v))||times[0]>times[1]||times[1]>times[2])return null;
 if(!validMakerSettlement(s,t,pay))return null;
 const moves=hand.data.stock_movements;if(!Array.isArray(moves)||moves.length!==1||moves[0].rate_id!==l.rate_id||moves[0].pieces!==l.pieces||!validMovementEffect(moves[0],hand.kind,t.direction,l.pieces))return null;
 const entry=s.ledger_entries.find(e=>e.event_id===pay.id&&e.tenant===t.tenant);
 return {fingerprint:hash([t,review,pay,hand,entry]),review,pay,hand,entry};
}
function evidence(s,t){try{return inspectEvidence(s,t)}catch{return null}}
function acknowledgments(s,t){return s.events.filter(e=>e.tenant===t.tenant&&e.transaction_id===t.id&&e.kind===kind)}
// Append-only acknowledgment chain. Order is derived from predecessor links, not storage order.
// A malformed history is never treated as an empty history or eligible for a new acknowledgment.
function acknowledgmentHistory(s,t){
 const records=acknowledgments(s,t),byId=new Map(),children=new Map();let root=null;
 for(const e of records){
  if(!text(e.id)||byId.has(e.id)||!same(e,t)||!text(e.actor)||e.actor===t.creator||!Number.isSafeInteger(e.data?.version)||e.data.version<0||e.data.version>t.version||!(/^[a-f0-9]{64}$/).test(e.data?.fingerprint||'')||!text(e.data?.reason)||!text(e.data?.evidence)||!Number.isFinite(Date.parse(e.at)))return null;
  byId.set(e.id,e);const prev=e.data.previous_acknowledgment_id;
  if(prev===undefined){if(root)return null;root=e;}else{if(!text(prev)||prev===e.id||children.has(prev))return null;children.set(prev,e);}
 }
 if(!records.length)return {latest:null,count:0};if(!root)return null;
 let latest=root,count=1;while(children.has(latest.id)){const next=children.get(latest.id);if(++count>records.length||next.data.version<latest.data.version||next.data.fingerprint===latest.data.fingerprint||Date.parse(next.at)<Date.parse(latest.at))return null;latest=next;}
 return count===records.length?{latest,count}:null;
}
function matchesProof(e,t,p){return !!e&&e.data.fingerprint===p.fingerprint&&e.data.version===t.version&&Date.parse(e.at)>=Date.parse(p.hand.at)}
export function operationallyReconciled(s,t){const proof=evidence(s,t);if(!proof)return false;const history=acknowledgmentHistory(s,t);return !!history&&matchesProof(history.latest,t,proof)}
export function blocksOperatorWork(s,t){return ['DRAFT','SUBMITTED'].includes(t.workflow)||(t.workflow==='FINANCIAL_REVIEW'&&!operationallyReconciled(s,t))}
function projection(t,p){return {id:t.id,invoice_no:t.invoice_no,branch:t.branch,location:t.location,creator:t.creator,version:t.version,direction:t.direction,total_idr:t.total_idr,journal:t.journal,fingerprint:p.fingerprint,settlement_event:p.pay.id,handover_event:p.hand.id,ledger_entry:p.entry.id,method:t.legs[0].method,cash_delta:t.legs[0].method==='BANK'?'0':t.direction==='BNS'?t.total_idr:'-'+t.total_idr,stock_delta:t.direction==='BNS'?'-'+t.lines[0].pieces:t.lines[0].pieces}}
export function operationalReviewDirectory(s,u){const a=scopedActor(s,u),policy=readStagedPolicy(s,a.tenant);must(policy.roles.Manager.features.accounting!=='NONE','SCOPE_DENIED','Permission akuntansi diperlukan.',403);return {revision:policy.revision,can_review:policy.roles.Manager.features.accounting==='EDITOR'&&policy.roles.Manager.advanced['accounting.approve']===true,rows:s.transactions.filter(t=>inScope(a,t)&&t.creator!==a.id).flatMap(t=>{const p=evidence(s,t);if(!p)return [];const h=acknowledgmentHistory(s,t);if(!h||matchesProof(h.latest,t,p))return [];return [{...projection(t,p),previous_acknowledgment_id:h.latest?.id??null,acknowledgment_count:h.count}]})}}
export function recordOperationalReview(s,u,id,b){const a=scopedActor(s,u),d=operationalReviewDirectory(s,a),t=s.transactions.find(t=>t.id===id&&inScope(a,t)),row=d.rows.find(x=>x.id===id);must(t&&row,'OPERATIONAL_REVIEW_BLOCKED','Transaksi tidak memenuhi syarat rekonsiliasi.');must(evaluatePermission(readStagedPolicy(s,a.tenant),a,'accounting.approve',{record:t}).allowed,'SCOPE_DENIED','Izin approval akuntansi diperlukan.',403);
 const keys=['expected_revision','expected_version','fingerprint','reason','evidence'];if(row.previous_acknowledgment_id!==null)keys.push('previous_acknowledgment_id');must(b&&Object.keys(b).length===keys.length&&keys.every(k=>Object.hasOwn(b,k))&&text(b.reason)&&text(b.evidence),'INVALID_FIELD','Alasan, bukti dan referensi konfirmasi sebelumnya wajib sesuai antrean.',422);
 must(b.expected_revision===d.revision&&b.expected_version===row.version&&b.fingerprint===row.fingerprint&&(b.previous_acknowledgment_id??null)===row.previous_acknowledgment_id,'STALE_VERSION','Bukti atau konfirmasi sebelumnya berubah. Muat ulang.');
 const e={id:randomUUID(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,actor:a.id,kind,at:clockDate().toISOString(),data:{version:t.version,fingerprint:row.fingerprint,reason:b.reason.trim(),evidence:b.evidence.trim(),...(row.previous_acknowledgment_id!==null?{previous_acknowledgment_id:row.previous_acknowledgment_id}:{})}};
 const previous=row.previous_acknowledgment_id===null?null:s.events.find(x=>x.id===row.previous_acknowledgment_id);must(Date.parse(e.at)>=Date.parse(s.events.find(x=>x.id===row.handover_event).at)&&(!previous||Date.parse(e.at)>=Date.parse(previous.at)),'INVALID_CLOCK','Waktu review mendahului bukti atau konfirmasi sebelumnya.');s.events.push(e);return {id:e.id,transaction_id:t.id,operational_review:'ACKNOWLEDGED',journal:t.journal}}
