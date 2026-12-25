// Reuse the existing synthetic CIF creation contract, without importing server modules.
export const WIZARD_CUSTOMER_TYPES=Object.freeze(['Perorangan','Badan usaha','KUPVA','Bank','Yayasan']);
export const emptyRegistration=()=>({label:'',type:'',synthetic:false});
export function registrationErrors(input){
 const errors={};const name=input?.label;
 if(typeof name!=='string'||!name.trim()||name.length>80)errors.label='Nama demo wajib diisi (maksimal 80 karakter).';
 if(!WIZARD_CUSTOMER_TYPES.includes(input?.type))errors.type='Pilih jenis nasabah.';
 if(input?.synthetic!==true)errors.synthetic='Konfirmasi penggunaan data sintetis.';
 return errors;
}
export function registrationPayload(input){if(Object.keys(registrationErrors(input)).length)throw Error('Registrasi belum lengkap.');return {label:input.label.trim(),type:input.type,synthetic:true};}
export function validRegistrationResult(result,payload,draft){return !!result&&typeof result.id==='string'&&!!result.id.trim()&&/^CIF-DEMO-[A-F0-9]{6}$/.test(result.cif)&&result.label===payload.label&&result.type===payload.type&&result.synthetic===true&&result.archived!==true&&result.tenant===draft.tenant&&result.branch===draft.branch&&typeof result.created_at==='string'&&Number.isFinite(Date.parse(result.created_at));}
export const registrationUncertain=error=>error?.code==='OPERATION_OUTCOME_UNKNOWN'||error?.status>=500;
