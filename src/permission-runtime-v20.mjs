import {roleBoundaryAllows} from './permission-role-boundaries-v20.mjs';
import {validPermissionRehearsal} from './permission-pg-config-v20.mjs';
// Opt-in rehearsal; CP44 permits narrowly scoped Admin draft create/edit/submit/archive.
import {evaluatePermission,visiblePermissionFeatures,configurableRoles} from './dynamic-permissions-v20.mjs';
import {extensionRoute,extensionDecision} from './permission-route-extension-v20.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
const id='[A-Za-z0-9_-]{1,100}';
const readRoutes={dashboard:['dashboard','dashboard/role','analytics','analytics/calendar'],rates:['rates','rates/history','rates/history/directory'],stock:['stock','stock/history','stock/history/detail','stock/reconciliation/chain'],cash:['cash/accounts','cash/reconciliation/chain','cash/reconciliations'],customers:['customers'],review:['reviews'],reports:['reports'],audit:['audit']};
const routes=[...Object.entries(readRoutes).flatMap(([feature,paths])=>paths.map(path=>['GET',new RegExp('^'+path+'$'),feature+'.read'])),['GET',/^transactions(?:\/archives)?$/,'journal.read'],['GET',new RegExp(`^transactions/(${id})(?:/invoice(?:-preview)?)?$`),'journal.detail'],['POST',/^journal\/export$/,'journal.export'],['POST',/^transactions$/,'exchange.create'],['PATCH',new RegExp(`^transactions/(${id})/(?:customer|info)$`),'exchange.updateDraft'],['PUT',new RegExp(`^transactions/(${id})/(?:lines|payment-plan|documents)$`),'exchange.updateDraft'],['POST',new RegExp(`^transactions/(${id})/(?:submit|archive)$`),'exchange.submit'],['POST',new RegExp(`^transactions/(${id})/review$`),'review.decide']];
export function classifyPermissionRoute(method,path){const extra=extensionRoute(method,path);if(extra)return extra;for(const [m,re,action] of routes){if(m!==method)continue;const match=re.exec(path);if(match)return {action,recordId:match[1]??null}}return null}
export function permissionRehearsalEnabled(env=process.env){return env.VALORA_RBAC_REHEARSAL==='1'}
// PostgreSQL rehearsal uses only the canonical locked adapter, never native SQL.
export function validRehearsalConfiguration(env=process.env){return validPermissionRehearsal(env)}
export function rehearsalDecision(s,u,method,path){
 const deny=reason=>({allowed:false,reason});
 const route=classifyPermissionRoute(method,path);if(!route)return deny('ACTION_UNCLASSIFIED');
 const actor=u&&Object.hasOwn(s.accounts||{},u.id)?s.accounts[u.id]:null;
 if(!actor||actor.id!==u.id||actor.tenant!==u.tenant||actor.role!==u.role||(actor.branch??null)!==(u.branch??null)||(actor.location??null)!==(u.location??null)||actor.active!==true||!configurableRoles.includes(actor.role))return deny('IDENTITY_INVALID');
 if(!roleBoundaryAllows(actor.role,method,path))return deny('LEGACY_ROLE_REQUIRED');
 // Price mutations and price history retain their audited domain roles. Favorites are personal preferences.
 if((route.feature==='rates'||route.action.startsWith('rates.'))&&!((method==='GET'&&['rates','rates/favorites'].includes(path))||(method==='POST'&&path==='rates/favorites'))&&!['Manager','Admin'].includes(actor.role))return deny('LEGACY_ROLE_REQUIRED');
 if(route.feature==='help'&&method==='POST'&&path!=='beta/feedback'&&!['Admin','Owner'].includes(actor.role))return deny('LEGACY_ROLE_REQUIRED');
 if(route.selfRecovery)return {allowed:true,reason:'OWN_RECOVERY_ONLY'};
 let policy;try{policy=readStagedPolicy(s,actor.tenant)}catch{return deny('POLICY_UNAVAILABLE')}
 const records=route.recordId?(s.transactions||[]).filter(t=>t.id===route.recordId&&t.tenant===actor.tenant):[];
 const record=records.length===1&&(s.transactions||[]).filter(t=>t.id===route.recordId).length===1?records[0]:undefined;
 const shifts=(s.shifts||[]).filter(x=>x.tenant===actor.tenant&&x.branch===actor.branch&&x.location===actor.location&&x.status==='OPEN');
 const shift=actor.branch&&actor.location&&shifts.length===1&&shifts[0].operator===actor.id?shifts[0]:null;
 const operator=shift?{tenant:shift.tenant,branch:shift.branch,location:shift.location,shiftId:shift.id,shiftOpen:true}:undefined;
 if(actor.role==='Admin'&&['exchange.updateDraft','exchange.submit'].includes(route.action)&&(!record||!shift||record.shift_id!==shift.id))return deny('ORIGINAL_SHIFT_REQUIRED');
 if(actor.role==='Admin'&&method==='GET'&&path==='transactions/stock-advisory')return evaluatePermission(policy,actor,'exchange.create',{operator});
 if(route.compoundImport){const access=extensionDecision(policy,actor,route);if(!access.allowed)return access;return evaluatePermission(policy,actor,'exchange.create',{operator});}
 if(route.advancedExport)return evaluatePermission(policy,actor,'journal.export');
 if(route.transactionRead){if(!record||(actor.branch&&record.branch!==actor.branch)||(actor.location&&record.location!==actor.location)||(actor.role==='Teller'&&['DRAFT','ARCHIVED'].includes(record.workflow)&&record.creator!==actor.id))return deny('RECORD_REQUIRED');return extensionDecision(policy,actor,route);}
 if(route.transactionAdvanced)return evaluatePermission(policy,actor,route.action,{record});
 if(route.draftRelated){if(!record||!shift||record.shift_id!==shift.id||record.workflow!=='DRAFT')return deny('ORIGINAL_SHIFT_REQUIRED');return evaluatePermission(policy,actor,route.action,{record,operator});}
 if(route.documentRead){const docs=(s.kyc_documents||[]).filter(d=>d.id===route.recordId&&d.tenant===actor.tenant&&(!actor.branch||d.branch===actor.branch));if(docs.length!==1)return deny('RECORD_REQUIRED');return extensionDecision(policy,actor,route);}
 if(route.advanced){
  const matches=(s[route.collection]||[]).filter(x=>x.id===route.recordId&&x.tenant===actor.tenant&&(!actor.branch||x.branch===actor.branch));
  if(matches.length!==1)return deny('RECORD_REQUIRED');
  const item=matches[0],kyc=route.feature==='kyc-review';
  if(!(kyc?['Manager','Compliance']:['Manager','Admin']).includes(actor.role))return deny('LEGACY_ROLE_REQUIRED');
  // KYC is branch-scoped in the domain; correction cases are location-scoped.
  return evaluatePermission(policy,kyc?{...actor,location:null}:actor,route.action,{record:{...item,creator:item.maker}});
 }
 if(route.financial){
  if(!record||!['Teller','Manager'].includes(actor.role)|| (actor.branch&&record.branch!==actor.branch)||(actor.location&&record.location!==actor.location))return deny('FINANCIAL_SCOPE_REQUIRED');
  if(actor.role==='Teller'&&(!shift||record.shift_id!==shift.id||record.creator!==actor.id))return deny('ORIGINAL_SHIFT_REQUIRED');
  return extensionDecision(policy,actor,route);
 }
 if(actor.role==='Admin'&&method==='POST'&&(path==='shifts/open'||/^shifts\/[\w-]+\/close$/.test(path))){
  if(!actor.branch||!actor.location)return deny('OPERATOR_CONTEXT_REQUIRED');
  if(path==='shifts/open'&&policy.roles.Admin.features.exchange!=='EDITOR')return deny('ACCESS_LEVEL');
  if(path!=='shifts/open'&&(!shift||path!==`shifts/${shift.id}/close`))return deny('ORIGINAL_SHIFT_REQUIRED');
 }
 if(route.feature)return extensionDecision(policy,actor,route);
 return evaluatePermission(policy,actor,route.action,{record,operator});
}

// Capability projection adds only explicitly audited grants; no role impersonation.
export function rehearsalCapabilities(s,u,legacy){
 const a=u&&Object.hasOwn(s.accounts||{},u.id)?s.accounts[u.id]:null;
 if(!a||a.id!==u.id||a.active!==true||a.tenant!==u.tenant||a.role!==u.role||(a.branch??null)!==(u.branch??null)||(a.location??null)!==(u.location??null)||!configurableRoles.includes(a.role))return [];
 try{const permitted=visiblePermissionFeatures(readStagedPolicy(s,a.tenant),a);const result=(legacy||[]).filter(f=>permitted.includes(f));
 // Explicitly audited grants only, not arbitrary role escalation. The wizard depends on these reads.
 // Owner may read prices and non-compliance audit metadata; price mutation stays restricted.
 if(['Compliance','Owner'].includes(a.role)&&permitted.includes('rates')&&!result.includes('rates'))result.push('rates');
 if(a.role==='Owner'&&permitted.includes('audit')&&!result.includes('audit'))result.push('audit');
 if(a.role==='Admin'&&['journal','rates','customers'].every(f=>result.includes(f))&&rehearsalDecision(s,u,'POST','transactions').allowed&&!result.includes('exchange'))result.push('exchange');
 return result}catch{return []}
}

// Narrow Admin draft lifecycle grants. No role impersonation or financial settlement grant.
export function canCreateAdminDraft(s,u){return permissionRehearsalEnabled()&&u?.role==='Admin'&&rehearsalDecision(s,u,'POST','transactions').allowed}
export function canEditAdminDraft(s,u,t){return permissionRehearsalEnabled()&&u?.role==='Admin'&&rehearsalDecision(s,u,'PATCH',`transactions/${t.id}/info`).allowed}
export function canSubmitAdminDraft(s,u,t){return permissionRehearsalEnabled()&&u?.role==='Admin'&&rehearsalDecision(s,u,'POST',`transactions/${t.id}/submit`).allowed}
export function ownPermissionSnapshot(s,u,legacy){
 const actor=u&&Object.hasOwn(s.accounts||{},u.id)?s.accounts[u.id]:null;
 if(!actor||actor.id!==u.id||actor.active!==true||actor.tenant!==u.tenant||actor.role!==u.role||!configurableRoles.includes(actor.role)||(actor.branch??null)!==(u.branch??null)||(actor.location??null)!==(u.location??null))return null;
 try{const p=readStagedPolicy(s,actor.tenant);return {mode:'REHEARSAL',revision:p.revision,role:actor.role,configured:structuredClone(p.roles[actor.role]),capabilities:rehearsalCapabilities(s,u,legacy),adminDraftCreate:canCreateAdminDraft(s,u),managementEnabled:false};}catch{return null}
}

export function canManageAdminShift(s,u,path){return permissionRehearsalEnabled()&&u?.role==='Admin'&&rehearsalDecision(s,u,'POST',path).allowed;}
export function canEditAdminDraftEvidence(s,u,t){return permissionRehearsalEnabled()&&u?.role==='Admin'&&rehearsalDecision(s,u,'POST',`transactions/${t.id}/underlying-documents`).allowed;}

// Owner gains tenant-scoped price and own-favorites reads only via an explicit policy.
export function canReadOwnerRates(s,u,path){return permissionRehearsalEnabled()&&u?.role==='Owner'&&['rates','rates/favorites'].includes(path)&&rehearsalDecision(s,u,'GET',path).allowed;}

// CP64: only personal preferences and sanitized audit metadata; no price or financial authority.
export function canWriteOwnerFavorites(s,u){return permissionRehearsalEnabled()&&u?.role==='Owner'&&rehearsalDecision(s,u,'POST','rates/favorites').allowed;}
export function canReadOwnerAudit(s,u){return permissionRehearsalEnabled()&&u?.role==='Owner'&&rehearsalDecision(s,u,'GET','audit').allowed;}
