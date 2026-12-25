// Optional synthetic metadata. Legacy records have no inferred identity or source.
import {validDate} from './calendar.mjs';
export const watchSubjects=['PERSON_DEMO','ORGANIZATION_DEMO'];
export const watchIdentityTypes=['NIK_DEMO','PASSPORT_DEMO','OTHER_DEMO'];
const keys=['subject','alias','nationality','birth_place','birth_date','identity_type','identity_ref'];
export function normalizeWatchMetadata(b,today,fail){
 const out={};
 const check=(ok,code,message)=>{if(!ok)fail(code,message)};
 check(Object.keys(b).every(k=>['synthetic','branch','label','category',...keys].includes(k)),'INVALID_FIELD','Field watchlist tidak didukung.');
 for(const key of keys){const raw=b[key];if(raw===undefined||raw==='')continue;
  check(typeof raw==='string'&&raw.trim()&&raw.length<=80&&!/[0-9]{8,}/.test(raw),'INVALID_FIELD','Metadata sintetis tidak valid: '+key+'.');out[key]=raw.trim();}
 check(!out.subject||watchSubjects.includes(out.subject),'INVALID_ENUM','Subjek tidak valid.');
 check(!out.birth_date||validDate(out.birth_date)&&out.birth_date<=today,'INVALID_DATE','Tanggal lahir sintetis tidak valid.');
 check(!(out.birth_date||out.birth_place)||out.subject==='PERSON_DEMO','INVALID_FIELD','Data lahir hanya untuk subjek perorangan sintetis.');
 check(!out.identity_type||watchIdentityTypes.includes(out.identity_type),'INVALID_ENUM','Jenis identitas tidak valid.');
 check(!!out.identity_type===!!out.identity_ref,'INVALID_FIELD','Jenis dan referensi identitas harus diisi bersama.');
 check(!out.identity_ref||/^DEMO-[A-Za-z0-9-]{3,34}$/.test(out.identity_ref),'SYNTHETIC_ID_REQUIRED','Gunakan referensi DEMO-..., bukan identitas asli.');
 return out;
}
export function validWatchMetadata(row){
 try{const data=Object.fromEntries(keys.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));const normalized=normalizeWatchMetadata(data,'9999-12-31',()=>{throw Error('invalid')});return Object.keys(data).every(k=>data[k]===normalized[k]);}catch{return false;}
}
export function watchlistMatches(x,f={}){
 const q=String(f.q??'').trim().toLowerCase(),nat=String(f.nationality??'').trim().toLowerCase(),place=String(f.birth_place??'').trim().toLowerCase();
 return ['category','branch','subject','identity_type'].every(k=>!f[k]||x[k]===f[k])&&(!f.version||String(x.version)===String(f.version))&&(!nat||String(x.nationality||'').toLowerCase().includes(nat))&&(!place||String(x.birth_place||'').toLowerCase().includes(place))&&(!f.birth_from&&!f.birth_to||!!x.birth_date&&(!f.birth_from||x.birth_date>=f.birth_from)&&(!f.birth_to||x.birth_date<=f.birth_to))&&(!q||[x.label,x.alias,x.branch,x.identity_ref].some(v=>String(v??'').toLowerCase().includes(q)));
}
