import {financeReadValidators} from './finance-read9927.mjs';
export const rateStockAllowed=role=>['Teller','Manager','Admin'].includes(role);
export const initialRateFilters=()=>({currency:'',branch:'',price:'',stock:'',low:false});
// Stock uses the existing authorized GET; do not broaden branch or teller-location scope.
export function validRateStock(rows,rates,user){
 if(!rateStockAllowed(user?.role)||!financeReadValidators.stock(rows))return false;
 const master=new Map(rates.map(r=>[r.id,r]));
 const keys=new Set();
 for(const x of rows){const r=master.get(x.rate_id),key=JSON.stringify([x.branch,x.location,x.rate_id]);
  if(!r||x.tenant!==user.tenant||r.tenant!==user.tenant||x.branch!==r.branch||(user.branch&&x.branch!==user.branch)||(user.location&&x.location!==user.location)||x.currency!==r.currency||x.face!==r.face||x.grade!==r.grade||keys.has(key))return false;
  keys.add(key);
 }
 return true;
}
export function rateStockSummary(stock){
 const groups=new Map();
 for(const x of stock){const a=groups.get(x.rate_id)||{physical:0n,reserved:0n,available:0n,positions:0,low:false,rows:[]};
  a.physical+=BigInt(x.physical);a.reserved+=BigInt(x.reserved);a.available+=BigInt(x.available);a.positions++;a.low||=BigInt(x.available)<BigInt(x.minimum);a.rows.push(x);groups.set(x.rate_id,a);
 }
 return groups;
}
export function filterRateRows(rates,{query='',favorites=[],favOnly=false,filters=initialRateFilters(),stock=null}={}){
 const search=query.trim().toLowerCase(),fav=new Set(favorites.filter(f=>f.active).map(f=>f.currency));
 return rates.filter(r=>{const a=stock?.get(r.id);return (!favOnly||fav.has(r.currency))&&(!search||[r.currency,r.grade,r.face,r.branch].join(' ').toLowerCase().includes(search))&&(!filters.currency||r.currency===filters.currency)&&(!filters.branch||r.branch===filters.branch)&&(!filters.price||(filters.price==='ACTIVE'?r.active:filters.price==='INACTIVE'&&!r.active))&&(!filters.stock||(filters.stock==='UNKNOWN'?stock!==null&&!a:!!a&&(filters.stock==='AVAILABLE'?a.available>0n:filters.stock==='EMPTY'&&a.available===0n)))&&(!filters.low||!!a?.low)});
}
export function rateCurrencyDetail(rates,branch,currency){return rates.filter(r=>r.branch===branch&&r.currency===currency)}
