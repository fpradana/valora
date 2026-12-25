import {canEditAdminDraftEvidence} from './permission-runtime-v20.mjs';
// Simulation-only inert text evidence. Separate from checklist and KYC. No financial effects.
import {randomUUID,createHash} from 'node:crypto';
import {DomainError,inScope} from './domain.mjs';
import {clockDate} from './demo-clock.mjs';
import {validDate} from './calendar.mjs';
import {paginate} from './pagination.mjs';
export const TYPES=['DECLARATION','UNDERLYING_FORM','INVOICE_DEMO','OTHER_DEMO'];
const roles=['Teller','Manager','Compliance','Admin'];
const must=(ok,code,message,status=422)=>{if(!ok)throw new DomainError(code,message,status)};
const sha=content=>createHash('sha256').update(content,'utf8').digest('hex');
const nameOK=v=>typeof v==='string'&&/^DEMO-[A-Za-z0-9_-]{1,60}\.txt$/.test(v)&&!/[0-9]{8,}/.test(v);
const contentOK=v=>typeof v==='string'&&Buffer.byteLength(v,'utf8')<=8192&&/^DEMO DOCUMENT\n[\p{L}\p{N} .,:;!?()_\-\n]+$/u.test(v)&&!/[0-9]{8,}/.test(v)&&v.slice(14).trim().length>0;
const validRecord=d=>d&&nameOK(d.file_name)&&TYPES.includes(d.document_type)&&contentOK(d.content)&&d.sha256===sha(d.content)&&d.byte_length===Buffer.byteLength(d.content,'utf8')&&d.synthetic===true&&typeof d.actor==='string'&&d.actor.length>0&&typeof d.at==='string'&&Number.isFinite(Date.parse(d.at));
const metadata=d=>{const {content,...rest}=d;return rest};
const bound=(d,t)=>d.tenant===t.tenant&&d.branch===t.branch&&d.location===t.location&&d.transaction_id===t.id;
const matches=(d,t)=>d.customer_id===t.customer_id;
const docs=(s,t)=>(s.underlying_documents||[]).filter(d=>bound(d,t));
const accessible=(u,t)=>roles.includes(u.role)&&inScope(u,t)&&(u.role!=='Teller'||!['DRAFT','ARCHIVED'].includes(t.workflow)||t.creator===u.id);
const audit=(s,u,t,d,kind)=>s.events.push({id:randomUUID(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,actor:u.id,kind,at:clockDate().toISOString(),data:{document_id:d.id,sha256:d.sha256,byte_length:d.byte_length}});
export function listUnderlying(s,u,t){must(accessible(u,t),'NOT_FOUND','Transaksi tidak ditemukan.',404);return docs(s,t).map(d=>({...metadata(d),matches_customer:matches(d,t)}))}
export function addUnderlying(s,u,t,b){must(accessible(u,t),'NOT_FOUND','Transaksi tidak ditemukan.',404);must((u.role==='Teller'||canEditAdminDraftEvidence(s,u,t))&&t.creator===u.id&&t.workflow==='DRAFT','DRAFT_REQUIRED','Hanya pembuat draft dapat menambah dokumen.',409);must(Number.isInteger(b.expected_version)&&b.expected_version===t.version,'STALE_VERSION','Draft berubah. Muat ulang sebelum menambah dokumen.',409);must(t.scenario==='REVIEW'&&t.customer_id&&s.customers.some(c=>c.id===t.customer_id&&c.tenant===t.tenant&&c.branch===t.branch&&!c.archived),'DOCS_REQUIRED','Pilih nasabah aktif dan skenario review terlebih dahulu.',409);must(b.synthetic===true,'SYNTHETIC_ONLY','Hanya dokumen sintetis.');must(Object.keys(b).every(k=>['synthetic','expected_version','document_type','file_name','content'].includes(k)),'INVALID_FIELD','Field dokumen tidak didukung.');must(TYPES.includes(b.document_type),'INVALID_ENUM','Jenis dokumen tidak valid.');must(nameOK(b.file_name),'INVALID_DOCUMENT_NAME','Nama file harus DEMO-*.txt tanpa nomor identitas.');must(contentOK(b.content),'INVALID_SYNTHETIC_DOCUMENT','TXT UTF-8 maksimal 8 KiB, awali DEMO DOCUMENT dan gunakan teks demo tanpa markup atau nomor identitas.');const existing=docs(s,t);must(existing.length<5,'DOCUMENT_LIMIT','Maksimal lima dokumen per transaksi.');const hash=sha(b.content);must(!existing.some(d=>d.sha256===hash&&d.document_type===b.document_type&&matches(d,t)),'DOCUMENT_DUPLICATE','Dokumen yang sama sudah tersimpan.',409);const d={id:randomUUID(),tenant:t.tenant,branch:t.branch,location:t.location,transaction_id:t.id,customer_id:t.customer_id,actor:u.id,document_type:b.document_type,file_name:b.file_name,content:b.content,sha256:hash,byte_length:Buffer.byteLength(b.content,'utf8'),at:clockDate().toISOString(),synthetic:true};s.underlying_documents.push(d);audit(s,u,t,d,'UNDERLYING_DEMO_RECORDED');return {...metadata(d),matches_customer:true}}
export function previewUnderlying(s,u,t,id){must(accessible(u,t),'NOT_FOUND','Transaksi tidak ditemukan.',404);const d=docs(s,t).find(d=>d.id===id);must(d,'NOT_FOUND','Dokumen tidak ditemukan.',404);must(matches(d,t),'DOCUMENT_CUSTOMER_CHANGED','Nasabah transaksi berubah. Isi dokumen historis tidak dapat dipratinjau.',409);must(validRecord(d),'DOCUMENT_INTEGRITY','Integritas dokumen gagal. Pratinjau diblokir.',409);audit(s,u,t,d,'UNDERLYING_DEMO_VIEWED');return {...metadata(d),content:d.content}}
function directoryRows(s,u,q={}){must(u.role==='Compliance','SCOPE_DENIED','Daftar dokumen tidak tersedia untuk role ini.',403);must(Object.keys(q).every(k=>['from','to','q','page','limit'].includes(k)),'INVALID_FILTER','Filter dokumen tidak didukung.');must(!q.from||validDate(q.from),'INVALID_DATE','Tanggal awal tidak valid.');must(!q.to||validDate(q.to),'INVALID_DATE','Tanggal akhir tidak valid.');must(!q.from||!q.to||q.from<=q.to,'INVALID_DATE','Rentang tanggal tidak valid.');must(q.q===undefined||typeof q.q==='string'&&q.q.length<=100,'INVALID_FILTER','Pencarian maksimal 100 karakter.');const byId=new Map(s.transactions.map(t=>[t.id,t])),rows=[];for(const d of s.underlying_documents||[]){const t=byId.get(d.transaction_id);if(!t||!accessible(u,t)||!bound(d,t)||!matches(d,t)||!['SUBMITTED','FINANCIAL_REVIEW','COMPLETED'].includes(t.workflow)||t.scenario!=='REVIEW'||!t.invoice_no)continue;const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(d.at));if(q.from&&day<q.from||q.to&&day>q.to)continue;const row={...metadata(d),invoice_no:t.invoice_no,direction:t.direction,customer_label:t.customer_label,workflow:t.workflow};if(q.q&&![row.invoice_no,row.customer_label,row.file_name].join(' ').toLowerCase().includes(q.q.toLowerCase()))continue;rows.push(row)}rows.sort((a,b)=>b.at.localeCompare(a.at)||a.id.localeCompare(b.id));return rows}
export function underlyingDirectory(s,u,q={}){return paginate(directoryRows(s,u,q),{page:q.page??'1',limit:q.limit??'25'},x=>x)}
export function validateUnderlyingState(s){for(const d of s.underlying_documents||[]){const t=s.transactions.find(t=>t.id===d.transaction_id);if(!validRecord(d)||!t||!bound(d,t)||!s.customers.some(c=>c.id===d.customer_id&&c.tenant===d.tenant&&c.branch===d.branch))throw Error('Checksum atau referensi underlying tidak valid');}return s}

// Exact same filtering and scope as directory, without pagination or document contents.
export function exportUnderlying(s,u,b){
 must(u.role==='Compliance','SCOPE_DENIED','Ekspor underlying tidak tersedia untuk role ini.',403);
 must(b.synthetic===true,'SYNTHETIC_ONLY','Hanya ekspor sintetis.');
 must(Object.keys(b).every(k=>['synthetic','format','filter'].includes(k))&&['XLSX','PDF'].includes(b.format),'INVALID_FIELD','Format ekspor tidak valid.');
 const f=b.filter??{};must(f&&typeof f==='object'&&!Array.isArray(f)&&Object.keys(f).every(k=>['from','to','q'].includes(k)),'INVALID_FILTER','Gunakan filter tanggal dan pencarian saja.');
 must(['from','to','q'].every(k=>f[k]===undefined||typeof f[k]==='string'),'INVALID_FILTER','Filter harus berupa teks.');
 const rows=directoryRows(s,u,f),limit=b.format==='PDF'?500:5000;
 must(rows.length<=limit,'EXPORT_LIMIT','Persempit filter; maksimal '+limit+' baris untuk '+b.format+'.');
 const source=new Map((s.underlying_documents||[]).map(d=>[d.id,d]));
 must(rows.every(d=>validRecord(source.get(d.id))),'DOCUMENT_INTEGRITY','Integritas dokumen gagal. Ekspor diblokir.',409);
 const at=clockDate().toISOString(),id=randomUUID();
 const columns=['Status (SIMULASI INTERNAL)','Unggah WIB','Resi','Nasabah','Jenis dokumen','Nama file','Pengunggah','Ukuran byte'];
 const dt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta',dateStyle:'short',timeStyle:'medium'});
 const result={id,code:'UNDERLYING',label:'Daftar underlying sintetis',definition_version:1,as_of:at,filter:{from:f.from||'',to:f.to||''},policy:'SYNTHETIC_INTERNAL_ONLY',format:b.format,columns,rows:rows.map(d=>['SIMULASI INTERNAL',dt.format(new Date(d.at)),d.invoice_no,d.customer_label,d.document_type,d.file_name,d.actor,String(d.byte_length)])};
 s.events.push({id,tenant:u.tenant,branch:u.branch||null,location:u.location||null,transaction_id:null,actor:u.id,kind:'UNDERLYING_DIRECTORY_EXPORTED',at,data:{format:b.format,row_count:rows.length,from:f.from||'',to:f.to||'',search_applied:!!f.q,policy:result.policy}});
 return result;
}
