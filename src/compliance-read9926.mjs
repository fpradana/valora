import {isWorkspaceSessionFailure} from './v20-workspace-recovery.mjs';
import {validWatchMetadata} from './watchlist126.mjs';
import {readScopedData} from './scoped-read9923.mjs';
import {checkedScreeningContext} from './review-route9918.mjs';
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const optional=x=>x==null||typeof x==='string';
const date=x=>text(x)&&Number.isFinite(Date.parse(x));
const inSet=(x,values)=>values.includes(x);
const risk=x=>inSet(x,['LOW','MEDIUM','HIGH','UNASSESSED']);
const pep=x=>inSet(x,['UNKNOWN','YES_DEMO','NO_DEMO']);
const due=x=>inSet(x,['CDD','EDD']);
const screeningStatus=x=>inSet(x,['PENDING','NO_MATCH_DEMO','POTENTIAL_MATCH','CONFIRMED_DEMO']);
const caseType=x=>inSet(x,['THRESHOLD','TKT','TKM','EDD']);
const base=x=>obj(x)&&[x.id,x.tenant,x.branch,x.maker].every(text)&&count(x.version)&&x.version>=1&&date(x.created_at);
const rows=(a,check,key='id')=>Array.isArray(a)&&a.every(check)&&new Set(a.map(x=>x[key])).size===a.length;
const screenFields=x=>risk(x.risk)&&pep(x.pep)&&due(x.due_diligence)&&screeningStatus(x.status);
export function validComplianceWorkspace(d){
 return obj(d)&&d.policy==='SIMULATION_MANUAL_ONLY'&&
 rows(d.screenings,x=>base(x)&&[x.customer_id,x.cif,x.reason].every(text)&&optional(x.watchlist_id)&&optional(x.watchlist_label)&&optional(x.review_reason)&&screenFields(x))&&
 rows(d.watchlist,x=>base(x)&&text(x.label)&&inSet(x.category,['PEP_DEMO','SANCTIONS_DEMO','INTERNAL_DEMO'])&&x.source==='SYNTHETIC_MANUAL'&&x.status==='ACTIVE_DEMO'&&validWatchMetadata(x))&&
 rows(d.cases,x=>base(x)&&[x.customer_id,x.cif,x.indicator].every(text)&&optional(x.transaction_id)&&optional(x.reviewer)&&optional(x.review_reason)&&caseType(x.type)&&inSet(x.status,['OPEN','ESCALATED_DEMO','CLOSED_DEMO']))&&
 rows(d.rules,x=>obj(x)&&text(x.code)&&text(x.status),'code')&&['THRESHOLD','TKT','TKM'].every(code=>d.rules.some(x=>x.code===code));
}
export function validComplianceCustomers(d){return rows(d,x=>obj(x)&&[x.id,x.tenant,x.branch,x.cif,x.label,x.type].every(text)&&(x.archived===undefined||typeof x.archived==='boolean'))}
export async function readComplianceWorkspace(api,tab,signal){
 // Publish only the complete pair. Both requests share the same cancellation scope.
 const [workspace,customers]=await Promise.all([
  readScopedData(api,'compliance/workspace',signal,validComplianceWorkspace),
  tab==='rules'?Promise.resolve([]):readScopedData(api,'customers',signal,validComplianceCustomers)
 ]);
 signal.throwIfAborted();return {workspace,customers};
}
export function validScreeningContext(id,d){
 try{checkedScreeningContext(id,d)}catch{return false}
 if(!obj(d)||d.policy!=='CURRENT_CONTEXT_SIMULATION_ONLY')return false;
 const {customer:c,profile:p,documents:docs,screening:s,history:h,open_cases:cases}=d;
 return obj(c)&&[c.cif,c.label,c.type,c.branch].every(text)&&typeof c.archived==='boolean'&&
 obj(p)&&text(p.status)&&count(p.version)&&typeof p.pending==='boolean'&&text(p.identity_expiry_hint)&&typeof p.representative_recorded==='boolean'&&typeof p.beneficial_owner_recorded==='boolean'&&
 obj(docs)&&[docs.total,docs.pending,docs.verified,docs.rejected].every(count)&&docs.total===docs.pending+docs.verified+docs.rejected&&
 obj(s)&&screenFields(s)&&count(s.version)&&s.version>=1&&text(s.reason)&&optional(s.review_reason)&&date(s.created_at)&&
 count(d.history_total)&&rows(h,x=>obj(x)&&text(x.id)&&screenFields(x)&&date(x.created_at))&&h.length===Math.min(20,d.history_total)&&
 obj(cases)&&Object.entries(cases).every(([k,v])=>caseType(k)&&count(v));
}
// Once a write is acknowledged, a normal refresh error cannot make it retryable.
// Expired sessions or canceled work retain the existing session recovery behavior.
export async function refreshAcknowledgedCompliance(reload){try{await reload();return true}catch(e){if(isWorkspaceSessionFailure(e))throw e;return false}}
