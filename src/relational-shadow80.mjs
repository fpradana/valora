import {seriesError,resetPeriodError,counterScopeError,patternError,kupvaCodeError,templateNameError} from './invoice-number9997.mjs';
// Read-only rehearsal for three additional nonfinancial collections. No storage cutover.
import {jsonEqual} from './state-codec.mjs';
import {product10Read} from './product10.mjs';
import {validDate} from './calendar.mjs';
import {invoiceTextError} from './invoice-presentation107.mjs';
import {invoiceTemplateHistory80} from './invoice-template-history80.mjs';
const base=['id','tenant','version','at'];
const dates=['application_date','kpmiu_date','license_letter_date','operation_date','expiry_date'];
const refs=['application_ref','qr_ref','kpmiu_ref','license_letter_ref','national_license_ref'];
const configs={
 bank_references:{fields:[...base,'account_ref','bank','holder','usage','active','official'],unique:r=>[r.tenant,r.account_ref],valid:r=>typeof r.active==='boolean'&&['TRANSFER','QRIS','BOTH'].includes(r.usage)&&r.official==='BLOCKED_POLICY'},
 legal_profiles:{fields:[...base,...refs,...dates,'official'],unique:r=>[r.tenant],valid:r=>r.id===r.tenant&&dates.every(k=>validDate(r[k]))&&r.official==='BLOCKED_POLICY'},
 invoice_templates:{fields:[...base,'title','footer'],unique:r=>[r.tenant,r.version],valid:()=>true}
};
const fail=()=>{throw Error('Administrative shadow verification failed; canonical storage unchanged.')};
export const shadowCollections80=Object.freeze(Object.keys(configs));
export function compareAdministrativeShadow80(canonical,typed,order){
 const reconstruct=(collection,rows,keys)=>{const c=configs[collection];if(!Array.isArray(rows)||!Array.isArray(keys))fail();const map=new Map(),unique=new Set();for(const r of rows){if(!r||Object.keys(r).length!==c.fields.length+(collection==='invoice_templates'?['series','reset_period','counter_scope','number_pattern','kupva_code','template_name','header_mode','subtitle'].filter(k=>Object.hasOwn(r,k)).length:0)||collection==='invoice_templates'&&Object.hasOwn(r,'series')&&!!seriesError(r.series)||collection==='invoice_templates'&&((Object.hasOwn(r,'reset_period')&&!!resetPeriodError(r.reset_period))||(Object.hasOwn(r,'counter_scope')&&!!counterScopeError(r.counter_scope)))||collection==='invoice_templates'&&[['number_pattern',patternError],['kupva_code',kupvaCodeError],['template_name',templateNameError],['header_mode',v=>!['CUSTOM','PROFILE'].includes(v)],['subtitle',v=>invoiceTextError(v,200)]].some(([k,fn])=>Object.hasOwn(r,k)&&!!fn(r[k]))||c.fields.some(k=>!Object.hasOwn(r,k))||c.fields.filter(k=>!['version','active'].includes(k)).some(k=>typeof r[k]!=='string'||!r[k])||!Number.isSafeInteger(r.version)||r.version<1||!Number.isFinite(Date.parse(r.at))||new Date(r.at).toISOString()!==r.at||!c.valid(r))fail();const u=JSON.stringify(c.unique(r));if(map.has(r.id)||unique.has(u))fail();map.set(r.id,r);unique.add(u)}if(map.size!==keys.length||new Set(keys).size!==keys.length||keys.some(k=>!map.has(k)))fail();return keys.map(k=>map.get(k))};
 const left={},right={},counts={};for(const collection of shadowCollections80){left[collection]=reconstruct(collection,canonical?.[collection],order?.[collection]);right[collection]=reconstruct(collection,typed?.[collection],order?.[collection]);if(!jsonEqual(left[collection],right[collection]))fail();counts[collection]=left[collection].length;}
 const tenants=[...new Set(Object.values(left).flat().map(r=>r.tenant))];let checks=0;for(const tenant of [...tenants,'__shadow_no_tenant__']){const admin={tenant,role:'Admin'};if(!jsonEqual(product10Read(left,admin,'admin/legal-bank'),product10Read(right,admin,'admin/legal-bank'))||!jsonEqual(invoiceTemplateHistory80(left.invoice_templates,tenant),invoiceTemplateHistory80(right.invoice_templates,tenant)))fail();checks+=2;for(const role of ['Teller','Manager','Owner','Compliance']){for(const s of [left,right]){let denied=false;try{product10Read(s,{tenant,role},'admin/legal-bank')}catch(e){denied=e.status===403||e.code==='SCOPE_DENIED'}if(!denied)fail()}checks++;}}
 return {status:'PASS',collections:counts,tenants:tenants.length,view_checks:checks,canonical_unchanged:true};
}
