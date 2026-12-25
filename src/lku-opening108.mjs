// Reconstruct branch physical FC from recorded snapshots, not draft inputs or current balances alone.
import {inScope} from './domain.mjs';
import {scopedInventoryChain} from './stock-chain9964.mjs';
import {clockDate} from './demo-clock.mjs';
const movementKinds=new Set(['SUBMITTED','SUBMISSION_CANCELLED','REVIEW_DECISION','PHYSICAL_RECORDED','STOCK_ADJUSTED','STOCK_OPENING_IMPORTED','STOCK_TRANSFER_DISPATCHED','STOCK_TRANSFER_RECEIVED']);
const digits=x=>typeof x==='string'&&/^\d+$/.test(x);
export function lkuOpening(s,u,month,currencies){
 const cutoff=Date.parse(month+'-01T00:00:00+07:00'), now=clockDate().getTime();
 const unavailable=reason=>currencies.map(currency=>({currency,status:reason,amount:null,positions:0}));
 if(!Number.isFinite(cutoff)||cutoff>now)return unavailable('FUTURE_PERIOD');
 const positions=s.stock.filter(p=>inScope(u,p));
 let chain;try{chain=scopedInventoryChain(s,u)}catch(e){if(e.code==='STOCK_HISTORY_INVALID'||e instanceof SyntaxError||e instanceof RangeError)return unavailable('INVALID_HISTORY');throw e;}
 const states=new Map(chain.positions.map(p=>[p.id,p]));
 const history=new Map(positions.map(p=>[p.id,{lastTime:-Infinity,anchor:null,bad:false}]));
 const events=s.events.filter(e=>inScope(u,e)&&movementKinds.has(e.kind));
 const transferTimes=new Map();
 for(const e of events){const t=Date.parse(e.at);const ms=e.data?.stock_movements;
  if(e.kind.startsWith('STOCK_TRANSFER_')){const id=e.data?.transfer_id;const a=transferTimes.get(id)||{};a[e.kind==='STOCK_TRANSFER_DISPATCHED'?'out':'in']=t;transferTimes.set(id,a);}
  for(const m of Array.isArray(ms)?ms:[]){const h=history.get(m.stock_id);if(!h)continue;
   if(!Number.isFinite(t)||t>now||t<h.lastTime)h.bad=true;
   h.lastTime=t;if(t<cutoff)h.anchor=m.after.physical;
  }
 }
 // A branch transfer crossing midnight is excluded from physical-at-locations. Do not guess its LKU treatment.
 const ambiguous=new Set();let unknownTransfer=false;
 for(const t of chain.transfers){const times=transferTimes.get(t.id)||{};const invalid=t.status!=='CHAIN_MATCH'||!Number.isFinite(times.out)||times.out>now||(t.transfer_status==='RECEIVED'&&(!Number.isFinite(times.in)||times.in<times.out||times.in>now));
  if(invalid||(times.out<cutoff&&(!Number.isFinite(times.in)||times.in>=cutoff))){if(t.currency)ambiguous.add(t.currency);else unknownTransfer=true;}
 }
 return currencies.map(currency=>{const ps=positions.filter(p=>p.currency===currency);const no=status=>({currency,status,amount:null,positions:ps.length});
  if(!ps.length)return no('NO_POSITIONS');
  if(unknownTransfer||ambiguous.has(currency))return no('TRANSFER_UNRESOLVED');
  if(new Set(ps.map(p=>p.id)).size!==ps.length||ps.some(p=>!digits(p.face)||BigInt(p.face)<=0n||history.get(p.id)?.bad||states.get(p.id)?.status==='MISMATCH'))return no('INVALID_HISTORY');
  if(ps.some(p=>states.get(p.id)?.status!=='CHAIN_MATCH'||history.get(p.id)?.anchor===null))return no('INCOMPLETE_HISTORY');
  const amount=String(ps.reduce((n,p)=>n+BigInt(p.face)*BigInt(history.get(p.id).anchor),0n));
  return {currency,status:'RECORDED_CHAIN',amount,positions:ps.length};
 });
}
