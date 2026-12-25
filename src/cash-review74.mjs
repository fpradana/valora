import {randomUUID} from 'node:crypto';
import {clockDate} from './demo-clock.mjs';
import {inScope,requireThat} from './domain.mjs';
import {scopedCashLocation} from './location36.mjs';
const reviewKind='CASH_VARIANCE_REVIEWED';
export function cashReview(s,u,ref){
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses rekonsiliasi tidak tersedia.',403);
 const record=s.reconciliations.find(x=>x.id===ref&&inScope(u,x));
 requireThat(record,'NOT_FOUND','Rekonsiliasi tidak tersedia.',404);
 const e=s.events.find(e=>e.kind===reviewKind&&inScope(u,e)&&e.data?.reconciliation_id===ref);
 const linked=s.events.find(x=>x.kind==='CASH_RECOUNT_RECORDED'&&inScope(u,x)&&x.data?.reconciliation_id===ref);
 const parent=s.events.find(x=>x.kind==='CASH_RECOUNT_RECORDED'&&inScope(u,x)&&x.data?.recount_id===ref);
 const status=linked?'RECOUNT_RECORDED':BigInt(record.variance_idr)===0n?'NOT_REQUIRED':!record.actor?'LEGACY_UNATTRIBUTED':e?e.data.decision:'PENDING';
 return {id:ref,branch:record.branch,location:record.location,status,actor:record.actor||null,can_recount:status==='RECOUNT_REQUIRED'&&['Teller','Manager','Admin'].includes(u.role)&&e.actor!==u.id,parent_reconciliation_id:parent?.data.reconciliation_id||null,recount:linked?{id:linked.data.recount_id,actor:linked.actor,at:linked.at,reason:linked.data.reason}:null,can_review:status==='PENDING'&&['Manager','Admin'].includes(u.role)&&record.actor!==u.id,review:e?{actor:e.actor,at:e.at,decision:e.data.decision,reason:e.data.reason}:null};
}
export function recordCashReview(s,u,ref,b){
 requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Review hanya untuk Manager/Admin.',403);
 const state=cashReview(s,u,ref);
 requireThat(state.status==='PENDING','REVIEW_CLOSED','Catatan tidak menunggu review.',409);
 requireThat(state.can_review,'SELF_APPROVAL','Reviewer harus berbeda dari pencatat.',403);
 requireThat(b.synthetic===true,'SYNTHETIC_ONLY','Hanya simulasi.');
 requireThat(['ACKNOWLEDGED','RECOUNT_REQUIRED'].includes(b.decision),'INVALID_ENUM','Keputusan tidak valid.');
 requireThat(typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=200,'FIELD_REQUIRED','Alasan review wajib.');
 const r=s.reconciliations.find(x=>x.id===ref&&inScope(u,x));
 s.events.push({id:randomUUID(),tenant:r.tenant,branch:r.branch,location:r.location,transaction_id:null,actor:u.id,kind:reviewKind,at:clockDate().toISOString(),data:{reconciliation_id:ref,decision:b.decision,reason:b.reason.trim()}});
 return cashReview(s,u,ref);
}

// Record a new observation, not an adjustment. Link by event so the original snapshot is immutable.
export function recordCashRecount(s,u,ref,b){
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses hitung ulang tidak tersedia.',403);
 const state=cashReview(s,u,ref);
 requireThat(state.status==='RECOUNT_REQUIRED','RECOUNT_CLOSED','Tidak ada permintaan hitung ulang terbuka.',409);
 requireThat(state.can_recount,'SELF_APPROVAL','Pencatat hitung ulang harus berbeda dari reviewer.',403);
 requireThat(b.synthetic===true,'SYNTHETIC_ONLY','Hanya simulasi.');
 const old=s.reconciliations.find(x=>x.id===ref&&inScope(u,x));
 const cash=scopedCashLocation(s,u,old.location,old.branch);
 requireThat(b.expected_idr===cash.amount,'STALE_VERSION','Kas berubah. Muat ulang sebelum hitung ulang.',409);
 requireThat(typeof b.actual_idr==='string'&&/^(0|[1-9]\d{0,17})$/.test(b.actual_idr),'INVALID_NUMBER','Kas aktual harus angka bulat non-negatif.');
 requireThat(typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=200,'FIELD_REQUIRED','Alasan hitung ulang wajib.');
 const at=clockDate().toISOString(),r={id:randomUUID(),tenant:old.tenant,branch:old.branch,location:old.location,expected_idr:cash.amount,actual_idr:b.actual_idr,variance_idr:String(BigInt(b.actual_idr)-BigInt(cash.amount)),at,actor:u.id};
 s.reconciliations.push(r);
 s.events.push({id:randomUUID(),tenant:r.tenant,branch:r.branch,location:r.location,transaction_id:null,actor:u.id,kind:'CASH_RECOUNT_RECORDED',at,data:{reconciliation_id:ref,recount_id:r.id,reason:b.reason.trim(),cash_balance:{before_idr:cash.amount,after_idr:cash.amount}}});
 return {id:r.id,reconciliation:r,parent:cashReview(s,u,ref),review:cashReview(s,u,r.id)};
}
