// Browser preflight. No writes; the API remains authoritative.
import {parseCSV} from './import-format.mjs';
import {validateXlsx95,guardImportRows95} from './import-security95.mjs';
export const importReadMessages=Object.freeze({read:'File tidak dapat dibaca. Pilih ulang file dari perangkat Anda.',encoding:'File CSV bukan UTF-8 yang valid. Simpan ulang sebagai CSV UTF-8 dari Excel.',size:'Ukuran file CSV maksimal 1 MB dan tidak boleh kosong.',xlsx:'File XLSX tidak valid atau rusak, atau melebihi batas keamanan. Gunakan template VALORA dan simpan ulang sebagai .xlsx.',format:'Format file harus CSV / XLSX.',unknown:'Isi file tidak sesuai template VALORA. Periksa header dan tipe data.'});
const MAX_CSV_BYTES=1048576;
export async function readImportRows(file,normalize,{xlsxReader=async f=>{const {readSheet}=await import('read-excel-file/browser');return readSheet(f)}}={}){
 let rows;
 if(/\.csv$/i.test(file?.name||'')){
  if(file.size!==undefined&&(!Number.isSafeInteger(file.size)||file.size<1||file.size>MAX_CSV_BYTES))throw Error(importReadMessages.size);
  let bytes;try{bytes=await file.arrayBuffer()}catch{throw Error(importReadMessages.read)}
  if(bytes.byteLength<1||bytes.byteLength>MAX_CSV_BYTES)throw Error(importReadMessages.size);
  let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{throw Error(importReadMessages.encoding)}
  rows=parseCSV(text);
 }else if(/\.xlsx$/i.test(file?.name||'')){
  try{await validateXlsx95(file);rows=await xlsxReader(file)}catch{throw Error(importReadMessages.xlsx)}
 }else throw Error(importReadMessages.format);
 return normalize(guardImportRows95(rows));
}
// Explicit selection only: neither a null nor a missing ID may activate another batch.
export function selectedImportBatch(batches,id){return id==null?null:(batches||[]).find(b=>b.id===id)||null}
