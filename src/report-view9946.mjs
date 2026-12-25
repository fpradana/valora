import {validReportDetail} from './report-stock-read9928.mjs';
import {canonicalJson} from './canonical-json9970.mjs';
// Presentation only: filters already-authorized collections; never grants access.
const match=(value,query)=>String(value??'').toLowerCase().includes(String(query??'').trim().toLowerCase());
export const catalogRows=(rows,q='')=>rows.filter(x=>match(`${x.label} ${x.code}`,q));
export const snapshotRows=(rows,{code='',q=''}={})=>rows.filter(x=>(!code||x.code===code)&&match(`${x.label} ${x.code}`,q));
export function reportPresentation(preview,busy=false,readBlocked=false){
 const saved=Boolean(preview?.id), canExport=saved&&preview.internal_export===true;
 return {stage:!preview?'idle':saved?'saved':'preview',canSave:!!preview&&!saved&&!busy&&!readBlocked,canExport,exportDisabled:busy||readBlocked,pdfDisabled:busy||readBlocked||!canExport||preview.rows.length>500};
}
// Export transport response must reproduce the displayed immutable snapshot, not another report.
export function requireSnapshotExport(snapshot,result){
 if(!snapshot?.id||snapshot.internal_export!==true||result?.id!==snapshot.id||!Array.isArray(result.columns)||!Array.isArray(result.rows)||JSON.stringify(result.columns)!==JSON.stringify(snapshot.columns)||JSON.stringify(result.rows)!==JSON.stringify(snapshot.rows))throw Error('Data ekspor tidak sesuai snapshot. Tidak ada file yang diunduh.');
 return result;
}

// v4 previews are bound to their content hash; legacy views may change at save time.
export function reportSaveReceipt(preview,result){
 if(!preview||preview.id||typeof result?.id!=='string'||!result.id.trim()||!validReportDetail(result,{code:preview.code,id:result.id})||result.definition_version!==preview.definition_version||canonicalJson(result.filter)!==canonicalJson(preview.filter)||result.internal_export!==preview.internal_export)throw Error('Respons snapshot tidak dapat diverifikasi. Periksa riwayat snapshot sebelum membuat snapshot baru.');
 const changed=canonicalJson(result.rows)!==canonicalJson(preview.rows)||canonicalJson(result.columns)!==canonicalJson(preview.columns);
 if(preview.definition_version===4&&(changed||!preview.preview_hash||result.preview_hash!==preview.preview_hash||canonicalJson(result.metrics)!==canonicalJson(preview.metrics)))throw Error('Respons snapshot tidak sesuai preview. Periksa riwayat sebelum membuat snapshot baru.');
 return {snapshot:result,changed};
}
