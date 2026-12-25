// Simulation-only numbering. The global issuance watermark never decreases.
export const seriesError=v=>typeof v==='string'&&/^[A-Z0-9]{0,12}$/.test(v)?'':'Seri opsional: maksimal 12 huruf kapital atau angka.';
export const nextSequenceError=(v,current)=>typeof v==='string'&&/^[1-9][0-9]{0,14}$/.test(v)&&Number.isSafeInteger(current)&&Number(v)>current+1&&Number(v)<=current+1000001?'':'Nomor berikutnya harus lebih besar dari nomor saat ini, maksimal kenaikan 1.000.000.';
export const RESET_PERIODS=Object.freeze(['NONE','DAILY','MONTHLY','YEARLY']);
export const COUNTER_SCOPES=Object.freeze(['SHARED','DIRECTION']);
export const resetPeriodError=v=>RESET_PERIODS.includes(v)?'':'Periode reset tidak valid.';
export const counterScopeError=v=>COUNTER_SCOPES.includes(v)?'':'Scope counter tidak valid.';
// Optional custom format is confined to a disjoint DEMO namespace. SEQ is last so historic counters remain recoverable without mutable templates.
export const templateNameError=v=>typeof v==='string'&&v.length<=64&&!/[<>\x00-\x1f]/.test(v)?'':'Nama template tidak valid (maks 64 karakter).';
export const kupvaCodeError=v=>typeof v==='string'&&/^[A-Z0-9]{0,12}$/.test(v)?'':'Kode KUPVA sintetis: maksimal 12 huruf kapital atau angka.';
export function patternError(v){if(v==='')return '';if(typeof v!=='string'||v.length>80||! /^(?:[A-Z0-9]+|\{(?:KUPVA|TYPE|YYYY|MM|DD|SERIES)\})(?:[-_.](?:[A-Z0-9]+|\{(?:KUPVA|TYPE|YYYY|MM|DD|SERIES)\}))*[-_.]\{SEQ\}$/.test(v))return 'Pola maksimal 80 karakter; gunakan token yang tersedia dan akhiri dengan pemisah serta {SEQ}.';return '';}
export function renderInvoicePattern(p,direction,sequence,at){if(patternError(p.number_pattern)||kupvaCodeError(p.kupva_code)||!p.number_pattern)return null;const ms=new Date(at).getTime();if(!Number.isFinite(ms))return null;const day=new Date(ms+7*3600000).toISOString().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;const vals={KUPVA:p.kupva_code,TYPE:direction,YYYY:day.slice(0,4),MM:day.slice(5,7),DD:day.slice(8,10),SERIES:p.series,SEQ:String(sequence).padStart(6,'0')};if((p.number_pattern.includes('{KUPVA}')&&!vals.KUPVA)||(p.number_pattern.includes('{SERIES}')&&!vals.SERIES))return null;const out=p.number_pattern.replace(/\{([A-Z]+)\}/g,(_,k)=>vals[k]);return out.length<=100?out:null;}
export function invoiceNumbering(s,tenant){const t=(s.invoice_templates||[]).filter(x=>x.tenant===tenant).at(-1);return {series:t?.series??'',reset_period:t?.reset_period??'NONE',counter_scope:t?.counter_scope??'SHARED',...(t?.number_pattern!==undefined?{number_pattern:t.number_pattern}:{}),...(t?.kupva_code!==undefined?{kupva_code:t.kupva_code}:{})};}
export function invoiceSeries(s,tenant){return invoiceNumbering(s,tenant).series;}
export function usesLegacyCounter(p){return p.reset_period==='NONE'&&p.counter_scope==='SHARED';}
// Use server issuance time (WIB), not an editable transaction business date.
export function invoicePeriodKey(period,at=new Date()){if(!RESET_PERIODS.includes(period))return null;if(period==='NONE')return 'ALL';const ms=new Date(at).getTime();if(!Number.isFinite(ms))return null;const day=new Date(ms+7*3600000).toISOString().slice(0,10).replaceAll('-','');if(!/^\d{8}$/.test(day))return null;return period==='DAILY'?'D'+day:period==='MONTHLY'?'M'+day.slice(0,6):'Y'+day.slice(0,4);}
export function invoiceCandidate(s,tenant,direction,at=new Date()){
 const current=s.counter[tenant],p=invoiceNumbering(s,tenant);if(!['BNS','BNB'].includes(direction)||!Number.isSafeInteger(current)||current<0||current>=Number.MAX_SAFE_INTEGER||seriesError(p.series)||resetPeriodError(p.reset_period)||counterScopeError(p.counter_scope)||patternError(p.number_pattern??'')||kupvaCodeError(p.kupva_code??''))return null;
 const sequence=current+1;let display_sequence=sequence,invoice_no,period_key=null;
 if(usesLegacyCounter(p))invoice_no=simulationNumber(direction,sequence,p.series);
 else{
  period_key=invoicePeriodKey(p.reset_period,at);if(!period_key)return null;
  // Namespace is disjoint from all legacy numbers (at least two prefix segments).
  // Scan immutable issued numbers, not current template or count; switching series or scope cannot reuse an issued number.
  const re=new RegExp('^(BNS|BNB)-DEMO-PERIOD-'+period_key+'-(?:[A-Z0-9]{1,12}-)?([0-9]{6,16})$');const customRe=new RegExp('^(BNS|BNB)-DEMO-PATTERN-'+period_key+'-[A-Z0-9_.-]+[-_.]([0-9]{6,16})$');let max=0;
  for(const t of s.transactions){if(t.tenant!==tenant||typeof t.invoice_no!=='string')continue;const m=re.exec(t.invoice_no)||customRe.exec(t.invoice_no);if(!m||(p.counter_scope==='DIRECTION'&&m[1]!==direction))continue;const n=Number(m[2]);if(!Number.isSafeInteger(n)||n<1)return null;max=Math.max(max,n);}
  if(max>=Number.MAX_SAFE_INTEGER)return null;display_sequence=max+1;
  invoice_no=direction+'-DEMO-PERIOD-'+period_key+'-'+(p.series?p.series+'-':'')+String(display_sequence).padStart(6,'0');
 }
 if(p.number_pattern){const rendered=renderInvoicePattern(p,direction,display_sequence,at);const key=period_key??'ALL';if(!rendered)return null;invoice_no=direction+'-DEMO-PATTERN-'+key+'-'+rendered;}
 return {sequence,display_sequence,period_key,invoice_no,collision:s.transactions.some(t=>t.tenant===tenant&&t.invoice_no===invoice_no)};
}
export function simulationNumber(direction,sequence,series=''){return direction+'-DEMO-'+(series?series+'-':'')+String(sequence).padStart(6,'0');}
