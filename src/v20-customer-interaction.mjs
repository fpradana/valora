import {isWorkspaceSessionFailure} from './v20-workspace-recovery.mjs';
import {optionalRanges} from './client-interaction996.mjs';
import {requiredText} from './form-validation993.mjs';

// Match the existing directory contract, without modifying filters or exposing them in URLs.
export function customerFilterErrors(filters={}){
 const errors=optionalRanges(filters,[['registered_from','registered_to'],['birth_from','birth_to'],...(filters.archived==='only'?[['archived_from','archived_to']]:[])]);
 const q=String(filters.q??'').trim();
 if(q&&q.length<3)errors.q='Masukkan minimal tiga karakter atau kosongkan pencarian.';
 for(const [key,label] of [['nationality','Kewarganegaraan'],['occupation','Pekerjaan'],['region','Wilayah']]){
  const value=filters[key]??'';if(typeof value!=='string'||value.length>80)errors[key]=`${label} maksimal 80 karakter.`;
 }
 if(filters.archived==='only'&&filters.archive_branch&&!/^[A-Za-z0-9_-]{1,40}$/.test(filters.archive_branch))errors.archive_branch='Kode cabang maksimal 40 karakter (huruf, angka, - atau _).';
 return errors;
}
// Rows are the existing scoped, active directory response; never fetch outside it.
export function mergeChoices(customers){
 const rows=(Array.isArray(customers)?customers:[]).filter(c=>c&&c.archived!==true&&typeof c.id==='string'&&c.id&&typeof c.branch==='string'&&c.branch&&typeof c.type==='string'&&c.type);
 const option=c=>[c.id,`${c.cif} · ${c.label} · ${c.branch} · ${c.type}`];
 const groupKey=c=>JSON.stringify([c.branch,c.type]);const groups=new Map(),byId=new Map();
 for(const c of rows){if(byId.has(c.id))throw Error('Daftar CIF tidak konsisten. Muat ulang sebelum penggabungan.');byId.set(c.id,c);const key=groupKey(c);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);}
 return {targets:[['','Pilih CIF target'],...rows.filter(c=>groups.get(groupKey(c)).length>1).map(option)],sources:targetId=>{const target=byId.get(targetId);return [['','Pilih CIF sumber'],...(target?groups.get(groupKey(target)).filter(c=>c.id!==target.id).map(option):[])];}};
}
export function mergeRequestFields(fld,customers){
 const {targets,sources}=mergeChoices(customers);
 if(targets.length<2)throw Error('Tidak ada pasangan CIF aktif dengan tipe dan cabang yang sama.');
 return [fld('target_id','Target dipertahankan','',targets),{...fld('source_id','Sumber diarsipkan','',[]),resetOn:['target_id'],optionsFor:v=>sources(v.target_id)},{...fld('reason','Alasan'),validate:v=>requiredText(v,'Alasan',200)}];
}
// The write is separate from the refresh. Never retry or mislabel a committed mutation.
export async function refreshAcknowledgedCustomer(reload,onReadFailure){
 try{await reload();return true}catch(e){if(isWorkspaceSessionFailure(e))throw e;onReadFailure();return false;}
}
export function mergePreviewNeedsRefresh(error){return ['STALE_MERGE_PREVIEW','MERGE_BLOCKED'].includes(error?.code);}
