// CP60: tenant-wide aggregate operational visibility; no record data or financial writes.
import {DomainError} from './domain.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
const statuses=['DRAFT','SUBMITTED','FINANCIAL_REVIEW','ARCHIVED','CANCELLED','REJECTED'];
export function operationalOverview(s,actor,now=Date.now()){
 const a=typeof actor?.id==='string'&&Object.hasOwn(s.accounts||{},actor.id)?s.accounts[actor.id]:null;
 if(!a||a.id!==actor.id||a.tenant!==actor.tenant||a.role!=='SuperAdmin'||a.active!==true||a.governance_enabled!==true||a.branch!=null||a.location!=null)throw new DomainError('SCOPE_DENIED','Akses governance diperlukan.',403);
 const policy=readStagedPolicy(s,a.tenant);
 const scoped=key=>{const rows=s[key]??[];if(!Array.isArray(rows))throw new DomainError('DATA_UNAVAILABLE','Ringkasan operasional tidak tersedia.',503);return rows.filter(x=>x?.tenant===a.tenant);};
 const transactions=scoped('transactions'),shifts=scoped('shifts');
 const workflow=Object.fromEntries(statuses.map(k=>[k,0]));workflow.OTHER=0;
 for(const t of transactions)workflow[statuses.includes(t.workflow)?t.workflow:'OTHER']++;
 return {tenant:a.tenant,revision:policy.revision,scope:'AGGREGATE_READ_ONLY',as_of:new Date(now).toISOString(),counts:{transactions:transactions.length,open_shifts:shifts.filter(x=>x.status==='OPEN').length,customers:scoped('customers').length,active_branches:scoped('org_branches').filter(x=>x.active===true).length,active_locations:scoped('org_locations').filter(x=>x.active===true).length},workflow};
}
