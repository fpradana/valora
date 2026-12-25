import {requiredText} from './form-validation993.mjs';
export const registrationTypes=Object.freeze(['Perorangan','Badan usaha','KUPVA','Bank','Yayasan']);
export const canRegisterCustomer=user=>!!user&&['Teller','Manager','Admin'].includes(user.role);
export function registrationErrors(values={}){
 const errors={};const name=requiredText(values.label,'Nama demo',80);if(name)errors.label=name;
 if(!registrationTypes.includes(values.type))errors.type='Pilih jenis nasabah yang tersedia.';
 return errors;
}
export function registrationPayload(values){if(Object.keys(registrationErrors(values)).length)throw Error('Lengkapi registrasi nasabah.');return {label:values.label.trim(),type:values.type,synthetic:true};}
export function registrationReceipt(response,payload,user){
 if(!user||!response||typeof response.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(response.id)||typeof response.cif!=='string'||!/^CIF-DEMO-[A-Z0-9-]+$/.test(response.cif)||response.tenant!==user?.tenant||response.branch!==(user.branch||'JKT')||response.label!==payload.label||response.type!==payload.type||response.synthetic!==true)return null;
 return {id:response.id,cif:response.cif,branch:response.branch,label:response.label,type:response.type};
}
// Definitive 4xx failures can be edited; unknown writes preserve the original payload.
export const registrationUncertain=(error,previouslyUncertain=false)=>previouslyUncertain||error?.code==='OPERATION_OUTCOME_UNKNOWN'||error?.code==='COMMAND_KEY_SEALED'||!Number.isInteger(error?.status)||error.status>=500;
