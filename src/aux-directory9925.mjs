import {validRateHistoryRow} from './rate-history9959.mjs';
import {isReadDirectory} from './scoped-read9923.mjs';
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.length>0;
const int=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>record(x)&&str(x.id);
const unique=rows=>new Set(rows.map(x=>x.id)).size===rows.length;
const baseReview=x=>id(x)&&str(x.maker)&&str(x.status)&&int(x.version);
const profile=x=>record(x)&&Object.entries(x).every(([k,v])=>k==='related_parties'?Array.isArray(v)&&v.every(r=>record(r)&&[r.kind,r.reference,r.relationship].every(str)):v==null||['string','number','boolean'].includes(typeof v));
// The server permits an out-of-range page after a list shrinks. Preserve its
// empty page so the user can navigate back to page one instead of retry looping.
export function validAuxDirectory(page,data){
 if(page==='kyc-review')return record(data)&&['requests','documents','merges'].every(k=>Array.isArray(data[k])&&data[k].every(baseReview)&&unique(data[k]))&&data.requests.every(x=>str(x.cif)&&int(x.base_version)&&profile(x.profile)&&(x.current_profile==null||profile(x.current_profile)))&&data.documents.every(x=>str(x.cif)&&str(x.type))&&data.merges.every(x=>[x.target_id,x.source_id,x.target_cif,x.source_cif,x.reason].every(str));
 if(!['audit','rate-history'].includes(page)||!isReadDirectory(data)||!Number.isSafeInteger(data.limit)||data.limit<1||data.limit>100||data.pages!==Math.ceil(data.total/data.limit)||data.items.length!==Math.min(data.limit,Math.max(0,data.total-(data.page-1)*data.limit))||!data.items.every(id)||!unique(data.items))return false;
 if(page==='audit')return data.items.every(x=>str(x.kind)&&str(x.actor)&&str(x.at)&&Number.isFinite(Date.parse(x.at))&&!('data' in x));
 return data.items.every(validRateHistoryRow);
}
export function auxiliaryEmpty(page,filters={}){
 const filtered=Object.values(filters).some(v=>v!=null&&String(v).trim()!=='');
 return filtered?{title:'Tidak ada hasil pencarian',sub:'Ubah atau reset filter untuk menampilkan data lainnya.'}:{title:page==='audit'?'Belum ada event audit':'Belum ada perubahan kurs tercatat',sub:'Tidak ada data yang tersedia dalam cakupan akun Anda.'};
}
