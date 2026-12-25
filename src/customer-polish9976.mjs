// Presentation only: preserve every previously displayed nonempty profile value.
const groups=[
 ['Identitas & registrasi',[['Jenis identitas','identity_type'],['Identitas','identity_ref'],['Masa berlaku identitas','identity_expiry'],['Registrasi badan','registration_ref'],['Referensi pajak','tax_ref']]],
 ['Informasi nasabah',[['Negara','nationality'],['Pekerjaan/bidang usaha','occupation'],['Tanggal lahir','birth_date'],['Tempat lahir','birth_place'],['Jenis kelamin','gender']]],
 ['Alamat & kontak',[['Wilayah','region'],['Alamat','address'],['Kode pos','postal_code'],['Kontak','contact']]],
 ['Pihak terkait (catatan profil)',[['Perwakilan','representative'],['Pemilik manfaat (BO)','beneficial_owner']]]
];
export function profileSections(profile){return groups.map(([title,fields])=>({title,fields:fields.filter(([,key])=>Boolean(profile?.[key])).map(([label,key])=>({label,key,value:profile[key]}))})).filter(g=>g.fields.length)}
// Missing response is not a measured zero; a real zero must remain zero.
export function directoryMetric(summary,key){return summary?.[key]??'—'}
export function profilePendingText(pending){return pending?'Menunggu review':'Tidak ada pengajuan tertunda'}
