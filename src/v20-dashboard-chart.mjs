import {validDate} from './calendar.mjs';
// Presentation only: never coerce missing or malformed values to zero.
const unsigned=v=>typeof v==='string'&&/^\d+$/.test(v)||typeof v==='number'&&Number.isSafeInteger(v)&&v>=0||typeof v==='bigint'&&v>=0n;
export function dashboardChartRows(rows,metric='volume'){
 if(!Array.isArray(rows)||!['volume','count'].includes(metric))return null;
 const seen=new Set();
 for(const row of rows){
  if(!row||!validDate(row.day)||seen.has(row.day)||!unsigned(row.count)||!unsigned(row.bns)||!unsigned(row.bnb))return null;
  if(metric==='count'&&(!unsigned(row.bns_count)||!unsigned(row.bnb_count)||BigInt(row.bns_count)+BigInt(row.bnb_count)!==BigInt(row.count)))return null;
  seen.add(row.day);
 }
 return rows.map(row=>metric==='count'?{...row,bns:String(row.bns_count),bnb:String(row.bnb_count)}:row);
}
// Keep the chosen business date when a window changes; otherwise show its latest available day.
export function dashboardChartSelection(rows,day){return rows.find(row=>row.day===day)??rows.at(-1)??null;}
