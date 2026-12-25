// Operational metadata only, not a screening/AML authorization or regulator feed.
const labels=Object.freeze({ADMIN_CONFIGURATION_CHANGED:'Konfigurasi administrasi diubah',COMPANY_PROFILE_DEMO_CHANGED:'Profil perusahaan diperbarui',LEGAL_PROFILE_DEMO_CHANGED:'Profil perizinan diperbarui',BANK_REFERENCE_DEMO_CHANGED:'Referensi bank diperbarui',ACCOUNT_PROFILE_CHANGED:'Profil akun diubah',ACCOUNT_ASSIGNMENT_CHANGED:'Penugasan akun diubah',RATE_STATUS_CHANGED:'Status master kurs diubah',INVOICE_COUNTER_ADVANCED:'Counter nota dimajukan',ACCOUNT_PASSWORD_RESET:'Reset kata sandi akun',DOCUMENT_TYPE_CHANGED:'Jenis dokumen diperbarui'});
const profileFields=['company_name','lkpbu_ref','supervisor','province','city','address','phone_ref','email','website'];
export function adminDashboard125(s,u){
 if(u.role!=='Admin')return undefined;
 const scoped=x=>x.tenant===u.tenant&&(!u.branch||x.branch===u.branch)&&(!u.location||x.location===u.location);
 // Organization-level profile only for the central (unrestricted) admin.
 const profile=!u.branch&&!u.location?(s.tenant_settings||[]).find(x=>x.tenant===u.tenant):null;
 // The canonical write contract stores contact/address fields inside company_profile.
 const details=profile?.company_profile??profile;
 const company=profile?Object.fromEntries(profileFields.map(k=>{const value=k==='company_name'?profile.company_name:details?.[k];return [k,typeof value==='string'?value:null]})):null;
 const events=(s.events||[]).filter(x=>scoped(x)&&Object.hasOwn(labels,x.kind)&&typeof x.at==='string'&&Number.isFinite(Date.parse(x.at)))
 .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||String(b.id).localeCompare(String(a.id)));
 return {company,activity_total:events.length,activity:events.slice(0,10).map(x=>({at:x.at,kind:x.kind,label:labels[x.kind],actor:typeof x.actor==='string'?x.actor:null,branch:x.branch||null})),policy:'INTERNAL_SIMULATION_ONLY'};
}
