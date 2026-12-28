const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.length>0;
const uint=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
const signed=x=>typeof x==='string'&&/^(0|-?[1-9]\d*)$/.test(x);
const count=x=>Number.isSafeInteger(x)&&x>=0;
const kinds=['CASH_DEPOSIT','CASH_WITHDRAW','SETTLEMENT_RECORDED','SHIFT_OPENED','SHIFT_CLOSED','CASH_RECONCILED','CASH_RECOUNT_RECORDED','CASH_VARIANCE_REVIEWED'];
const codes=['REFERENCE_MISMATCH','LEDGER_MISMATCH','INVALID_SNAPSHOT','SHIFT_MISMATCH','RECONCILIATION_MISMATCH','EVENT_ARITHMETIC','CHAIN_GAP','MISSING_MOVEMENT_EVENT','ORPHAN_LEDGER_ENTRY','SETTLEMENT_TOTAL_MISMATCH','CURRENT_MISMATCH','ACTOR_MISMATCH'];
const nullable=(v,f)=>v===null||f(v);
const unique=(xs,f)=>new Set(xs.map(f)).size===xs.length;
export function validCashChain(d){
 if(!obj(d)||d.coverage!=='RECORDED_EVENTS_ONLY'||!Array.isArray(d.positions)||!d.positions.every(p=>obj(p)&&text(p.branch)&&text(p.location)&&uint(p.current_idr)&&nullable(p.first_idr,uint)&&nullable(p.last_idr,uint)&&count(p.event_count)&&count(p.legacy_count)&&Array.isArray(p.issues)&&Array.isArray(p.events)&&p.status===(p.issues.length?'MISMATCH':p.legacy_count?'PARTIAL':p.event_count?'CHAIN_MATCH':'NO_HISTORY')))return false;
 if(!unique(d.positions,p=>JSON.stringify([p.branch,p.location])))return false;
 const ids=new Set();
 for(const p of d.positions){
  if(!p.issues.every(i=>obj(i)&&codes.includes(i.code)&&nullable(i.reference,text)&&nullable(i.expected_idr,uint)&&nullable(i.actual_idr,uint)&&(['CHAIN_GAP','CURRENT_MISMATCH'].includes(i.code)?uint(i.expected_idr)&&uint(i.actual_idr)&&i.expected_idr!==i.actual_idr:i.expected_idr===null&&i.actual_idr===null)))return false;
  let first=null,last=null,n=0,legacy=0;for(const e of p.events){
   if(!obj(e)||!text(e.id)||ids.has(e.id)||!kinds.includes(e.kind)||!text(e.at)||!Number.isFinite(Date.parse(e.at))||!text(e.actor)||!nullable(e.reference,text)||!nullable(e.before_idr,uint)||!nullable(e.after_idr,uint)||!nullable(e.delta_idr,signed)||!nullable(e.variance_idr,signed)||typeof e.legacy!=='boolean')return false;ids.add(e.id);
   const mutates=['CASH_DEPOSIT','CASH_WITHDRAW','SETTLEMENT_RECORDED'].includes(e.kind);
   if(e.legacy)legacy++;
   if(e.before_idr!==null){if(e.after_idr===null||e.delta_idr===null)return false;if(BigInt(e.after_idr)-BigInt(e.before_idr)!==BigInt(e.delta_idr)&&!p.issues.some(i=>i.code==='EVENT_ARITHMETIC'&&i.reference===e.id))return false;if(last!==null&&last!==e.before_idr&&!p.issues.some(i=>i.code==='CHAIN_GAP'&&i.reference===e.id&&i.expected_idr===last&&i.actual_idr===e.before_idr))return false;first??=e.before_idr;last=e.after_idr;n++;}
   else{if(e.after_idr!==null||e.delta_idr!==null)return false;if(mutates)last=null;}
  }
  if(p.first_idr!==first||p.last_idr!==last||p.event_count!==n||p.legacy_count<legacy)return false;
  if(last!==null&&last!==p.current_idr&&!p.issues.some(i=>i.code==='CURRENT_MISMATCH'&&i.expected_idr===last&&i.actual_idr===p.current_idr))return false;
 }
 return true;
}
