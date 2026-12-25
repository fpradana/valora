import {validDate} from './calendar.mjs';
import {monitoringDateWib,monitoringPeriod} from './monitoring-period89.mjs';
import {dashboardCurrencyDays} from './dashboard-analytics51.mjs';
// Input is already authorized and excludes drafts/archived records. No extrapolation.
export function calendarDashboard(transactions,asOf,selectedRange=null){
 const anchor=monitoringDateWib(new Date(asOf)),range=selectedRange||monitoringPeriod('LAST_30',anchor);
 if(!range)throw Error('Invalid dashboard calendar anchor');
 const length=(Date.parse(range.to+'T00:00:00Z')-Date.parse(range.from+'T00:00:00Z'))/86400000+1;
 if(!Number.isInteger(length)||length<1||length>30||!validDate(range.from)||!validDate(range.to)||range.to>anchor)throw Error('Invalid dashboard calendar range');
 const days=Array.from({length},(_,i)=>({day:new Date(Date.parse(range.from+'T00:00:00Z')+i*86400000).toISOString().slice(0,10),bns:'0',bnb:'0',count:0,bns_count:0,bnb_count:0}));
 const byDay=new Map(days.map(d=>[d.day,d])),included=[];let invalid=0,future=0;
 for(const t of transactions){
  let day=t.business_date;
  if(!day){const dt=new Date(t.created_at||'');if(Number.isFinite(dt.getTime()))day=monitoringDateWib(dt);}
  if(!validDate(day)){invalid++;continue;}
  if(day>anchor){future++;continue;}
  const row=byDay.get(day);if(!row)continue;
  if(!['BNS','BNB'].includes(t.direction)) {invalid++;continue;}
  const k=t.direction.toLowerCase();row[k]=String(BigInt(row[k])+BigInt(t.total_idr));row[k+'_count']++;row.count++;included.push({...t,business_date:day});
 }
 return {anchor,days,currency_days:dashboardCurrencyDays(included,days,asOf),invalid_date_or_direction:invalid,future_excluded:future};
}
export function calendarSummary(days){
 let bns=0n,bnb=0n,bnsCount=0,bnbCount=0,min=null,max=null,minCount=null,maxCount=null;
 for(const d of days){const volume=BigInt(d.bns)+BigInt(d.bnb);bns+=BigInt(d.bns);bnb+=BigInt(d.bnb);bnsCount+=d.bns_count;bnbCount+=d.bnb_count;
  if(!min||volume<BigInt(min.volume))min={day:d.day,volume:String(volume)};
  if(!max||volume>BigInt(max.volume))max={day:d.day,volume:String(volume)};
  if(!minCount||d.count<minCount.count)minCount={day:d.day,count:d.count};
  if(!maxCount||d.count>maxCount.count)maxCount={day:d.day,count:d.count};
 }
 const count=bnsCount+bnbCount,volume=bns+bnb;
 return {days:days.length,count,bns_count:bnsCount,bnb_count:bnbCount,bns:String(bns),bnb:String(bnb),volume:String(volume),average_count:days.length?(count/days.length).toFixed(2):null,average_idr:days.length?String((volume+BigInt(Math.floor(days.length/2)))/BigInt(days.length)):null,min,max,min_count:minCount,max_count:maxCount};
}
