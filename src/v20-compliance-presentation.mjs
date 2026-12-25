import {kycWorklistRows} from './compliance-view9945.mjs';
import {lkuAmountError,lkuRowError} from './beta-report-client9998.mjs';
// Search only fields already disclosed in the scoped review register, never identity references.
export function kycQueueV20(rows,status='ALL',query=''){
 const q=String(query??'').trim().toLowerCase();
 return kycWorklistRows(rows,status).filter(r=>!q||[r.cif,r.target_cif,r.source_cif,r.maker].some(v=>String(v??'').toLowerCase().includes(q)));
}
export function queuePageV20(rows,page=1,size=12,selectedId=null){
 const pages=Math.max(1,Math.ceil(rows.length/size));const current=Math.max(1,Math.min(pages,Number.isSafeInteger(page)?page:1));const visible=rows.slice((current-1)*size,current*size);
 return {pages,page:current,visible,selected:visible.find(r=>r.id===selectedId)||visible[0]||null};
}
// Generated opening is a physical-chain reference, never an official or editable value.
export function lkuComparisonV20(row,generated){
 if(!row||!generated||row.currency!==generated.currency)return null;
 const exact=v=>typeof v==='string'&&/^(0|[1-9]\d*)$/.test(v)?BigInt(v):null;
 const opening=exact(generated.opening_generated),buy=exact(generated.purchase_generated),sell=exact(generated.sale_generated);
 const manual=lkuAmountError(row.opening)?null:BigInt(row.opening);
 const generatedClose=opening===null||buy===null||sell===null?null:opening+buy-sell;
 return {opening,manual,buy,sell,generatedClose:generatedClose===null||generatedClose<0n?null:generatedClose,delta:opening===null||manual===null?null:manual-opening,manualClose:lkuRowError(row)?null:BigInt(row.opening)+BigInt(row.purchase)-BigInt(row.sale)};
}
// Internal snapshot is not a goAML draft, review decision, or filing acknowledgement.
export function goamlEvidenceV20(preview){
 const p=preview?.code==='GOAML'&&Array.isArray(preview.rows)?preview:null;
 return {status:!p?'Belum ada preview':p.id?'Snapshot internal tersimpan':'Preview internal tersedia',rows:p?p.rows.length:null,id:p?.id||null,filing:'Terkunci · kebijakan belum disahkan'};
}
