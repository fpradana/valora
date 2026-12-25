// Presentation boundary: accept only scoped, balanced simulation ledger records.
const text=x=>typeof x==='string'&&x.trim().length>0;
const uint=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
const stamp=x=>text(x)&&Number.isFinite(Date.parse(x));
const identity=x=>x&&typeof x==='object'&&[x.id,x.tenant,x.branch,x.location].every(text);
const unique=(rows,key)=>new Set(rows.map(key)).size===rows.length;
export function validLedgerEntries(rows){return Array.isArray(rows)&&rows.every(x=>identity(x)&&text(x.event_id)&&text(x.kind)&&stamp(x.at)&&x.policy==='SIMULATION_CLEARING_ONLY'&&Array.isArray(x.lines)&&x.lines.length>=2&&x.lines.every(l=>l&&text(l.account)&&uint(l.debit)&&uint(l.credit)&&(l.debit==='0'||l.credit==='0'))&&x.lines.reduce((a,l)=>a+BigInt(l.debit)-BigInt(l.credit),0n)===0n)&&unique(rows,x=>x.id)&&unique(rows,x=>x.event_id)}
export function validCorrectionCases(rows){return Array.isArray(rows)&&rows.every(x=>identity(x)&&[x.transaction_id,x.reason,x.evidence,x.maker].every(text)&&stamp(x.at)&&['REQUESTED','APPROVED_PENDING_POLICY','REJECTED'].includes(x.status)&&(x.status==='REQUESTED'||(text(x.reviewer)&&x.reviewer!==x.maker&&text(x.review_reason)&&stamp(x.reviewed_at))))&&unique(rows,x=>x.id)}
