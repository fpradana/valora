import {validDate} from './calendar.mjs';
const dateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
export function stockHistoryDay(value){if(!value||!Number.isFinite(Date.parse(value)))return '';return dateFormat.format(new Date(value));}
export function validStockHistoryPeriod(from='',to=''){return (!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to);}
export function filterStockHistoryRows(rows,{branch='',location='',currency='',label='',from='',to=''}={}){
 if(!validStockHistoryPeriod(from,to))return [];
 return rows.filter(x=>{if((branch&&x.branch!==branch)||(location&&x.location!==location)||(currency&&x.currency!==currency)||(label&&x.label!==label))return false;if(!from&&!to)return true;const day=stockHistoryDay(x.at);return !!day&&(!from||day>=from)&&(!to||day<=to)});
}
