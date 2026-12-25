import {requiredText} from './form-validation993.mjs';

// Client-side validation of the existing admin/workspace contract only.
// Server still owns tenant-wide uniqueness, scope, authorization and versions.
export function activeBranchChoices(branches){
 return [['','Pilih cabang'],...branches.filter(b=>b.active===true).map(b=>[b.branch,`${b.branch} · ${b.name}`])];
}
export function organizationCodeError(value,label,existing=[]){
 if(typeof value!=='string'||! /^[A-Z0-9_-]{2,12}$/.test(value))return `${label} harus 2–12 karakter (huruf kapital, angka, - atau _).`;
 return existing.includes(value)?`${label} sudah digunakan pada data yang tersedia.`:'';
}
export function adminTextFields(fields){
 return fields.map(f=>{
  if(f.validate||f.options||f.optionsFor)return f;
  if(f.name==='reason')return {...f,validate:v=>requiredText(v,f.label,160)};
  if(f.name==='name')return {...f,validate:v=>requiredText(v,f.label,80)};
  return f;
 });
}
// The expected version lives in the original modal closure, so a stale version
// cannot be fixed by simply editing fields or re-submitting the same dialog.
export const requiresFreshAdminRecord=error=>error?.code==='STALE_VERSION';
