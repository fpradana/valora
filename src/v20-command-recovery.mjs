// Read validation and presentation only. Server remains authoritative for scope and maker-checker.
const id=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const text=v=>typeof v==='string'&&v.trim().length>0;
const optional=v=>v===null||text(v);
const states=['UNKNOWN','SUCCEEDED','SEALED','SCOPE_CONFLICT'];
export function validReconciliationQueue(rows,user){
 if(!Array.isArray(rows)||user?.role!=='Admin'||!text(user.id))return false;
 const seen=new Set();
 for(const r of rows){
  if(!r||!id(r.id)||seen.has(r.id)||!text(r.actor)||!optional(r.branch)||!optional(r.location)||!text(r.at)||!Number.isFinite(Date.parse(r.at))||!states.includes(r.state)||(user.branch&&r.branch!==user.branch)||(user.location&&r.location!==user.location))return false;
  seen.add(r.id);
 }
 return true;
}
export function canResolveReconciliation(row,user){return !!row&&user?.role==='Admin'&&row.actor!==user.id&&['UNKNOWN','SUCCEEDED','SEALED'].includes(row.state)&&validReconciliationQueue([row],user);}
export function reconciliationAcknowledgement(result,requestId){
 if(!id(requestId)||result?.id!==requestId||!['SEALED','SUCCEEDED'].includes(result?.state))throw Error('Respons penyelesaian belum terverifikasi. Muat ulang antrean dan periksa jurnal sebelum melanjutkan.');
 return result.state==='SEALED'?'Kunci lama ditutup. Tidak ada perubahan saldo.':'Operasi sudah tercatat; hasil asli dipertahankan.';
}
export function recoveryMessage(result){return result?.state==='UNKNOWN'?'Permintaan tercatat. Minta Admin independen memeriksa antrean pada Pengaturan.':result?.state==='SEALED'?'Kunci lama telah ditutup. Periksa jurnal terkait.':result?.state==='SUCCEEDED'?'Operasi sudah tercatat. Periksa jurnal terkait.':'';}
