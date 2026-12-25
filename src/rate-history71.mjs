import {rateEventContext} from './rate-history9959.mjs';
import {inScope,requireThat} from './domain.mjs';import {validDate} from './calendar.mjs';import {paginate} from './pagination.mjs';import {stockHistoryDay} from './stock-history54.mjs';
export function rateHistoryDirectory(s,u,q={}){
 requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses histori kurs tidak tersedia.',403);
 const {rate_id='',branch='',currency='',from='',to=''}=q;
 requireThat((!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to),'INVALID_DATE','Periode histori kurs tidak valid.');
 requireThat(!currency||/^[A-Z]{3}$/.test(currency),'INVALID_ENUM','Kode valuta tidak valid.');
 requireThat(!branch||s.org_branches.some(b=>b.tenant===u.tenant&&b.branch===branch&&(!u.branch||u.branch===branch)),'SCOPE_DENIED','Cabang histori kurs tidak tersedia.',403);
 const rates=new Map(s.rates.filter(r=>r.tenant===u.tenant&&(!u.branch||r.branch===u.branch)).map(r=>[r.id,r]));
 requireThat(!rate_id||rates.has(rate_id),'NOT_FOUND','Pecahan tidak tersedia.',404);
 const result=s.events.filter(e=>inScope(u,e)&&e.kind==='RATE_CHANGED'&&(!branch||e.branch===branch)&&(!rate_id||e.data.rate_id===rate_id)&&(!from||stockHistoryDay(e.at)>=from)&&(!to||stockHistoryDay(e.at)<=to)).reverse().map(e=>{const r=rates.get(e.data.rate_id);return {id:e.id,rate_id:e.data.rate_id,branch:e.branch,...rateEventContext(e,r),at:e.at,actor:e.actor,previous:structuredClone(e.data.previous),next:structuredClone(e.data.next),reason:e.data.reason,...(e.data.batch_id?{batch_id:e.data.batch_id}:{})}}).filter(e=>!currency||e.currency===currency);
 return paginate(result,q);
}
