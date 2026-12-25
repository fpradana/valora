import {requiredText} from './form-validation993.mjs';

// UI checks mirror the existing synthetic-only compliance contract, not legal eligibility.
export function kycDemoReferenceError(value,label,max=40){
 const text=requiredText(value,label,max);
 if(text)return text;
 return new RegExp('^DEMO-[A-Za-z0-9-]{3,'+(max-6)+'}$').test(value.trim())?'':'Gunakan referensi DEMO-..., bukan nomor identitas asli.';
}
export function kycFormPresentation(title,fields,sub){
 if(!['Ajukan profil KYC','Catat dokumen sintetis','Tarik pengajuan KYC'].includes(title))return {fields,sub};
 const lengths={nationality:60,occupation:120,region:120,address:200,contact:60,birth_place:120,representative:120,beneficial_owner:120,reason:200};
 const validateFor=f=>{
  if(['identity_ref','registration_ref','tax_ref'].includes(f.name)&&title==='Ajukan profil KYC')return v=>kycDemoReferenceError(v,f.label);
  if(f.name==='reference'&&title==='Catat dokumen sintetis')return v=>kycDemoReferenceError(v,f.label,80);
  if(f.name==='postal_code')return v=>/^\d{5}$/.test(v.trim())&&v.length<=5?'':'Kode pos harus lima digit.';
  if(Object.hasOwn(lengths,f.name))return v=>requiredText(v,f.label,lengths[f.name]);
  return null;
 };
 return {sub,fields:fields.map(f=>{const validate=validateFor(f);return validate?{...f,validate:(v,values)=>f.validate?.(v,values)||validate(v)}:f;})};
}
export function validCustomerKyc(data,id){
 return !!data&&typeof data==='object'&&!Array.isArray(data)&&data.customer_id===id&&Number.isSafeInteger(data.profile_version)&&data.profile_version>=0&&typeof data.pending==='boolean'&&typeof data.archived==='boolean'&&Array.isArray(data.documents)&&Array.isArray(data.requests)&&Array.isArray(data.document_types);
}
export function syntheticDocumentContentError(content){
 if(typeof content!=='string'||content.length>8192||new TextEncoder().encode(content).length>8192)return 'Teks demo maksimal 8 KB.';
 if(!/^DEMO DOCUMENT\n[\p{L}\p{N} .,:;!?()_\-\n]+$/u.test(content)||/[0-9]{8,}/.test(content))return 'Awali dengan DEMO DOCUMENT dan gunakan teks sintetis tanpa nomor identitas atau markup.';
 return '';
}
// A same-tab callback from the profile means refresh after a committed write.
// Different tabs remain ordinary navigation; failed reads never imply a write failed.
export const isCustomerDetailRefresh=(current,id,tab)=>current?.page==='customer-detail'&&current.id===id&&current.tab===tab;
