import {activeBranchChoices,organizationCodeError,adminTextFields} from './v20-admin-interaction.mjs';
import {accountScopeFields,passwordField,codeField,resolveDialogFields,uintField,rateSellError} from './operational-preflight998.mjs';
import {contactFields} from './account-contact9996.mjs';
import {confirmationField} from './password-editor9995.mjs';
import {dialogErrors} from './form-validation993.mjs';
export const adminCreateKinds=Object.freeze({account:{title:'Tambah pengguna',tab:'accounts',endpoint:'admin/accounts'},branch:{title:'Tambah cabang',tab:'org',endpoint:'admin/branches'},location:{title:'Tambah loket',tab:'org',endpoint:'admin/locations'},rate:{title:'Tambah pecahan / grade',tab:'master',endpoint:'admin/rates'}});
export const canAdminCreate=user=>user?.role==='Admin';
export function adminCreateFields(kind,data={},preferred=''){
 const fld=(name,label,value='',options=null,optional=false)=>({name,label,value,options,optional});
 const b=data.branches||[],l=data.locations||[],a=data.accounts||[],opts=activeBranchChoices(b);
 const name=fld('name','Nama sintetis');
 const branch={...fld('branch','Kode cabang'),validate:v=>organizationCodeError(v,'Kode cabang',b.map(x=>x.branch))};
 if(kind==='rate')return [fld('branch','Cabang','',opts),{...fld('currency','Kode valuta'),validate:v=>codeField(v,'Kode valuta',/^[A-Z]{3}$/,'gunakan 3 huruf kapital')},{...fld('face','Pecahan'),inputMode:'numeric',validate:v=>uintField(v,'Pecahan',{digits:9,positive:true})},{...fld('grade','Grade','A'),validate:(v,values)=>codeField(v,'Grade',/^[A-Z0-9]{1,8}$/,'gunakan 1–8 huruf kapital atau angka')||((data.rates||[]).some(r=>r.branch===values.branch&&r.currency===values.currency&&r.face===values.face&&r.grade===v)?'Pecahan dan grade sudah terdaftar pada cabang ini.':'')},{...fld('buy','Kurs beli IDR'),inputMode:'numeric',validate:v=>uintField(v,'Kurs beli IDR',{digits:9,positive:true})},{...fld('sell','Kurs jual IDR'),inputMode:'numeric',validate:rateSellError}];
 if(kind==='branch')return adminTextFields([branch,name]);
 if(kind==='location')return adminTextFields([fld('branch','Cabang',opts.some(([k])=>k===preferred)?preferred:'',opts),{...fld('location','Kode loket'),validate:v=>organizationCodeError(v,'Kode loket',l.map(x=>x.location))},name]);
 if(kind==='account')return adminTextFields([{...fld('username','Username'),validate:v=>codeField(v.trim().toLowerCase(),'Username',/^[a-z0-9_-]{4,40}$/,'gunakan 4–40 huruf, angka, garis bawah atau tanda hubung')||(a.some(x=>x.username===v.trim().toLowerCase())?'Username sudah digunakan.':'')},name,...contactFields(fld),fld('role','Role','Teller',['Teller','Manager','Owner','Compliance'].map(x=>[x,x])),...accountScopeFields(fld,b,l),{...fld('password','Kata sandi awal (min. 16 karakter)'),type:'password',generatePassword:true,validate:v=>passwordField(v)},confirmationField('password')]);
 throw Error('Workflow administrasi tidak valid.');
}
export function adminCreatePayload(fields,values){
 if(Object.keys(dialogErrors(fields,values)).length)throw Error('Lengkapi form administrasi.');
 return {...Object.fromEntries(resolveDialogFields(fields,values).filter(f=>!f.uiOnly).map(f=>[f.name,f.type==='password'?values[f.name]:f.name==='username'?values[f.name].trim().toLowerCase():values[f.name].trim()])),synthetic:true};
}
export function adminCreateReceipt(kind,response,payload,user){
 if(kind==='rate'){if(!canAdminCreate(user)||!response||response.tenant!==user.tenant||response.active!==true||response.version!==1||response.quote_unit!=='1'||typeof response.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(response.id)||!['branch','currency','face','grade','buy','sell'].every(k=>response[k]===payload[k]))return null;return {code:response.currency,branch:response.branch,face:response.face,grade:response.grade,buy:response.buy,sell:response.sell};}
 if(!canAdminCreate(user)||!response||(kind==='account'?Object.hasOwn(response,'tenant')&&response.tenant!==user.tenant:response.tenant!==user.tenant)||response.active!==true||typeof response.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(response.id)||response.name!==payload.name)return null;
 if(kind==='account'){
  if(response.username!==payload.username||response.id!==payload.username||response.role!==payload.role||(response.branch||'')!==(payload.branch||'')||(response.location||'')!==(payload.location||''))return null;
  return {name:response.name,code:response.username,role:response.role,branch:response.branch,location:response.location};
 }
 if(!['branch','location'].includes(kind)||response.branch!==payload.branch||(kind==='location'&&response.location!==payload.location))return null;
 return {name:response.name,code:kind==='branch'?response.branch:response.location,branch:response.branch};
}
// Exact, endpoint-specific messages only; generic validation and scope failures stay form-level.
export function adminCreateServerErrors(kind,fields,error){
 const mappings={branch:[['DUPLICATE',409,'Kode cabang sudah ada.','branch'],['INVALID_FIELD',422,'Kode 2–12 huruf kapital/angka.','branch']],location:[['DUPLICATE',409,'Kode loket harus unik dalam tenant.','location'],['INVALID_FIELD',422,'Kode 2–12 huruf kapital/angka.','location'],['NOT_FOUND',404,'Cabang tidak ditemukan.','branch']],account:[['DUPLICATE',409,'Username tidak tersedia.','username'],['INVALID_FIELD',422,'Username tidak valid.','username'],['INVALID_ENUM',422,'Role tidak valid.','role'],['NOT_FOUND',404,'Cabang tidak ditemukan.','branch'],['NOT_FOUND',404,'Loket tidak ditemukan.','location'],['PASSWORD_INVALID',422,'Kata sandi awal 16–128 karakter.','password']],rate:[['DUPLICATE',409,'Pecahan/grade telah ada.','grade'],['INVALID_FIELD',422,'Kode valuta 3 huruf.','currency'],['INVALID_FIELD',422,'Kode 2–12 huruf kapital/angka.','currency'],['INVALID_FIELD',422,'Grade tidak valid.','grade'],['NOT_FOUND',404,'Cabang tidak ditemukan.','branch']]};
 const match=(Object.hasOwn(mappings,kind)?mappings[kind]:[]).find(([code,status,message,key])=>error?.code===code&&error.status===status&&error.message===message&&fields.some(f=>f.name===key));
 return match?{[match[3]]:match[2]}:{};
}
