import {exactInteger} from './v20-finance-presentation.mjs';
// Read-only presentation of a selected payment leg, never a balance authorization.
export function paymentPlanV20(context,amount){
 const planned=exactInteger(context?.remaining),requested=exactInteger(amount);
 if(planned===null||planned<0n)return null;
 const valid=requested!==null&&requested>0n&&requested<=planned;
 return {planned,requested:valid?requested:null,remaining:valid?planned-requested:null,valid,method:context.method,review:context.review,direction:context.direction,reference:context.reference};
}
export function currencyMasterV20(rows){
 const groups=new Map();
 for(const row of Array.isArray(rows)?rows:[]){if(typeof row?.currency!=='string'||!row.currency.trim())continue;const c=row.currency;let g=groups.get(c);if(!g){g={currency:c,faces:new Set(),grades:new Set(),branches:new Set(),count:0,active:0};groups.set(c,g)}if(row.face!=null)g.faces.add(String(row.face));if(row.grade!=null)g.grades.add(String(row.grade));if(row.branch)g.branches.add(row.branch);g.count++;if(row.active===true)g.active++;}
 return [...groups.values()].sort((a,b)=>a.currency.localeCompare(b.currency)).map(g=>({...g,faces:[...g.faces].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),grades:[...g.grades].sort(),branches:[...g.branches].sort()}));
}
export function reportCategoryV20(d){return d?.type==='aml'?'Review terbatas':['UKA_STOCK','RATES'].includes(d?.code)?'Inventaris':['SUMMARY','CONSOLIDATED'].includes(d?.code)?'Agregat':'Detail';}
