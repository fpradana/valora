import {validDate} from './calendar.mjs';
import {monitoringDateWib} from './monitoring-period89.mjs';
const uint=x=>typeof x==='string'&&/^\d+$/.test(x);
const positive=x=>uint(x)&&BigInt(x)>0n;
const share=(n,d)=>d>0n?String((n*10000n+d/2n)/d):null;
const volume=x=>BigInt(x.bns)+BigInt(x.bnb);
const aggregate=rows=>{const m=new Map();for(const r of rows)m.set(r.currency,(m.get(r.currency)||0n)+volume(r));return m;};
// Denominator is all submitted IDR, not just top ten. If lines cannot reconcile, do not present shares or growth.
export function currencyInsights(current,previous,summary,prior,complete,growth){
 const now=aggregate(current.currency_days),before=aggregate(previous.currency_days),total=BigInt(summary.volume),previousTotal=BigInt(prior.volume);
 const sum=m=>[...m.values()].reduce((n,v)=>n+v,0n);
 const reconciled=cal=>{const m=new Map();for(const r of cal.currency_days){const v=volume(r);if(v<0n||!/^[A-Z]{3}$/.test(r.currency))return false;m.set(r.day,(m.get(r.day)||0n)+v);}return cal.days.every(d=>(m.get(d.day)||0n)===volume(d));};
 const currentOk=complete&&sum(now)===total&&reconciled(current);
 const comparisonOk=currentOk&&sum(before)===previousTotal&&reconciled(previous);
 const ranked=[...now].sort((a,b)=>a[1]===b[1]?a[0].localeCompare(b[0]):a[1]>b[1]?-1:1).slice(0,10);
 const top=ranked.reduce((n,[,v])=>n+v,0n),three=ranked.slice(0,3).reduce((n,[,v])=>n+v,0n);
 const daily=new Map(current.currency_days.map(r=>[r.currency+'|'+r.day,r]));
 return {basis:'SUBMITTED_IDR_BY_RECORDED_CURRENCY_LINES',total_idr:String(total),complete:currentOk,comparison_complete:comparisonOk,top3_basis_points:currentOk?share(three,total):null,other_idr:currentOk?String(total-top):null,other_basis_points:currentOk?share(total-top,total):null,rows:ranked.map(([currency,v])=>({currency,volume:String(v),share_basis_points:currentOk?share(v,total):null,previous_volume:comparisonOk?String(before.get(currency)||0n):null,growth_basis_points:comparisonOk?growth(v,before.get(currency)||0n).basis_points:null,days:current.days.map(d=>{const r=daily.get(currency+'|'+d.day);return {day:d.day,volume:r?String(volume(r)):'0'};})}))};
}
// Weighted observed transaction rate, not historical master quote or regulator rate.
// Match the calendar date rule and scope; include only USD lines of non-draft/non-archived submissions.
export function observedUsdRates(records,from,to,complete){
 const buckets={BNS:{volume:0n,idr:0n,count:0,invalid:0},BNB:{volume:0n,idr:0n,count:0,invalid:0}};
 for(const t of records){let day=t.business_date;if(!day&&Number.isFinite(Date.parse(t.created_at)))day=monitoringDateWib(new Date(t.created_at));if(!validDate(day)||day<from||day>to||!['BNS','BNB'].includes(t.direction))continue;
  const b=buckets[t.direction];let seen=false;for(const l of t.lines||[]){if(l.currency!=='USD')continue;seen=true;if(!positive(l.volume_fc)||!positive(l.rate)||!positive(l.subtotal_idr)||BigInt(l.volume_fc)*BigInt(l.rate)!==BigInt(l.subtotal_idr)){b.invalid++;continue;}b.volume+=BigInt(l.volume_fc);b.idr+=BigInt(l.subtotal_idr);}if(seen)b.count++;
 }
 return {basis:'OBSERVED_SUBMITTED_USD_LINES_WEIGHTED_IDR_PER_USD',...Object.fromEntries(Object.entries(buckets).map(([k,b])=>[k,{transactions:b.count,invalid_lines:b.invalid,volume_usd:String(b.volume),rate_idr:complete&&!b.invalid&&b.volume>0n?String((b.idr+b.volume/2n)/b.volume):null}]))};
}
