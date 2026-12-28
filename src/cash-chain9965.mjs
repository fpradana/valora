import {inScope,requireThat} from './domain.mjs';
const key=x=>JSON.stringify([x.tenant,x.branch,x.location]);
const uint=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
const signed=x=>typeof x==='string'&&/^(0|-?[1-9]\d*)$/.test(x);
const same=(a,b)=>a&&b&&key(a)===key(b);
const cashKinds=new Set(['CASH_DEPOSIT','CASH_WITHDRAW','SETTLEMENT_RECORDED','SHIFT_OPENED','SHIFT_CLOSED','CASH_RECONCILED','CASH_RECOUNT_RECORDED','CASH_VARIANCE_REVIEWED']);
export function cashChain(s,u){
 requireThat(['Teller','Manager','Admin'].includes(u?.role),'SCOPE_DENIED','Akses rantai kas tidak tersedia.',403);
 const positions=new Map(),scoped=xs=>(xs||[]).filter(x=>inScope(u,x));
 const invalid=msg=>requireThat(false,'CASH_HISTORY_INVALID',msg,409);
 for(const c of scoped(s.cash)){if(positions.has(key(c))||!uint(c.amount))invalid('Posisi kas tidak valid.');positions.set(key(c),{branch:c.branch,location:c.location,current_idr:c.amount,first_idr:null,last_idr:null,event_count:0,legacy_count:0,events:[],issues:[]});}
 const index=xs=>{const m=new Map();for(const x of scoped(xs)){if(typeof x.id!=='string'||!x.id||m.has(x.id))invalid('Referensi histori kas duplikat atau tidak valid.');m.set(x.id,x);}return m;};
 const movements=index(s.cash_movements),shifts=index(s.shifts),recons=index(s.reconciliations),txs=index(s.transactions);
 const ledger=new Map();for(const l of scoped(s.ledger_entries)){const a=ledger.get(l.event_id)||[];a.push(l);ledger.set(l.event_id,a);}
 const seen=new Set(),refs=new Set(),legTotals=new Map(),activeShifts=new Map();
 const issue=(p,code,reference,expected_idr=null,actual_idr=null)=>p.issues.push({code,reference:reference||null,expected_idr,actual_idr});
 function link(p,e,r,tag,ref){const k=JSON.stringify([tag,ref]);if(!same(e,r)||refs.has(k)){issue(p,'REFERENCE_MISMATCH',e.id);return false;}refs.add(k);return true;}
 function checkLedger(p,e,delta,debitAccount,creditAccount){
  const a=ledger.get(e.id)||[],l=a[0],lines=l?.lines,amount=delta<0n?-delta:delta;
  if(a.length!==1||!same(e,l)||l.kind!==e.kind||(l.transaction_id??null)!==(e.transaction_id??null)||l.policy!=='SIMULATION_CLEARING_ONLY'||!Array.isArray(lines)||lines.length!==2||!lines.every(x=>uint(x.debit)&&uint(x.credit))){issue(p,'LEDGER_MISMATCH',e.id);return;}
  let net=0n,dr=0n,cr=0n,cashCount=0;
  for(const x of lines){dr+=BigInt(x.debit);cr+=BigInt(x.credit);if(x.account==='CASH_PHYSICAL'){cashCount++;net+=BigInt(x.debit)-BigInt(x.credit);}}
  const debit=lines.filter(x=>x.account===debitAccount&&x.debit===String(amount)&&x.credit==='0');
  const credit=lines.filter(x=>x.account===creditAccount&&x.debit==='0'&&x.credit===String(amount));
  if(cashCount!==1||net!==delta||dr!==cr||dr!==amount||debit.length!==1||credit.length!==1||debitAccount===creditAccount)issue(p,'LEDGER_MISMATCH',e.id);
 }
 for(const e of scoped(s.events)){
  if(!cashKinds.has(e.kind))continue;
  const d=e.data||{};if(e.kind==='SETTLEMENT_RECORDED'&&d.method!=='CASH'){
   const t=txs.get(e.transaction_id),l=t?.legs?.find(x=>x.id===d.leg_id);if(d.cash_balance===undefined&&same(e,t)&&l?.method==='BANK'&&d.method==='BANK')continue;
   // A missing or contradictory method must not silently discard a potential cash event.
  }
  if(typeof e.id!=='string'||!e.id||seen.has(e.id))invalid('ID event kas duplikat atau tidak valid.');seen.add(e.id);
  const p=positions.get(key(e));if(!p)invalid('Lokasi event kas tidak memiliki posisi.');
  if(typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||typeof e.actor!=='string'||!e.actor)invalid('Metadata event kas tidak valid.');
  const actor=s.accounts?.[e.actor],allowedActorRoles=e.kind==='CASH_DEPOSIT'||e.kind==='CASH_WITHDRAW'?['Manager','Admin']:e.kind==='SETTLEMENT_RECORDED'?['Teller','Manager']:e.kind==='SHIFT_OPENED'?['Teller']:e.kind==='SHIFT_CLOSED'?['Teller','Manager']:e.kind==='CASH_VARIANCE_REVIEWED'?['Manager','Admin']:['Teller','Manager','Admin'];
  if(!actor||actor.id!==e.actor||actor.active!==true||!allowedActorRoles.includes(actor.role)||!inScope(actor,e))issue(p,'ACTOR_MISMATCH',e.id);
  let before=null,after=null,delta=0n,mutates=false,ref=null,legacy=false,variance=null;
  if(e.kind==='CASH_DEPOSIT'||e.kind==='CASH_WITHDRAW'){
   mutates=true;ref=d.movement_id;const r=movements.get(ref);const direction=e.kind==='CASH_DEPOSIT'?'DEPOSIT':'WITHDRAW';
   if(link(p,e,r,'movement',ref)){
    if(r.direction!==direction||r.actor!==e.actor||!uint(r.amount_idr)||BigInt(r.amount_idr)===0n||!uint(r.before_idr)||!uint(r.after_idr))issue(p,'REFERENCE_MISMATCH',e.id);
    else{before=r.before_idr;after=r.after_idr;delta=BigInt(r.amount_idr)*(direction==='DEPOSIT'?1n:-1n);checkLedger(p,e,delta,direction==='DEPOSIT'?'CASH_PHYSICAL':'INTERNAL_FUNDING_CLEARING',direction==='DEPOSIT'?'INTERNAL_FUNDING_CLEARING':'CASH_PHYSICAL');}
   }
  }else if(e.kind==='SETTLEMENT_RECORDED'){
   mutates=true;ref=e.transaction_id;const t=txs.get(ref),l=t?.legs?.find(x=>x.id===d.leg_id);
   if(!same(e,t)||!l||l.method!=='CASH'||d.method!=='CASH'||['DRAFT','ARCHIVED'].includes(t.workflow)||!['BNS','BNB'].includes(t.direction)||!uint(d.amount_idr)||BigInt(d.amount_idr)===0n){issue(p,'REFERENCE_MISMATCH',e.id);}
   else{delta=BigInt(d.amount_idr)*(t.direction==='BNS'?1n:-1n);const k=JSON.stringify([t.id,l.id]);legTotals.set(k,(legTotals.get(k)||0n)+BigInt(d.amount_idr));checkLedger(p,e,delta,t.direction==='BNS'?'CASH_PHYSICAL':'FX_SETTLEMENT_CLEARING',t.direction==='BNS'?'FX_SETTLEMENT_CLEARING':'CASH_PHYSICAL');if(t.direction==='BNS'&&(!uint(d.cash_received_idr)||!uint(d.change_idr)||BigInt(d.cash_received_idr)-BigInt(d.change_idr)!==BigInt(d.amount_idr)))issue(p,'EVENT_ARITHMETIC',e.id);if(d.cash_balance===undefined)legacy=true;else if(!uint(d.cash_balance?.before_idr)||!uint(d.cash_balance?.after_idr))issue(p,'INVALID_SNAPSHOT',e.id);else{before=d.cash_balance.before_idr;after=d.cash_balance.after_idr;}}
  }else if(e.kind==='SHIFT_OPENED'||e.kind==='SHIFT_CLOSED'){
   ref=d.shift_id;if(!ref){legacy=true;}else{const r=shifts.get(ref),opening=e.kind==='SHIFT_OPENED';if(link(p,e,r,e.kind,ref)){
    const amount=opening?r.opening_idr:r.closing_idr;
    if(!uint(amount)||(opening&&(r.operator!==e.actor||r.opened_at!==e.at||!inScope(s.accounts?.[e.actor],e)))||(!opening&&(r.status!=='CLOSED'||r.closed_at!==e.at||(e.actor!==r.operator&&!(s.accounts?.[e.actor]?.role==='Manager'&&inScope(s.accounts[e.actor],e))))))issue(p,'SHIFT_MISMATCH',e.id);
    else{before=after=amount;if(opening){if(activeShifts.has(key(e)))issue(p,'SHIFT_MISMATCH',e.id);activeShifts.set(key(e),ref);}else{if(activeShifts.get(key(e))!==ref){if(refs.has(JSON.stringify(['SHIFT_OPENED',ref])))issue(p,'SHIFT_MISMATCH',e.id);else legacy=true;}activeShifts.delete(key(e));}}
   }}
  }else if(e.kind==='CASH_VARIANCE_REVIEWED'){
   ref=d.reconciliation_id;const r=recons.get(ref);
   if(link(p,e,r,'review',ref)){if(!['ACKNOWLEDGED','RECOUNT_REQUIRED'].includes(d.decision)||r.actor===e.actor||!signed(r.variance_idr)||BigInt(r.variance_idr)===0n||typeof d.reason!=='string'||!d.reason.trim()||Date.parse(e.at)<Date.parse(r.at))issue(p,'RECONCILIATION_MISMATCH',e.id);}
  }else{
   ref=e.kind==='CASH_RECONCILED'?d.reconciliation_id:d.recount_id;const r=recons.get(ref);
   if(link(p,e,r,'reconciliation',ref)){
    if(!uint(r.expected_idr)||!uint(r.actual_idr)||!signed(r.variance_idr)||BigInt(r.actual_idr)-BigInt(r.expected_idr)!==BigInt(r.variance_idr)||r.actor!==e.actor||r.at!==e.at)issue(p,'RECONCILIATION_MISMATCH',e.id);
    else{before=after=r.expected_idr;variance=r.variance_idr;}
   }
  }
  if(d.cash_balance!==undefined){const b=d.cash_balance;if(!uint(b?.before_idr)||!uint(b?.after_idr)||b.before_idr!==before||b.after_idr!==after)issue(p,'INVALID_SNAPSHOT',e.id);}
  if(legacy)p.legacy_count++;
  if(before!==null&&after!==null){if(BigInt(after)-BigInt(before)!==delta)issue(p,'EVENT_ARITHMETIC',e.id);if(p.last_idr!==null&&p.last_idr!==before)issue(p,'CHAIN_GAP',e.id,p.last_idr,before);p.first_idr??=before;p.last_idr=after;p.event_count++;}
  else if(mutates)p.last_idr=null; // unverified cash changes break the chain; observations do not
  p.events.push({id:e.id,kind:e.kind,at:e.at,actor:e.actor,reference:typeof ref==='string'?ref:null,before_idr:before,after_idr:after,delta_idr:before===null?null:String(delta),variance_idr:variance,legacy});
 }
 for(const r of movements.values()){const p=positions.get(key(r));if(!p)invalid('Posisi mutasi tidak ditemukan.');if(!refs.has(JSON.stringify(['movement',r.id])))issue(p,'MISSING_MOVEMENT_EVENT',r.id);}
 for(const l of scoped(s.ledger_entries)){const cashRelevant=['CASH_DEPOSIT','CASH_WITHDRAW'].includes(l.kind)||(l.kind==='SETTLEMENT_RECORDED'&&Array.isArray(l.lines)&&l.lines.some(x=>x.account==='CASH_PHYSICAL'));if(!cashRelevant||seen.has(l.event_id))continue;const p=positions.get(key(l));if(!p)invalid('Posisi ledger kas tidak ditemukan.');issue(p,'ORPHAN_LEDGER_ENTRY',l.id);}
 for(const r of recons.values()){const p=positions.get(key(r));if(!p)invalid('Posisi rekonsiliasi tidak ditemukan.');if(!refs.has(JSON.stringify(['reconciliation',r.id])))p.legacy_count++;}
 for(const r of shifts.values()){const p=positions.get(key(r));if(!p)invalid('Posisi shift tidak ditemukan.');if(!refs.has(JSON.stringify(['SHIFT_OPENED',r.id])))p.legacy_count++;if(r.status==='CLOSED'&&!refs.has(JSON.stringify(['SHIFT_CLOSED',r.id])))p.legacy_count++;if(r.status==='OPEN'&&refs.has(JSON.stringify(['SHIFT_CLOSED',r.id])))issue(p,'SHIFT_MISMATCH',r.id);}
 for(const t of txs.values())if(!['DRAFT','ARCHIVED'].includes(t.workflow))for(const l of t.legs||[]){if(l.method!=='CASH')continue;const p=positions.get(key(t));if(!p)invalid('Posisi settlement tidak ditemukan.');const total=legTotals.get(JSON.stringify([t.id,l.id]))||0n;if(!uint(l.realized_idr)||BigInt(l.realized_idr)!==total)issue(p,'SETTLEMENT_TOTAL_MISMATCH',t.id);}
 for(const p of positions.values()){if(p.last_idr!==null&&p.last_idr!==p.current_idr)issue(p,'CURRENT_MISMATCH',null,p.last_idr,p.current_idr);p.status=p.issues.length?'MISMATCH':p.legacy_count?'PARTIAL':p.event_count?'CHAIN_MATCH':'NO_HISTORY';}
 return {coverage:'RECORDED_EVENTS_ONLY',positions:[...positions.values()]};
}
