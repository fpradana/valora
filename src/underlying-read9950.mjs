// Browser-side integrity checks; server authorization and audit remain authoritative.
import {underlyingMetadata} from './editor-ux9947.mjs';
import {validDate} from './calendar.mjs';
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const common=['id','tenant','branch','location','transaction_id','customer_id','actor','document_type','file_name','sha256','byte_length','at','synthetic'];
const directoryFields=new Set([...common,'invoice_no','direction','customer_label','workflow']);
const previewFields=new Set([...common,'content']);
const wib=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
export function validUnderlyingDirectory(data,filter={},page=1,limit=25){
 if(!data||!Array.isArray(data.items)||!Number.isSafeInteger(data.total)||data.total<0||data.page!==page||data.limit!==limit||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(limit)||limit<1||limit>100||data.pages!==Math.ceil(data.total/limit)||data.items.length!==Math.min(limit,Math.max(0,data.total-(page-1)*limit)))return false;
 if(filter.from&&!validDate(filter.from)||filter.to&&!validDate(filter.to)||filter.from&&filter.to&&filter.from>filter.to||filter.q!==undefined&&typeof filter.q!=='string')return false;
 const seen=new Set();return data.items.every(d=>{
  if(!d||Object.keys(d).some(k=>!directoryFields.has(k))||!common.every(k=>Object.hasOwn(d,k))||!['tenant','branch','location','transaction_id','customer_id','invoice_no','customer_label'].every(k=>nonempty(d[k]))||seen.has(d.id)||!underlyingMetadata([{...d,matches_customer:true}],d.transaction_id)||!['BNS','BNB'].includes(d.direction)||!['SUBMITTED','FINANCIAL_REVIEW','COMPLETED'].includes(d.workflow))return false;
  const day=wib.format(new Date(d.at));if(filter.from&&day<filter.from||filter.to&&day>filter.to||filter.q&&![d.invoice_no,d.customer_label,d.file_name].join(' ').toLowerCase().includes(filter.q.toLowerCase()))return false;
  seen.add(d.id);return true;
 });
}
export function underlyingFilterDirty(draft,applied){return ['from','to','q'].some(k=>(draft[k]||'')!==(applied[k]||''))}
export function underlyingEmpty(data,filter={}){return data.total>0?{title:'Halaman tidak lagi tersedia',sub:'Kembali ke halaman pertama untuk memperbarui daftar.'}:Object.values(filter).some(Boolean)?{title:'Tidak ada hasil pencarian',sub:'Ubah atau reset filter tanggal dan pencarian.'}:{title:'Belum ada unggahan underlying',sub:'Tidak ada dokumen sintetis yang memenuhi kriteria laporan dalam scope Anda.'}}
export async function validateUnderlyingPreview(response,selected,transaction){
 if(!response||!selected||!transaction||selected.matches_customer!==true||selected.transaction_id!==transaction.id||selected.customer_id!==transaction.customer_id||Object.keys(response).some(k=>!previewFields.has(k))||!common.every(k=>Object.hasOwn(response,k)&&response[k]===selected[k])||!underlyingMetadata([selected],transaction.id))throw Error('Pratinjau tidak cocok dengan dokumen yang dipilih. Muat ulang daftar.');
 const content=response.content;
 if(typeof content!=='string'||!/^DEMO DOCUMENT\n[\p{L}\p{N} .,:;!?()_\-\n]+$/u.test(content)||/[0-9]{8,}/.test(content)||!content.slice(14).trim())throw Error('Isi pratinjau tidak valid.');
 const bytes=new TextEncoder().encode(content);if(bytes.length!==selected.byte_length)throw Error('Ukuran pratinjau tidak cocok.');
 if(!globalThis.crypto?.subtle)throw Error('Verifikasi pratinjau memerlukan konteks browser aman.');
 const digest=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(digest!==selected.sha256)throw Error('Checksum pratinjau tidak cocok.');
 return response;
}
