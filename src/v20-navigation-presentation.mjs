// Presentation-only menu search; the capability list remains the controller's input.
export function workspaceMenuMatches(query, capabilities, labels){
 const q=String(query??'').trim().toLocaleLowerCase('id-ID');
 if(!q||!Array.isArray(capabilities))return [];
 return [...new Set(capabilities)].filter(key=>Array.isArray(labels?.[key])&&String(labels[key][0]).toLocaleLowerCase('id-ID').includes(q)).map(key=>({key,label:labels[key][0],icon:labels[key][1]}));
}
// CIF creation is intentionally minimal; the existing KYC editor owns identity/profile data.
export function lifecycleFormPresentation(title,fields,sub){
 if(title==='Tambah nasabah sintetis'&&fields.some(f=>f.name==='label')&&fields.some(f=>f.name==='type')){
  const updated=fields.map(f=>f.name==='label'?{...f,validate:(v,values)=>f.validate?.(v,values)||(!v.trim()||v.length>80?'Nama demo wajib diisi (maksimal 80 karakter).':'')}:f);
  return {fields:updated,sub:[sub,'CIF baru · data sintetis. Simpan nama dan jenis terlebih dahulu; lengkapi identitas dan dokumen melalui Profil & dokumen (KYC).'].filter(Boolean).join(' ')};
 }
 return {fields,sub};
}
export function lifecycleFormKind(title){return ({'Tambah nasabah sintetis':'registration','Pengkinian sintetis':'profile','Ajukan penggabungan CIF':'merge','Tambah pengguna':'account'})[title]||'';}

// Keyboard traversal over native result buttons; -1 represents the search field.
export function workspaceMenuFocusIndex(key,current,count){
 if(!Number.isInteger(count)||count<1||!Number.isInteger(current)||current< -1||current>=count)return null;
 if(key==='ArrowDown')return Math.min(current+1,count-1);
 if(key==='ArrowUp')return Math.max(current-1,-1);
 if(current>=0&&key==='Home')return 0;
 if(current>=0&&key==='End')return count-1;
 return null;
}
