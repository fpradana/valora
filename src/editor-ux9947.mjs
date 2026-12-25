// Presentation preflight only; server authorization and document validation remain authoritative.
export const importEditorDirty=(file,consent)=>Boolean(file||consent);
export const underlyingEditorDirty=(allowed,file,kind,initialKind)=>Boolean(allowed&&(file||kind!==initialKind));
export function underlyingFileError(file){
 if(!file)return 'Pilih file TXT sintetis.';
 if(!/^DEMO-[A-Za-z0-9_-]{1,60}\.txt$/.test(file.name)||/[0-9]{8,}/.test(file.name)||!Number.isSafeInteger(file.size)||file.size<1||file.size>8192)return 'Nama file DEMO-*.txt; ukuran 1–8192 byte.';
 return '';
}
export function underlyingMetadata(rows,transactionId){
 if(!Array.isArray(rows)||rows.length>5)return false;
 const ids=new Set();return rows.every(d=>{
  if(!d||typeof d.id!=='string'||!d.id||ids.has(d.id)||d.transaction_id!==transactionId||Object.hasOwn(d,'content')||d.synthetic!==true||typeof d.matches_customer!=='boolean'||typeof d.file_name!=='string'||underlyingFileError({name:d.file_name,size:d.byte_length})||!['DECLARATION','UNDERLYING_FORM','INVOICE_DEMO','OTHER_DEMO'].includes(d.document_type)||typeof d.actor!=='string'||!d.actor||typeof d.at!=='string'||!Number.isFinite(Date.parse(d.at))||typeof d.sha256!=='string'||! /^[a-f0-9]{64}$/.test(d.sha256))return false;
  ids.add(d.id);return true;
 });
}
// Only known upload-specific validation errors belong on the file field.
export const underlyingFieldFailure=error=>['INVALID_DOCUMENT_NAME','INVALID_SYNTHETIC_DOCUMENT'].includes(error?.code)&&error?.status===422;
