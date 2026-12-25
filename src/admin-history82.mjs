import {DomainError} from './domain.mjs';
import {validDate} from './calendar.mjs';
import {paginate} from './pagination.mjs';
// Only field names are retained in the administrative audit; no extra identity or contact values.
const kinds=new Set(['COMPANY_PROFILE_DEMO_CHANGED','LEGAL_PROFILE_DEMO_CHANGED','BANK_REFERENCE_DEMO_CHANGED']);
export function changedMasterFields(before,after,fields){
 return fields.filter(k=>!Object.is(before?.[k]??null,after?.[k]??null));
}
export function adminMasterHistory(s,tenant){
 const all=(s.events||[]).filter(e=>e.tenant===tenant&&kinds.has(e.kind));
 return {total:all.length,rows:all.slice(-50).reverse().map(e=>({id:e.id,kind:e.kind,actor:e.actor,at:e.at,version:e.data.version,record_id:e.data.record_id??null,changed_fields:Array.isArray(e.data.changed_fields)?[...e.data.changed_fields]:null}))};
}

// Explicit directory, preserving the legacy 50-row summary contract. Dates are WIB.
export function adminHistoryDirectory(s,tenant,q={}){
 const fail=(code,message)=>{throw new DomainError(code,message,422)};
 if(Object.keys(q).some(k=>!['kind','from','to','page','limit'].includes(k)))fail('INVALID_FILTER','Filter histori tidak tersedia.');
 const {kind='',from='',to=''}=q;
 if(kind&&!kinds.has(kind))fail('INVALID_FILTER','Jenis perubahan tidak tersedia.');
 if((from&&!validDate(from))||(to&&!validDate(to))||(from&&to&&from>to))fail('INVALID_DATE','Periode histori tidak valid.');
 const all=(s.events||[]).filter(e=>{
  if(e.tenant!==tenant||!kinds.has(e.kind)||(kind&&e.kind!==kind))return false;
  if(!from&&!to)return true;
  const time=Date.parse(e.at);if(!Number.isFinite(time))return false;
  const day=new Date(time+7*3600000).toISOString().slice(0,10);
  return (!from||day>=from)&&(!to||day<=to);
 }).reverse();
 return paginate(all,{page:q.page??'1',limit:q.limit??'12'},e=>({id:e.id,kind:e.kind,actor:e.actor,at:e.at,version:e.data.version,record_id:e.data.record_id??null,changed_fields:Array.isArray(e.data.changed_fields)?[...e.data.changed_fields]:null}));
}
