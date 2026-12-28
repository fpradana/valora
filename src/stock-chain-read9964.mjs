const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.length>0;
const uint=x=>typeof x==='string'&&/^\d+$/.test(x);
const balance=x=>obj(x)&&uint(x.physical)&&uint(x.reserved)&&BigInt(x.physical)>=BigInt(x.reserved);
const count=x=>Number.isSafeInteger(x)&&x>=0;
const status=x=>['CHAIN_MATCH','NO_HISTORY','PARTIAL','MISMATCH'].includes(x);
const unique=(xs,fn)=>new Set(xs.map(fn)).size===xs.length;
const tuple=x=>JSON.stringify([x.branch,x.currency,x.face,x.grade]);
export function validInventoryChain(d){
 if(!obj(d)||d.coverage!=='RECORDED_EVENTS_ONLY'||!['SOURCE_LOCATION','SCOPED_BRANCHES'].includes(d.transfer_scope)||![d.positions,d.transfers,d.in_transit].every(Array.isArray))return false;
 if(!d.positions.every(p=>obj(p)&&[p.id,p.branch,p.location,p.currency,p.grade].every(text)&&uint(p.face)&&obj(p.current)&&count(p.event_count)&&count(p.legacy_count)&&[p.first,p.last].every(b=>b===null||balance(b))&&status(p.status)&&Array.isArray(p.issues)&&p.issues.every(i=>obj(i)&&(['INVALID_CURRENT'].includes(i.code)||(i.code==='CURRENT_MISMATCH'||i.code==='CHAIN_GAP')&&balance(i.expected)&&balance(i.actual)&&(i.code!=='CHAIN_GAP'||text(i.event_id))||i.code==='ORPHAN_TRANSFER_EVENT'&&text(i.event_id)&&text(i.transfer_id)))&&(balance(p.current)||p.issues.some(i=>i.code==='INVALID_CURRENT'))&&p.status===(p.issues.length?'MISMATCH':p.legacy_count?'PARTIAL':p.event_count?'CHAIN_MATCH':'NO_HISTORY')))return false;
 if(!d.transfers.every(t=>obj(t)&&[t.id,t.branch,t.location,t.to_location,t.transfer_status].every(text)&&[t.currency,t.grade].every(v=>v===null||text(v))&&(t.face===null||uint(t.face))&&(t.pieces===null||uint(t.pieces)&&BigInt(t.pieces)>0n)&&['CHAIN_MATCH','PARTIAL','MISMATCH'].includes(t.status)&&Array.isArray(t.issues)&&t.issues.every(i=>['TRANSFER_REFERENCE','TRANSFER_DESTINATION','DISPATCH_EVENT','UNEXPECTED_RECEIPT','RECEIPT_EVENT'].includes(i))&&(t.status==='MISMATCH')===!!t.issues.length&&(t.status==='MISMATCH'||(['RECEIVED','IN_TRANSIT'].includes(t.transfer_status)&&uint(t.pieces)&&text(t.currency)&&uint(t.face)&&text(t.grade)))))return false;
 if(!d.in_transit.every(t=>obj(t)&&[t.branch,t.currency,t.grade].every(text)&&uint(t.face)&&uint(t.pieces)&&BigInt(t.pieces)>0n)||!unique(d.positions,p=>p.id)||!unique(d.transfers,t=>t.id)||!unique(d.in_transit,tuple))return false;
 const expected=new Map();for(const t of d.transfers){if(t.transfer_status!=='IN_TRANSIT'||t.status==='MISMATCH')continue;const k=tuple(t);expected.set(k,(expected.get(k)||0n)+BigInt(t.pieces));}
 return expected.size===d.in_transit.length&&d.in_transit.every(t=>expected.get(tuple(t))===BigInt(t.pieces));
}
