// Read-only internal analytics. Dates represent active business days, not a calendar interval.
// All monetary aggregation uses integer rupiah; no rates, profit or regulatory inference.
export function dashboardCurrencyDays(transactions, days, fallbackAt) {
 const allowed=new Set(days.map(d=>d.day)), groups=new Map();
 for(const t of transactions){
  const day=t.business_date||new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(t.created_at||fallbackAt));
  if(!allowed.has(day))continue;
  const perTx=new Map();
  for(const line of t.lines||[]){if(!line.currency)continue;perTx.set(line.currency,(perTx.get(line.currency)||0n)+BigInt(line.subtotal_idr));}
  for(const [currency,volume] of perTx){const key=day+'|'+currency;let row=groups.get(key);if(!row){row={day,currency,count:0,bns:0n,bnb:0n};groups.set(key,row)}row.count++;row[t.direction.toLowerCase()]+=volume;}
 }
 return [...groups.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.currency.localeCompare(b.currency)).map(x=>({...x,bns:String(x.bns),bnb:String(x.bnb)}));
}
export function topDashboardCurrencies(currencyDays,days){
 const selected=new Set(days.map(x=>x.day)), groups=new Map();
 for(const x of currencyDays||[]){if(!selected.has(x.day))continue;let row=groups.get(x.currency);if(!row){row={currency:x.currency,count:0,bns:0n,bnb:0n};groups.set(x.currency,row)}row.count+=x.count;row.bns+=BigInt(x.bns);row.bnb+=BigInt(x.bnb);}
 return [...groups.values()].sort((a,b)=>{const av=a.bns+a.bnb,bv=b.bns+b.bnb;return av===bv?a.currency.localeCompare(b.currency):av>bv?-1:1}).slice(0,10).map(x=>({...x,bns:String(x.bns),bnb:String(x.bnb),volume:String(x.bns+x.bnb)}));
}
