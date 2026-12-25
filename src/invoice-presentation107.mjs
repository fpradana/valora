import {invoiceCandidate,seriesError,resetPeriodError,counterScopeError,patternError,kupvaCodeError,templateNameError,renderInvoicePattern} from './invoice-number9997.mjs';
export const DEFAULT_INVOICE=Object.freeze({version:0,title:'NOTA SIMULASI',footer:'Data sintetis · bukan bukti transaksi riil'});
export const invoiceTextError=(v,max=80)=>typeof v==='string'&&v.length<=max&&!/[<>\x00-\x1f\x7f]/.test(v)?'':`Gunakan teks biasa, maksimal ${max} karakter.`;
const safe=(v,max)=>typeof v==='string'&&v.trim()&&!invoiceTextError(v,max)?v.trim():'';
export function resolveInvoicePresentation(template,company){const t={...(template||DEFAULT_INVOICE)};if(t.header_mode==='PROFILE')t.title=safe(company?.company_name,200)||DEFAULT_INVOICE.title;if(Object.hasOwn(t,'subtitle')&&!t.subtitle)t.subtitle=[safe(company?.company_profile?.address,200),safe(company?.company_profile?.phone_ref,80)].filter(Boolean).join(' / ');return t;}
export function currentInvoicePresentation(s,tenant){return resolveInvoicePresentation((s.invoice_templates||[]).filter(t=>t.tenant===tenant).at(-1),(s.tenant_settings||[]).find(t=>t.tenant===tenant)||{company_name:'VALORA Demo'});}
// Example only: never read or reserve the live counter. Shared scope shows consecutive examples.
export function exampleInvoicePresentation(v,company,at=new Date()){
 const errors=[invoiceTextError(v.title),invoiceTextError(v.subtitle,200),invoiceTextError(v.footer,200),seriesError(v.series),resetPeriodError(v.reset_period),counterScopeError(v.counter_scope),patternError(v.number_pattern),kupvaCodeError(v.kupva_code),templateNameError(v.template_name)];
 if(errors.some(Boolean)||!v.footer.trim()||(v.number_pattern&&!renderInvoicePattern(v,'BNS',Number.MAX_SAFE_INTEGER,at)))return null;
 const t={...v,title:v.title.trim()||DEFAULT_INVOICE.title,header_mode:v.title.trim()?'CUSTOM':'PROFILE',subtitle:v.subtitle.trim()};const s={invoice_templates:[{...t,tenant:'example'}],counter:{example:0},transactions:[]};const a=invoiceCandidate(s,'example','BNS',at);if(!a)return null;if(v.counter_scope==='SHARED'){s.counter.example=1;s.transactions.push({tenant:'example',invoice_no:a.invoice_no});}const b=invoiceCandidate(s,'example','BNB',at);if(!b)return null;return {template:resolveInvoicePresentation(t,company),bns:a.invoice_no,bnb:b.invoice_no};
}
