// DG-09: contextual help / user-manual registry + notification-center
// data contract. Registry/contract only: there is deliberately NO send
// infrastructure here (no email/SMS/push); delivery stays NOT_IMPLEMENTED
// until an authorized channel exists.
export const MANUAL_VERSION='1.0.0';
export const MANUAL_UPDATED_AT='2026-12-29';
export const MANUAL_ROLES=Object.freeze(['Teller','Manager','Compliance','Admin','Owner']);
const ALL=MANUAL_ROLES;
const section=(id,title,roles,contexts,summary,steps)=>Object.freeze({id,title,roles:Object.freeze([...roles]),
  contexts:Object.freeze([...contexts]),summary,steps:Object.freeze([...steps]),
  version:MANUAL_VERSION,updated_at:MANUAL_UPDATED_AT,open_in_new_tab:true});

export const MANUAL_SECTIONS=Object.freeze([
  section('getting-started','Memulai & keamanan akun',ALL,['dashboard','login','account'],
    'Masuk, MFA, ganti kata sandi sendiri, dan konteks tenant/cabang aktif.',
    ['Periksa tenant dan cabang aktif sebelum bekerja.','Aktifkan MFA dan simpan kode pemulihan di tempat aman.','Jangan bagikan kredensial; setiap aksi tercatat atas nama aktor.']),
  section('teller-transaction','Transaksi BNS/BNB (Teller)',['Teller','Manager'],['transactions','bns','bnb','wizard'],
    'Buat draft penjualan (BNS) dan pembelian (BNB), pecahan, kurs, dan dokumen underlying.',
    ['Pilih nasabah dan periksa kelengkapan data.','Isi pecahan dan lembar; periksa total sebelum kirim review.','Draft yang sudah terkirim tidak diubah langsung; gunakan jalur koreksi.']),
  section('teller-import-stock','Import transaksi & simulasi stok minus',['Teller','Manager','Admin'],['import','stock'],
    'Pratinjau import dan simulasi stok per grup/pecahan sebelum posting.',
    ['Jalankan pratinjau/simulasi import terlebih dahulu.','Grup berstok minus masuk antrean koreksi; posting stok minus dilarang.','Selesaikan koreksi, lalu simulasi ulang hingga tidak ada grup minus.']),
  section('manager-review','Review & persetujuan (Manager)',['Manager','Admin'],['review','worklist'],
    'Maker-checker: pemeriksa tidak boleh menyetujui pekerjaannya sendiri.',
    ['Periksa konteks nasabah, invoice, dan dokumen pendukung.','Setujui atau tolak dengan alasan yang tercatat.','Perubahan metadata setelah terbit mengikuti jalur koreksi teraudit.']),
  section('compliance-screening','Screening, watchlist & threshold (Compliance)',['Compliance'],['compliance','watchlist','screening','threshold'],
    'Telaah hasil screening dan kandidat threshold. Klasifikasi hukum resmi belum diaktifkan.',
    ['Telaah kecocokan watchlist dan catat disposisi.','Kandidat threshold adalah bahan review, bukan klasifikasi hukum otomatis.','Jangan ekspor data di luar scope tenant/cabang yang berwenang.']),
  section('compliance-goaml-draft','Draft goAML (Compliance)',['Compliance'],['goaml','compliance'],
    'Penyusunan draft laporan internal. Skema/submisi resmi PPATK belum diotorisasi (policy-blocked).',
    ['Pilih kandidat dan lengkapi alasan serta indikator.','Simpan sebagai draft internal untuk review.','Jangan anggap draft/XML internal sebagai submisi resmi PPATK.']),
  section('admin-users','Administrasi pengguna & profil (Admin)',['Admin'],['admin','users','profile'],
    'Kelola akun, role, cabang, dan profil KUPVA BB sesuai scope.',
    ['Berikan role seminimal mungkin (least privilege).','Perubahan kontak/profil tercatat dalam histori.','Verifikasi legal/resmi di luar sistem belum diaktifkan.']),
  section('owner-monitoring','Monitoring & laporan (Owner)',['Owner','Manager','Admin'],['monitoring','reports','dashboard'],
    'Indikator operasional, tren cabang, dan laporan internal (bukan laporan resmi regulator).',
    ['Pilih periode dan unit; periksa scope data yang ditampilkan.','Ekspor hanya untuk kebutuhan internal yang berwenang.','Angka demo/sintetis tidak boleh disajikan sebagai data riil.']),
  section('helpdesk','Bantuan / Helpdesk',ALL,['help','support'],
    'Cara meminta bantuan dan informasi yang perlu disertakan.',
    ['Catat versi manual, role, cabang, dan langkah reproduksi.','Sertakan referensi transaksi/koreksi, bukan data sensitif nasabah.','Jangan kirim kata sandi, OTP, atau kredensial integrasi.']),
  section('notifications','Notifikasi',ALL,['notifications'],
    'Pusat notifikasi dalam aplikasi. Pengiriman email/SMS/push belum diimplementasikan.',
    ['Notifikasi tampil di dalam aplikasi sesuai role penerima.','Tingkat keparahan: info, warning, critical.','Tidak ada jaminan pengiriman eksternal pada versi ini.']),
]);

const fail=(code,message)=>{const e=new Error(message);e.code=code;throw e;};
export function normalizeManualRole(role){
  if(typeof role!=='string')fail('INVALID_ROLE','role is required.');
  const found=MANUAL_ROLES.find(r=>r.toLowerCase()===role.trim().toLowerCase());
  if(!found)fail('INVALID_ROLE',`Unknown role: ${role}`);
  return found;
}
const visible=(role,s)=>s.roles.includes(role);
export function listManualSections(role){
  const r=normalizeManualRole(role);
  return MANUAL_SECTIONS.filter(s=>visible(r,s));
}
/** Returns null for unknown AND for role-hidden sections (no existence leak). */
export function getManualSection(role,id){
  const r=normalizeManualRole(role);
  return MANUAL_SECTIONS.find(s=>s.id===id&&visible(r,s))||null;
}
export function manualForContext(role,context){
  const r=normalizeManualRole(role);
  if(typeof context!=='string'||!context.trim())fail('INVALID_FIELD','context is required.');
  const c=context.trim().toLowerCase();
  return MANUAL_SECTIONS.filter(s=>visible(r,s)&&s.contexts.includes(c));
}
export function searchManual(role,query){
  const r=normalizeManualRole(role);
  if(typeof query!=='string'||query.trim().length<2)fail('SEARCH_TOO_SHORT','query must be at least 2 characters.');
  const q=query.trim().toLowerCase();
  return MANUAL_SECTIONS.filter(s=>visible(r,s)&&
    [s.id,s.title,s.summary,...s.contexts,...s.steps].join(' ').toLowerCase().includes(q));
}
export function manualManifest(role){
  const sections=listManualSections(role);
  return {version:MANUAL_VERSION,updated_at:MANUAL_UPDATED_AT,role:normalizeManualRole(role),
    section_count:sections.length,sections};
}

// --- Notification-center data contract (no delivery implementation) ---
export const NOTIFICATION_SEVERITIES=Object.freeze(['info','warning','critical']);
export const NOTIFICATION_DELIVERY='NOT_IMPLEMENTED_NO_SEND_INFRASTRUCTURE';
export const NOTIFICATION_TYPES=Object.freeze([
  Object.freeze({type:'review_pending',severity:'info',roles:Object.freeze(['Manager','Admin']),channel:'in_app_only'}),
  Object.freeze({type:'correction_required',severity:'warning',roles:Object.freeze(['Teller','Manager','Admin']),channel:'in_app_only'}),
  Object.freeze({type:'negative_stock_simulation',severity:'warning',roles:Object.freeze(['Teller','Manager','Admin']),channel:'in_app_only'}),
  Object.freeze({type:'compliance_review',severity:'warning',roles:Object.freeze(['Compliance']),channel:'in_app_only'}),
  Object.freeze({type:'security_alert',severity:'critical',roles:Object.freeze(['Admin','Owner']),channel:'in_app_only'}),
  Object.freeze({type:'system_notice',severity:'info',roles:ALL,channel:'in_app_only'}),
]);
/** Validate/normalize a notification payload against the contract. Does not send or persist anything. */
export function validateNotification(payload={}){
  const def=NOTIFICATION_TYPES.find(t=>t.type===payload.type);
  if(!def)fail('INVALID_NOTIFICATION_TYPE',`Unknown notification type: ${payload.type}`);
  const severity=payload.severity===undefined?def.severity:payload.severity;
  if(!NOTIFICATION_SEVERITIES.includes(severity))fail('INVALID_SEVERITY',`severity must be one of ${NOTIFICATION_SEVERITIES.join(', ')}.`);
  if(!Array.isArray(payload.recipient_roles)||payload.recipient_roles.length===0)fail('INVALID_FIELD','recipient_roles must be a non-empty array.');
  const roles=[...new Set(payload.recipient_roles.map(normalizeManualRole))];
  const outside=roles.filter(r=>!def.roles.includes(r));
  if(outside.length)fail('SCOPE_DENIED',`Role(s) not eligible for ${def.type}: ${outside.join(', ')}`);
  if(typeof payload.title!=='string'||!payload.title.trim())fail('INVALID_FIELD','title is required.');
  if(payload.reference!==undefined&&(typeof payload.reference!=='string'||!payload.reference.trim()))fail('INVALID_FIELD','reference must be a non-empty string when present.');
  return {type:def.type,severity,recipient_roles:roles,title:payload.title.trim(),
    reference:payload.reference?payload.reference.trim():null,channel:'in_app_only',delivery:NOTIFICATION_DELIVERY};
}
