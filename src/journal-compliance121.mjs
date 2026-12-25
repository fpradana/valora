// Internal synthetic filters; absence of a recorded case is not a compliance clearance.
import {DomainError} from './domain.mjs';
import {customerMonitoring} from './customer-monitor109.mjs';
import {journalComplianceRoles,journalComplianceEnums,journalComplianceRequested} from './journal-compliance-view121.mjs';
export function journalComplianceFilter(s,u,path,q,rows){
 if(!journalComplianceRequested(q))return rows;
 if(!journalComplianceRoles.includes(u.role))throw new DomainError('SCOPE_DENIED','Filter compliance hanya untuk Manager dan Compliance.',403);
 if(path!=='transactions')throw new DomainError('INVALID_QUERY','Filter compliance hanya untuk transaksi aktif.',422);
 for(const [k,values] of Object.entries(journalComplianceEnums))if(q[k]!==undefined&&q[k]!==''&&!values.includes(q[k]))throw new DomainError('INVALID_FIELD','Filter compliance '+k+' tidak valid.',422);
 const tx=new Map(rows.map(t=>[t.id,t]));const cases=new Map();
 for(const c of s.aml_cases||[]){const t=tx.get(c.transaction_id);if(!t||!t.customer_id||c.tenant!==t.tenant||c.branch!==t.branch||c.customer_id!==t.customer_id||c.policy!=='MANUAL_SIMULATION_ONLY'||!['THRESHOLD','TKT','TKM'].includes(c.type)||!['OPEN','ESCALATED_DEMO','CLOSED_DEMO'].includes(c.status))continue;const set=cases.get(t.id)||new Set();set.add(c.type);cases.set(t.id,set);}
 const ids=new Set(rows.map(t=>t.customer_id));const customers=(s.customers||[]).filter(c=>ids.has(c.id)&&c.tenant===u.tenant&&(!u.branch||c.branch===u.branch));const byId=new Map(customers.map(c=>[c.id,c]));const monitor=customerMonitoring(s,u,customers);
 return rows.filter(t=>{const c=byId.get(t.customer_id);const m=c&&c.branch===t.branch?monitor.get(c.id):null;for(const k of ['screening','pep','risk'])if(q[k]&&(m?.[k]||'NOT_RECORDED')!==q[k])return false;for(const k of ['threshold','tkt','tkm']){if(!q[k])continue;const yes=!!cases.get(t.id)?.has(k.toUpperCase())||(k==='tkm'&&t.tkm_active===true);if((q[k]==='RECORDED')!==yes)return false;}return true;});
}
