import {canEditAdminDraftEvidence} from './permission-runtime-v20.mjs';
import {randomUUID} from 'node:crypto';
import {clockDate} from './demo-clock.mjs';
import {requireThat,inScope} from './domain.mjs';
// Append-only synthetic registrations scoped to exact CIF and teller location.
// A registered person is a data-entry aid, never evidence of authorization or clearance.
const kind='REPRESENTATIVE_REGISTERED_DEMO';
function context(s,u,t){
 requireThat(u.role==='Teller'||canEditAdminDraftEvidence(s,u,t),'SCOPE_DENIED','Hanya Teller dapat menggunakan daftar penerima pada draft.',403);
 requireThat(inScope(u,t)&&t.creator===u.id,'NOT_FOUND','Draft tidak ditemukan.',404);
 requireThat(t.workflow==='DRAFT','DRAFT_REQUIRED','Draft aktif diperlukan.',409);
 const c=s.customers.find(c=>c.id===t.customer_id&&c.tenant===t.tenant&&c.branch===t.branch&&!c.archived);
 requireThat(c,'NOT_FOUND','Pilih CIF aktif terlebih dahulu.',404);
 return c;
}
function entries(s,t){return s.events.filter(e=>e.kind===kind&&e.tenant===t.tenant&&e.branch===t.branch&&e.location===t.location&&e.data?.customer_id===t.customer_id)}
const statusKind='REPRESENTATIVE_STATUS_DEMO_CHANGED';
function directory(s,t){
 const list=entries(s,t).map(e=>({...e,active:true,version:1}));
 const byId=new Map(list.map(e=>[e.id,e]));
 for(const e of s.events){if(e.kind!==statusKind||e.tenant!==t.tenant||e.branch!==t.branch||e.location!==t.location||e.data?.customer_id!==t.customer_id)continue;const r=byId.get(e.data.registration_id);if(r){r.active=e.data.active;r.version=e.data.version;}}
 return list;
}
const publicEntry=e=>({id:e.id,reference:e.data.reference,name:e.data.name,relationship:e.data.relationship,registered_at:e.at});
export function listRepresentatives(s,u,t,q={}){
 context(s,u,t);
 const search=String(q.q??'').trim().toLowerCase();
 requireThat(search.length<=80,'INVALID_QUERY','Pencarian maksimal 80 karakter.');
 requireThat(q.directory===undefined||q.directory==='1','INVALID_QUERY','Mode direktori tidak valid.');
 return directory(s,t).filter(e=>(q.directory==='1'||e.active)&&(!search||[e.data.reference,e.data.name,e.data.relationship].some(x=>x.toLowerCase().includes(search)))).reverse().slice(0,50).map(e=>q.directory==='1'?{...publicEntry(e),active:e.active,version:e.version,can_manage:e.actor===u.id}:publicEntry(e));
}
export function changeRepresentativeStatus(s,u,t,b){
 context(s,u,t);
 requireThat(b.synthetic===true,'SYNTHETIC_ONLY','Hanya perwakilan sintetis.');
 requireThat(b.expected_version===t.version,'STALE_VERSION','Draft berubah; muat ulang.',409);
 const r=directory(s,t).find(e=>e.id===b.registration_id);
 requireThat(r,'NOT_FOUND','Registrasi tidak ditemukan.',404);
 requireThat(r.actor===u.id,'SCOPE_DENIED','Hanya pendaftar dapat mengubah status.',403);
 requireThat(r.version===b.expected_registration_version,'STALE_VERSION','Status penerima berubah; cari ulang.',409);
 requireThat(typeof b.active==='boolean'&&b.active!==r.active,'INVALID_STATUS','Pilih status yang berbeda.');
 requireThat(typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=160&&!/[\u0000-\u001f\u007f]/.test(b.reason),'FIELD_REQUIRED','Alasan perubahan status wajib diisi.');
 s.events.push({id:randomUUID(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,actor:u.id,kind:statusKind,at:clockDate().toISOString(),data:{customer_id:t.customer_id,registration_id:r.id,active:b.active,version:r.version+1,reason:b.reason.trim()}});
 return {...publicEntry(r),active:b.active,version:r.version+1,can_manage:true};
}
export function registerRepresentative(s,u,t,b){
 context(s,u,t);
 requireThat(b.expected_version===t.version,'STALE_VERSION','Draft berubah; muat ulang.',409);
 requireThat(b.synthetic===true,'SYNTHETIC_ONLY','Hanya perwakilan sintetis.');
 const field=(x,label,max)=>{requireThat(typeof x==='string'&&x.trim()&&x.length<=max&&!/[\u0000-\u001f\u007f]/.test(x),'FIELD_REQUIRED',label+' wajib diisi dan valid.');return x.trim()};
 const reference=field(b.representative_ref,'Referensi',40),name=field(b.representative_name,'Nama',80),relationship=field(b.relationship,'Hubungan',80);
 requireThat(/^DEMO-[A-Za-z0-9-]{3,34}$/.test(reference),'SYNTHETIC_ID_REQUIRED','Gunakan referensi DEMO-...');
 requireThat(!entries(s,t).some(e=>e.data.reference.toLowerCase()===reference.toLowerCase()),'REPRESENTATIVE_EXISTS','Referensi sudah terdaftar untuk CIF dan loket ini. Gunakan pencarian.',409);
 const e={id:randomUUID(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,actor:u.id,kind,at:clockDate().toISOString(),data:{customer_id:t.customer_id,reference,name,relationship}};
 s.events.push(e);
 return {id:e.id,reference,name,relationship,registered_at:e.at};
}
