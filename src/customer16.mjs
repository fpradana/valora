// Scoped directory. Legacy unpaged array callers (wizard, merge, compliance) remain compatible.
import {monitoringRoles,monitoringFilters,monitoringRequested,customerMonitoring} from './customer-monitor109.mjs';
import {validDate} from './calendar.mjs';
import {DomainError} from './domain.mjs';
import {pageParams,paginate} from './pagination.mjs';
const need=(ok,msg)=>{if(!ok)throw new DomainError('INVALID_CUSTOMER_FILTER',msg,422)};
const statusSet=['','NOT_EVALUATED','VERIFIED_DEMO','PENDING'];
export function customerDirectory(s,u,q={}){
 const monitor=monitoringRequested(q);
 const eligibility=q.eligibility??'';need(['','SELECTABLE_DEMO','ARCHIVED'].includes(eligibility),'Filter kelayakan operasional tidak valid.');
 if(eligibility&&!monitoringRoles.includes(u.role))throw new DomainError('SCOPE_DENIED','Filter kelayakan tidak tersedia untuk role ini.',403);
 if(monitor&&!monitoringRoles.includes(u.role))throw new DomainError('SCOPE_DENIED','Monitoring CIF tidak tersedia untuk role ini.',403);
 need(q.monitoring===undefined||['','1'].includes(q.monitoring),'Parameter monitoring tidak valid.');
 for(const [k,values] of Object.entries(monitoringFilters))need(q[k]===undefined||q[k]===''||values.includes(q[k]),'Filter monitoring tidak valid: '+k);
 const search=String(q.q||'').trim().toLowerCase();
 const from=q.registered_from||'',to=q.registered_to||'';need((!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to),'Periode registrasi tidak valid.');
 const af=q.archived_from??'',at=q.archived_to??'',branch=q.archive_branch??'';need(typeof branch==='string'&&(!branch||/^[A-Za-z0-9_-]{1,40}$/.test(branch)),'Kode cabang arsip tidak valid.');need((!af||validDate(af))&&(!at||validDate(at))&&(!af||!at||af<=at),'Periode arsip tidak valid.');need(!(af||at||branch)||q.archived==='only','Filter arsip hanya untuk daftar arsip.');
 const archiveMatches=c=>{if(branch&&c.branch!==branch)return false;if(!af&&!at)return true;if(!c.archived||!c.archived_at||!Number.isFinite(Date.parse(c.archived_at)))return false;const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(c.archived_at));return (!af||day>=af)&&(!at||day<=at);};
 const registered=c=>{if(!from&&!to)return true;if(!c.created_at||!Number.isFinite(Date.parse(c.created_at)))return false;const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(c.created_at));return (!from||day>=from)&&(!to||day<=to);};
 if(search&&search.length<3)throw new DomainError('SEARCH_TOO_SHORT','Masukkan minimal tiga karakter.',422);
 need(!q.type||['Perorangan','Badan usaha','KUPVA','Bank','Yayasan'].includes(q.type),'Jenis nasabah tidak valid.');
 need(q.archived===undefined||['','true','false','only'].includes(q.archived),'Status arsip tidak valid.');
 need(statusSet.includes(q.kyc||''),'Status KYC tidak valid.');
 const profileFilters=['nationality','occupation','region'].map(k=>{const v=q[k]??'';need(typeof v==='string'&&v.length<=80,'Filter profil tidak valid.');return [k,v.trim().toLowerCase()]});
 const birthFrom=q.birth_from??'',birthTo=q.birth_to??'';need((!birthFrom||typeof birthFrom==='string'&&validDate(birthFrom))&&(!birthTo||typeof birthTo==='string'&&validDate(birthTo))&&(!birthFrom||!birthTo||birthFrom<=birthTo),'Periode kelahiran tidak valid.');
 const docs=q.document_status??'';need(['','NO_RECORD','REVIEW_PENDING','VERIFIED_ONLY','HAS_REJECTION'].includes(docs),'Status dokumen tidak valid.');
 const order=q.sort||'default';need(['default','cif_asc','cif_desc','label_asc','label_desc','type_asc','type_desc','branch_asc','branch_desc'].includes(order),'Urutan nasabah tidak valid.');
 const scoped=x=>x.tenant===u.tenant&&(!u.branch||x.branch===u.branch);
 const verified=new Set((s.kyc_profiles||[]).filter(scoped).map(x=>x.customer_id)),pending=new Set((s.kyc_requests||[]).filter(x=>scoped(x)&&x.status==='PENDING').map(x=>x.customer_id));
 const profileMap=new Map((s.kyc_profiles||[]).filter(scoped).map(x=>[x.customer_id,x.profile||{}]));
 const matchesProfile=c=>profileFilters.every(([k,v])=>!v||String(profileMap.get(c.id)?.[k]||'').trim().toLowerCase().includes(v));
 const docMap=new Map();if(docs)for(const d of s.kyc_documents||[]){if(!scoped(d))continue;const flags=docMap.get(d.customer_id)||new Set();flags.add(d.status);docMap.set(d.customer_id,flags);}
 const matchesDocs=c=>{if(!docs)return true;const flags=docMap.get(c.id);if(docs==='NO_RECORD')return !flags?.size;if(docs==='REVIEW_PENDING')return !!flags?.has('RECORDED_DEMO');if(docs==='HAS_REJECTION')return !!flags?.has('REJECTED');return flags?.size===1&&flags.has('VERIFIED_DEMO');};
 const matchesBirth=c=>{if(!birthFrom&&!birthTo)return true;const d=profileMap.get(c.id)?.birth_date;return c.type==='Perorangan'&&validDate(d)&&(!birthFrom||d>=birthFrom)&&(!birthTo||d<=birthTo);};
 const status=c=>pending.has(c.id)?'PENDING':verified.has(c.id)?'VERIFIED_DEMO':'NOT_EVALUATED';
 let rows=s.customers.filter(c=>scoped(c)&&(!eligibility||(eligibility==='ARCHIVED'?!!c.archived:!c.archived))&&archiveMatches(c)&&registered(c)&&matchesProfile(c)&&matchesBirth(c)&&matchesDocs(c)&&(q.archived==='only'?!!c.archived:q.archived==='true'||!c.archived)&&(!q.type||c.type===q.type)&&(!search||[c.label,c.cif].some(x=>x.toLowerCase().includes(search)))&&(!q.kyc||status(c)===q.kyc));
 const indicators=monitor?customerMonitoring(s,u,rows):null;
 if(monitor)rows=rows.filter(c=>Object.keys(monitoringFilters).every(k=>!q[k]||indicators.get(c.id)[k]===q[k]));
 if(order!=='default'){const [key,dir]=order.split('_');rows.sort((a,b)=>(dir==='asc'?1:-1)*(String(a[key]||'').localeCompare(String(b[key]||''),'id',{numeric:true,sensitivity:'base'})||a.cif.localeCompare(b.cif)||a.id.localeCompare(b.id)));}
 const p=pageParams(q);if(!p)return rows;
 const page=Math.min(p.page,Math.max(1,Math.ceil(rows.length/p.limit)));
 return {...paginate(rows,{page,limit:p.limit},c=>({...c,kyc_status:status(c),kyc_pending:pending.has(c.id),...(monitor?{monitoring:indicators.get(c.id)}:{})})),sort:order,summary:{total:rows.length,verified:rows.filter(c=>status(c)==='VERIFIED_DEMO').length,pending:rows.filter(c=>status(c)==='PENDING').length,not_evaluated:rows.filter(c=>status(c)==='NOT_EVALUATED').length,...(monitor?{monitoring:{active:rows.filter(c=>!c.archived).length,screening_pending:rows.filter(c=>indicators.get(c.id).screening==='PENDING').length,high_risk:rows.filter(c=>indicators.get(c.id).risk==='HIGH').length,document_review_needed:rows.filter(c=>indicators.get(c.id).document_review_needed).length}}:{})}};
}
