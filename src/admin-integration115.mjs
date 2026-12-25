// Separate synthetic identifiers; never connects to external reporting systems.
export const integrationFields=Object.freeze([['id_pjk','ID PJK SIPESAT'],['goaml_org_id','ID organisasi goAML'],['lku_code','Sandi pelapor LKU']].map(Object.freeze));
export function integrationRefError(value){return typeof value==='string'&&(value===''||/^DEMO-[A-Z0-9-]{3,50}$/.test(value))?'':'Gunakan referensi sintetis DEMO- (3–50 huruf kapital, angka atau tanda hubung setelah awalan), atau kosongkan.';}
export function bankReferenceRows(accounts,{query='',usage='',status=''}={}){
 const q=query.trim().toLowerCase();
 return accounts.filter(a=>(!q||[a.account_ref,a.bank,a.holder].some(v=>v.toLowerCase().includes(q)))&&(!usage||a.usage===usage||(a.usage==='BOTH'&&['TRANSFER','QRIS'].includes(usage)))&&(!status||a.active===(status==='active')));
}
// Scoped lists are supplied by existing admin/workspace. Filters do not expand authorization.
export function masterReferenceRows(rows,{branch='',currency='',status=''}={}){
 return rows.filter(x=>(!branch||x.branch===branch)&&(!currency||x.currency===currency)&&(!status||x.active===(status==='active')));
}
