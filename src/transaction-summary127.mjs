// Scoped summary: operational realization is not accounting approval.
const realized=t=>t.workflow==='FINANCIAL_REVIEW'&&t.payment==='VERIFIED'&&t.physical==='HANDED_OVER';
export function transactionSummary127(rows){
 const result={bns:0,bnb:0,operational_realized:0,operational_realized_idr:'0'};let sum=0n;
 for(const t of rows){if(t.direction==='BNS')result.bns++;if(t.direction==='BNB')result.bnb++;if(realized(t)){result.operational_realized++;sum+=BigInt(t.total_idr)}}
 result.operational_realized_idr=String(sum);return result;
}
// Constant SQL, no user interpolation. Used only after authorization/filter CTE.
const condition="payload->>'workflow'='FINANCIAL_REVIEW' AND payload->>'payment'='VERIFIED' AND payload->>'physical'='HANDED_OVER'";
export const summarySql127=`count(*) FILTER(WHERE payload->>'direction'='BNS')::int AS bns,count(*) FILTER(WHERE payload->>'direction'='BNB')::int AS bnb,count(*) FILTER(WHERE ${condition})::int AS operational_realized,COALESCE(sum((payload->>'total_idr')::numeric) FILTER(WHERE ${condition}),0)::text AS operational_realized_idr`;
export const summaryFields127=a=>({bns:a.bns,bnb:a.bnb,operational_realized:a.operational_realized,operational_realized_idr:a.operational_realized_idr});
const uint=v=>typeof v==='string'&&/^\d+$/.test(v)?BigInt(v):typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?BigInt(v):null;
// Never combine foreign units. Weighted snapshot rate rounded half-up to two decimals using integer arithmetic.
export function transactionDetail127(t){
 const groups=new Map(),lines=[];let invalid=false,sum=0n;
 for(const l of t.lines||[]){const face=uint(l.face),pieces=uint(l.pieces),rate=uint(l.rate),subtotal=uint(l.subtotal_idr),volume=l.volume_fc==null?(face===null||pieces===null?null:face*pieces):uint(l.volume_fc);
  const ok=typeof l.currency==='string'&&/^[A-Z]{3}$/.test(l.currency)&&face!==null&&pieces!==null&&rate!==null&&subtotal!==null&&volume!==null&&volume>0n&&volume===face*pieces&&subtotal===volume*rate;
  lines.push({volume_fc:volume===null?null:String(volume),consistent:ok});if(!ok){invalid=true;continue;}
  const g=groups.get(l.currency)||{currency:l.currency,volume:0n,idr:0n,weighted:0n,count:0};g.volume+=volume;g.idr+=subtotal;g.weighted+=volume*rate;g.count++;groups.set(l.currency,g);sum+=subtotal;
 }
 const total=uint(t.total_idr),consistent=!invalid&&total!==null&&sum===total;
 return {lines,line_count:lines.length,consistent,currencies:invalid?[]:[...groups.values()].sort((a,b)=>a.currency.localeCompare(b.currency)).map(g=>{const r=(g.weighted*100n+g.volume/2n)/g.volume;return {currency:g.currency,volume_fc:String(g.volume),subtotal_idr:String(g.idr),average_rate:`${r/100n}.${String(r%100n).padStart(2,'0')}`,line_count:g.count}})};
}
