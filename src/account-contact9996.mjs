// Local synthetic contact references only; not a notification or account recovery channel.
import {demoEmailError,demoRefError} from './admin-preflight9913.mjs';
export const contactKeys=['email','phone_ref'];
export function contactError(key,value){
 if(typeof value!=='string')return 'Kontak harus berupa teks.';
 if(value==='')return '';
 return key==='email'?demoEmailError(value):demoRefError(value);
}
export function contactFields(fld,account={}){return [
 {...fld('email','Email sintetis',account.email||'',null,true),type:'email',validate:v=>contactError('email',v)},
 {...fld('phone_ref','Referensi nomor HP (DEMO-…)',account.phone_ref||'',null,true),validate:v=>contactError('phone_ref',v)}
]}
