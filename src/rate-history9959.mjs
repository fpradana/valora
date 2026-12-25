import {stockHistoryDay} from './stock-history54.mjs';
import {isReadDirectory} from './scoped-read9923.mjs';
import {validDate} from './calendar.mjs';
const str=x=>typeof x==='string'&&x.trim().length>0;
const positive=x=>typeof x==='string'&&/^[1-9]\d{0,17}$/.test(x);
const timestamp=x=>str(x)&&Number.isFinite(Date.parse(x));
const version=x=>Number.isSafeInteger(x)&&x>=1;
const price=x=>x&&positive(x.buy)&&positive(x.sell)&&BigInt(x.sell)>=BigInt(x.buy)&&version(x.version);
export const validRateContext=x=>!!x&&typeof x.currency==='string'&&/^[A-Z]{3}$/.test(x.currency)&&positive(x.face)&&typeof x.grade==='string'&&/^[A-Z0-9]{1,8}$/.test(x.grade)&&positive(x.quote_unit);
// A missing legacy snapshot is not evidence of historical denomination or effective time.
export function rateEventContext(event,master){
 const context=event.data?.rate_context;
 if(context!==undefined){if(!validRateContext(context)||!timestamp(context.effective_at)||Date.parse(context.effective_at)>Date.parse(event.at))return {currency:null,face:null,grade:null,quote_unit:null,effective_at:null,context_source:'UNAVAILABLE'};
 return {currency:context.currency,face:context.face,grade:context.grade,quote_unit:context.quote_unit,effective_at:context.effective_at,context_source:'EVENT'};}
 if(master&&master.tenant===event.tenant&&master.branch===event.branch&&validRateContext(master))return {currency:master.currency,face:master.face,grade:master.grade,quote_unit:master.quote_unit,effective_at:null,context_source:'CURRENT_MASTER'};
 return {currency:null,face:null,grade:null,quote_unit:null,effective_at:null,context_source:'UNAVAILABLE'};
}
export function rateDelta(row){return {buy:String(BigInt(row.next.buy)-BigInt(row.previous.buy)),sell:String(BigInt(row.next.sell)-BigInt(row.previous.sell)),spreadBefore:String(BigInt(row.previous.sell)-BigInt(row.previous.buy)),spreadAfter:String(BigInt(row.next.sell)-BigInt(row.next.buy))};}
export function validRateHistoryRow(x){
 if(!x||(x.batch_id!==undefined&&!str(x.batch_id))||![x.id,x.rate_id,x.branch,x.actor,x.reason].every(str)||!timestamp(x.at)||!price(x.previous)||!price(x.next)||x.next.version!==x.previous.version+1)return false;
 if(x.context_source==='EVENT')return validRateContext(x)&&timestamp(x.effective_at)&&Date.parse(x.effective_at)<=Date.parse(x.at);
 if(x.context_source==='CURRENT_MASTER')return validRateContext(x)&&x.effective_at===null;
 return x.context_source==='UNAVAILABLE'&&['currency','face','grade','quote_unit','effective_at'].every(k=>x[k]===null);
}
export function validRateHistoryPage(data,filter={},page=1,limit=12,scopeBranch=''){
 if(!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(limit)||limit<1||limit>100||!isReadDirectory(data)||data.page!==page||data.limit!==limit||data.pages!==Math.ceil(data.total/limit)||data.items.length!==Math.min(limit,Math.max(0,data.total-(page-1)*limit))||new Set(data.items.map(x=>x?.id)).size!==data.items.length)return false;
 if((filter.from&&!validDate(filter.from))||(filter.to&&!validDate(filter.to))||(filter.from&&filter.to&&filter.from>filter.to))return false;
 return data.items.every(x=>validRateHistoryRow(x)&&(!scopeBranch||x.branch===scopeBranch)&&(!filter.branch||x.branch===filter.branch)&&(!filter.currency||x.currency===filter.currency)&&(!filter.rate_id||x.rate_id===filter.rate_id)&&(!filter.from||stockHistoryDay(x.at)>=filter.from)&&(!filter.to||stockHistoryDay(x.at)<=filter.to));
}
