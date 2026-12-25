// Presentation helpers; authorization remains on the server.
export function adminRows(rows,{query='',role='',status='',origin=''}={}){
 const q=String(query).trim().toLowerCase();
 return rows.filter(x=>(!q||[...Object.values(x).filter(v=>typeof v==='string'),typeof x.active==='boolean'?(x.active?'Aktif':'Nonaktif'):''].some(v=>v.toLowerCase().includes(q)))&&(!role||x.role===role)&&(!status||x.active===(status==='active'))&&(!origin||x.builtin===(origin==='builtin')));
}
export function adminResultText(groups){return groups.map(([label,visible,total])=>`${visible} dari ${total} ${label}`).join(' · ')}
export function accountActionContext(account){return `Akun sasaran: ${account.username} · ${account.role} · ${[account.branch,account.location].filter(Boolean).join(' / ')||'Tenant'}.`}
export function reviewTargetContext(record){const parts=record.target_cif&&record.source_cif?[`Target ${record.target_cif}`,`Sumber ${record.source_cif}`]:[record.cif&&`CIF ${record.cif}`];if(record.type)parts.push(`Jenis ${record.type}`);if(record.id)parts.push(`Referensi ${record.id}`);return `Sasaran keputusan: ${parts.filter(Boolean).join(' · ')||'catatan terpilih'}. Periksa data sebelum menyimpan keputusan.`}
export function auditSearchContext(query,applied,total){const q=String(applied??'').trim(),draft=String(query??'').trim();return `${q?`Pencarian diterapkan: ${q}`:'Pencarian diterapkan: semua event'}${Number.isSafeInteger(total)&&total>=0?` · ${total} event`:''}${draft!==q?' · Perubahan pencarian belum diterapkan.':''}`}
