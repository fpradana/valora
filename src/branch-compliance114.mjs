import {branchHistory} from './branch-history71.mjs';
import {inScope} from './domain.mjs';
import {BRANCH_CASE_BASIS} from './branch-compliance-read114.mjs';
const types=['THRESHOLD','TKT'];
const active=t=>!['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow);
export function branchCaseSummary(s,u,q={}){
 const scope=branchHistory({org_branches:s.org_branches,transactions:[]},u,q);
 const selected=new Set(scope.branch_rows.map(r=>r.branch));
 const f=scope.filter;
 const tx=new Map(s.transactions.filter(t=>inScope(u,t)&&selected.has(t.branch)&&t.business_date>=f.from&&t.business_date<=f.to&&['BNS','BNB'].includes(t.direction)&&(!f.direction||t.direction===f.direction)&&active(t)).map(t=>[t.id,t]));
 const groups=new Map(scope.branch_rows.map(r=>[r.branch,Object.fromEntries(types.map(type=>[type,{cases:new Set(),open:new Set(),customers:new Set(),transactions:new Map()}]))]));
 for(const c of s.aml_cases||[]){const t=tx.get(c.transaction_id);if(!t||!types.includes(c.type)||c.tenant!==t.tenant||c.branch!==t.branch||!c.customer_id||c.customer_id!==t.customer_id||c.policy!=='MANUAL_SIMULATION_ONLY'||!['OPEN','ESCALATED_DEMO','CLOSED_DEMO'].includes(c.status))continue;const g=groups.get(t.branch)[c.type];g.cases.add(c.id);if(c.status!=='CLOSED_DEMO')g.open.add(c.id);g.customers.add(c.customer_id);g.transactions.set(t.id,t.total_idr);}
 const project=g=>({case_count:g.cases.size,open_case_count:g.open.size,customer_count:g.customers.size,transaction_count:g.transactions.size,linked_idr:String([...g.transactions.values()].reduce((a,v)=>a+BigInt(v),0n))});
 return {filter:f,basis:BRANCH_CASE_BASIS,rows:scope.branch_rows.map(r=>({branch:r.branch,name:r.name,...Object.fromEntries(types.map(type=>[type.toLowerCase(),project(groups.get(r.branch)[type])]))}))};
}
