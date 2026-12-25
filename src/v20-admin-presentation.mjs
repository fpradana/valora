// Presentation only: all records must come from the already scoped admin read.
export function organizationRegisterV20(branches,locations,selected=''){
 const rows=branches.map(branch=>({branch,locations:locations.filter(l=>l.branch===branch.branch)}));
 return {rows,selected:rows.find(r=>r.branch.branch===selected)||rows[0]||null};
}
const text=v=>typeof v==='string'&&v.trim()?v:'—';
export function companyProfileV20(company={}){
 const p=company.company_profile||{};
 return [['Nama badan usaha',text(company.company_name)],['Kode tenant (tetap)',text(company.tenant)],['Kode LKPBU sintetis',text(p.lkpbu_ref)],['Status legal','Terkunci · simulasi'],['Pengawas (KPw)',text(p.supervisor)],['Provinsi / kabupaten', [p.province,p.city].filter(v=>typeof v==='string'&&v.trim()).join(' / ')||'—'],['Alamat',text(p.address)],['Referensi telepon',text(p.phone_ref)],['Email',text(p.email)],['Website',text(p.website)],['Latitude',text(p.latitude)],['Longitude',text(p.longitude)]];
}
export function integrationSummaryV20(settings,fields){return fields.map(([key,label])=>({key,label,value:typeof settings[key]==='string'&&settings[key].trim()?settings[key]:'',configured:typeof settings[key]==='string'&&!!settings[key].trim()}));}
