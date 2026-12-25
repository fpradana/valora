import {settlementFormPresentation} from './v20-settlement-interaction.mjs';
import {mergeRequestFields} from './v20-customer-interaction.mjs';
import {dialogErrors} from './form-validation993.mjs';
import {mergeFieldLabels,selectedMergeFields} from './merge-selection112.mjs';
import {uintField} from './operational-preflight998.mjs';
const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
const fld=(name,label,value='',options=null)=>({name,label,value,options});
export const canSettleDedicated=u=>['Teller','Manager'].includes(u?.role);
export const canMergeDedicated=u=>['Manager','Admin'].includes(u?.role);
export function settlementLeg(t,id){
 if(!t||!idOK(id)||!Array.isArray(t.legs))return null;
 const matches=t.legs.filter(l=>l?.id===id);if(matches.length!==1)return null;
 const l=matches[0];if(!['BANK','CASH'].includes(l.method)||uintField(l.allocated_idr,'Alokasi')||uintField(l.realized_idr,'Realisasi')||BigInt(l.realized_idr)>BigInt(l.allocated_idr))return null;
 return {...l,remaining:(BigInt(l.allocated_idr)-BigInt(l.realized_idr)).toString()};
}
export function settlementAvailable(t,id,u){const l=settlementLeg(t,id);return !!(canSettleDedicated(u)&&t&&t.tenant===u.tenant&&(!u.branch||t.branch===u.branch)&&(!u.location||t.location===u.location)&&t.workflow==='SUBMITTED'&&['APPROVED','NOT_REQUIRED'].includes(t.review)&&Number.isSafeInteger(t.version)&&t.version>0&&t.version<Number.MAX_SAFE_INTEGER&&l&&l.remaining!=='0');}
export function dedicatedSettlementFields(t,id){const l=settlementLeg(t,id);if(!l||l.remaining==='0')return [];return settlementFormPresentation('Catat pembayaran aktual',[{...fld('amount_idr','Nominal aktual IDR',l.remaining),settlementContext:{remaining:l.remaining}},...(l.method==='CASH'&&t.direction==='BNS'?[fld('cash_received_idr','Tunai diterima',l.remaining),fld('change_idr','Kembalian','0')]:[]),fld('evidence','Referensi bukti sintetis')]).fields;}
export function dedicatedSettlementPayload(t,id,values,u){const fields=dedicatedSettlementFields(t,id);if(!settlementAvailable(t,id,u)||Object.keys(dialogErrors(fields,values)).length)throw Error('Settlement belum dapat dicatat.');return {...Object.fromEntries(fields.map(f=>[f.name,values[f.name]])),expected_version:t.version};}
export function dedicatedSettlementReceipt(before,legId,payload,after){const old=settlementLeg(before,legId),next=settlementLeg(after,legId);if(!old||!next||!after||payload?.expected_version!==before.version||!Number.isSafeInteger(after.version)||after.id!==before.id||after.tenant!==before.tenant||after.branch!==before.branch||after.location!==before.location||after.version!==before.version+1||next.method!==old.method||next.allocated_idr!==old.allocated_idr||uintField(payload?.amount_idr,'Nominal',{positive:true})||BigInt(next.realized_idr)!==BigInt(old.realized_idr)+BigInt(payload.amount_idr))return null;return {id:after.id,leg:legId,amount:payload.amount_idr,remaining:next.remaining,version:after.version};}
export function dedicatedMergeFields(rows){return mergeRequestFields(fld,rows);}
export function validDedicatedMergePreview(p,values){
 if(!p?.target||!p?.source||!values||p.target?.id!==values.target_id||p.source?.id!==values.source_id||p.target.id===p.source.id||p.policy!=='ARCHIVE_SOURCE_PRESERVE_HISTORY'||!/^([a-f0-9]{64})$/.test(p.fingerprint||'')||!Array.isArray(p.blockers)||!p.blockers.every(x=>typeof x==='string')||!Array.isArray(p.selectable_fields)||new Set(p.selectable_fields).size!==p.selectable_fields.length)return false;
 if(![p.target,p.source].every(c=>idOK(c.id)&&typeof c.cif==='string'&&typeof c.label==='string'&&typeof c.branch==='string'&&typeof c.type==='string'&&['transactions','documents','requests','screenings','cases'].every(k=>Number.isSafeInteger(c.counts?.[k])&&c.counts[k]>=0)))return false;
 return p.target.branch===p.source.branch&&p.target.type===p.source.type&&p.selectable_fields.every(k=>Object.hasOwn(mergeFieldLabels,k)&&typeof p.source.profile?.[k]==='string');
}
export function dedicatedMergePayload(fields,values,preview,selected){if(Object.keys(dialogErrors(fields,values)).length||!validDedicatedMergePreview(preview,values)||preview.blockers.length)throw Error('Periksa perbandingan CIF sebelum mengajukan.');const source_fields=selectedMergeFields(selected,preview.selectable_fields,(_code,message)=>{throw Error(message)});return {target_id:values.target_id,source_id:values.source_id,reason:values.reason.trim(),synthetic:true,preview_hash:preview.fingerprint,source_fields};}
export function dedicatedMergeReceipt(r,p,u){if(!r||!p||!u||!idOK(r.id)||typeof r.target_cif!=='string'||typeof r.source_cif!=='string'||(u.branch&&r.branch!==u.branch)||r.tenant!==u.tenant||r.maker!==u.id||r.status!=='PENDING'||r.version!==1||r.target_id!==p.target_id||r.source_id!==p.source_id||r.preview_hash!==p.preview_hash||r.reason!==p.reason||JSON.stringify(r.source_fields??[])!==JSON.stringify(p.source_fields))return null;return {id:r.id,target:r.target_cif,source:r.source_cif,status:r.status};}
