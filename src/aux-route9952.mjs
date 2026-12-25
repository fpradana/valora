// Allowlisted portable list state only; no names, CIF, receipt or file search in page URLs.
import {validDate} from './calendar.mjs';
import {validAuxDirectory} from './aux-directory9925.mjs';
const positive=(v,max,fallback)=>/^[1-9]\d{0,5}$/.test(String(v??''))&&Number(v)<=max?Number(v):fallback;
const singleton=(p,k)=>p.getAll(k).length===1?p.get(k):undefined;
const hasPrivateSearch=p=>p.getAll('q').some(v=>v.trim()!=='');
const auditSort=v=>typeof v==='string'&&/^(at|kind|actor|branch)_(asc|desc)$/.test(v)?v:'';
export function auditState(s={}){return {q:typeof s.q==='string'?s.q:'',page:positive(s.page,999999,1),limit:positive(s.limit,100,12),sort:auditSort(s.sort)}}
export function auditRouteState(search=''){const p=new URLSearchParams(search);return auditState({page:hasPrivateSearch(p)?undefined:singleton(p,'page'),limit:singleton(p,'limit'),sort:singleton(p,'sort')})}
const serialize=p=>{const s=p.toString();return s?'?'+s:''};
export function auditRouteQuery(input={}){const s=auditState(input),p=new URLSearchParams();if(!s.q.trim()&&s.page!==1)p.set('page',s.page);if(s.limit!==12)p.set('limit',s.limit);if(s.sort)p.set('sort',s.sort);return serialize(p)}
export function auditReadPath(input={}){return 'audit?'+new URLSearchParams(auditState(input))}
export function requireAuditPage(data,input){const s=auditState(input);if(!validAuxDirectory('audit',data)||data.page!==s.page||data.limit!==s.limit)throw Error('Respons halaman audit tidak sesuai. Coba muat ulang.');return data}
// This is the actual audit UI read path. The fence is checked before the GET and before commit.
export async function readScopedAuditPage(reader,api,input,checkRead){const requested=auditState(input);checkRead();const data=requireAuditPage(await reader.read(api,'audit',auditReadPath(requested)),requested);checkRead();return {data,requested}}
export function underlyingRouteState(search=''){const p=new URLSearchParams(search),a=singleton(p,'uploaded_from'),b=singleton(p,'uploaded_to');const from=validDate(a)?a:'',to=validDate(b)?b:'';return {filter:{from:from&&to&&from>to?'':from,to:from&&to&&from>to?'':to,q:''},page:hasPrivateSearch(p)?1:positive(singleton(p,'uploaded_page'),999999,1)}}
export function underlyingRouteQuery(filter={},page=1){const p=new URLSearchParams();const from=validDate(filter.from)?filter.from:'',to=validDate(filter.to)?filter.to:'';if(!(from&&to&&from>to)){if(from)p.set('uploaded_from',from);if(to)p.set('uploaded_to',to)}const n=positive(page,999999,1);if(!String(filter.q??'').trim()&&n!==1)p.set('uploaded_page',n);return serialize(p)}
export function canonicalUnderlyingQuery(search=''){const {filter,page}=underlyingRouteState(search);return underlyingRouteQuery(filter,page)}
export function supportsUnderlyingRoute(r,role,snapshotCode){return role==='Compliance'&&r?.page==='reports'&&(r.tab==='UNDERLYING'||r.entity==='snapshot'&&snapshotCode==='UNDERLYING')}
