import {currencyInsights,observedUsdRates} from './dashboard-insights124.mjs';
import {validDate} from './calendar.mjs';
import {monitoringDateWib,monitoringPeriod} from './monitoring-period89.mjs';
import {calendarDashboard,calendarSummary} from './dashboard-calendar122.mjs';
import {topDashboardCurrencies} from './dashboard-analytics51.mjs';
const DAY=86400000;
const ms=d=>Date.parse(d+'T00:00:00Z');
const date=n=>new Date(n).toISOString().slice(0,10);
// Percent in basis points, half-up on absolute magnitude; null if denominator zero.
export function growth123(current,previous){const a=BigInt(current),b=BigInt(previous),delta=a-b;if(!b)return {delta:String(delta),basis_points:null};const magnitude=((delta<0n?-delta:delta)*10000n+b/2n)/b;return {delta:String(delta),basis_points:String(delta<0n?-magnitude:magnitude)};}
export function scopedDashboard123(s,u,q,asOf,must){
 must(u.role==='Admin','SCOPE_DENIED','Analisis khusus hanya untuk Admin.',403);
 const anchor=monitoringDateWib(new Date(asOf)),defaults=monitoringPeriod('LAST_30',anchor);
 const from=q.from??defaults.from,to=q.to??defaults.to,branch=q.branch??'';
 must(validDate(from)&&validDate(to)&&from<=to&&to<=anchor,'INVALID_DATE','Rentang tanggal WIB tidak valid atau melebihi hari ini.');
 const length=(ms(to)-ms(from))/DAY+1;
 must(length<=30&&ms(from)-length*DAY>=ms('0001-01-01'),'INVALID_DATE','Pilih 1–30 hari dan periode pembanding yang valid.');
 const branches=s.org_branches.filter(x=>x.tenant===u.tenant&&(!u.branch||x.branch===u.branch)).map(({branch,name})=>({branch,name})).sort((a,b)=>a.branch.localeCompare(b.branch));
 must(typeof branch==='string'&&(!branch||branches.some(x=>x.branch===branch)),'NOT_FOUND','Cabang tidak tersedia dalam scope.',404);
 const records=s.transactions.filter(t=>t.tenant===u.tenant&&(!u.branch||t.branch===u.branch)&&(!u.location||t.location===u.location)&&(!branch||t.branch===branch)&&!['DRAFT','ARCHIVED'].includes(t.workflow));
 const previousRange={from:date(ms(from)-length*DAY),to:date(ms(from)-DAY)};
 const current=calendarDashboard(records,asOf,{from,to}),previous=calendarDashboard(records,asOf,previousRange);
 const summary=calendarSummary(current.days),prior=calendarSummary(previous.days);
 const complete=current.invalid_date_or_direction===0&&current.future_excluded===0&&previous.invalid_date_or_direction===0;
 return {policy:'SIMULATION_ONLY',as_of:asOf,anchor,branches,filter:{from,to,branch},previous_range:previousRange,calendar:current,summary,previous_summary:prior,growth:complete?{count:growth123(summary.count,prior.count),volume:growth123(summary.volume,prior.volume)}:null,top_currencies:topDashboardCurrencies(current.currency_days,current.days),currency_insights:currencyInsights(current,previous,summary,prior,complete,growth123),observed_usd_rates:observedUsdRates(records,from,to,complete)};
}
