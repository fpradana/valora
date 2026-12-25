export const BRANCH_CASE_BASIS='MANUAL_SIMULATION_CASES_LINKED_TO_ACTIVE_TRANSACTIONS_BY_BUSINESS_DATE';
const types=['THRESHOLD','TKT'];
const fields=['case_count','open_case_count','customer_count','transaction_count'];
export function validBranchCaseSummary(data,history){
 if(!data||!history||data.basis!==BRANCH_CASE_BASIS||!data.filter||!['from','to','branch','direction'].every(k=>data.filter[k]===history.filter[k])||!Array.isArray(data.rows)||data.rows.length!==history.branch_rows.length)return false;
 const expected=new Map(history.branch_rows.map(r=>[r.branch,r]));
 return new Set(data.rows.map(r=>r?.branch)).size===expected.size&&data.rows.every(r=>{const e=expected.get(r?.branch);return !!e&&r.name===e.name&&types.every(type=>{const v=r[type.toLowerCase()];return v&&fields.every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)&&v.open_case_count<=v.case_count&&v.customer_count<=v.transaction_count&&v.transaction_count<=v.case_count&&v.transaction_count<=e.count&&typeof v.linked_idr==='string'&&/^\d+$/.test(v.linked_idr)&&BigInt(v.linked_idr)<=BigInt(e.submitted_idr)&&(v.transaction_count>0||v.linked_idr==='0'&&v.case_count===0&&v.customer_count===0);});});
}
