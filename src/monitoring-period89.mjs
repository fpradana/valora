import {validDate} from './calendar.mjs';
export const MONITORING_PERIODS=[['CUSTOM','Rentang khusus'],['TODAY','Hari ini'],['YESTERDAY','Kemarin'],['THIS_WEEK','Minggu ini'],['LAST_7','7 hari terakhir'],['LAST_WEEK','Minggu lalu'],['LAST_30','30 hari terakhir'],['THIS_MONTH','Bulan ini']];
export function monitoringDateWib(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(now)}
// Dates are calendar labels, not instants. UTC arithmetic deliberately avoids DST and host timezone.
export function monitoringPeriod(preset,anchor){
 if(!validDate(anchor)||!MONITORING_PERIODS.some(([p])=>p===preset)||preset==='CUSTOM')return null;
 const ms=Date.parse(anchor+'T00:00:00Z'),day=86400000,monday=ms-((new Date(ms).getUTCDay()+6)%7)*day;
 const fmt=x=>new Date(x).toISOString().slice(0,10);
 let from=anchor,to=anchor;
 switch(preset){case 'YESTERDAY':from=to=fmt(ms-day);break;case 'THIS_WEEK':from=fmt(monday);break;case 'LAST_7':from=fmt(ms-6*day);break;case 'LAST_WEEK':from=fmt(monday-7*day);to=fmt(monday-day);break;case 'LAST_30':from=fmt(ms-29*day);break;case 'THIS_MONTH':from=anchor.slice(0,7)+'-01';break;}
 return validDate(from)&&validDate(to)&&from<=to?{from,to}:null;
}
export function monitoringRanks(rows,field){
 if(!['count','submitted_idr'].includes(field))throw Error('Invalid monitoring ranking');
 const amount=r=>BigInt(r[field]);
 const sorted=[...rows].filter(r=>amount(r)>0n).sort((a,b)=>amount(a)>amount(b)?-1:amount(a)<amount(b)?1:(a.branch<b.branch?-1:a.branch>b.branch?1:0)).slice(0,10);
 const max=sorted.length?amount(sorted[0]):1n;
 return sorted.map(r=>({...r,bar_pct:Number(amount(r)*10000n/max)/100}));
}
