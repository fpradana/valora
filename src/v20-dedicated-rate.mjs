import {dialogErrors,requiredText} from './form-validation993.mjs';
import {uintField} from './operational-preflight998.mjs';
export const canEditDedicatedRate=u=>['Manager','Admin'].includes(u?.role);
const idOK=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v);
const positive=(v,label)=>uintField(v,label,{positive:true});
export function selectDedicatedRate(rows,id,user){
 if(!canEditDedicatedRate(user)||!idOK(id)||!Array.isArray(rows))return null;
 const matches=rows.filter(r=>r?.id===id);if(matches.length!==1)return null;const r=matches[0];
 if(r.tenant!==user.tenant||(user.branch&&r.branch!==user.branch)||r.active!==true||!Number.isSafeInteger(r.version)||r.version<1||r.version>=Number.MAX_SAFE_INTEGER||!['branch','currency','grade'].every(k=>typeof r[k]==='string'&&r[k])||positive(r.face,'Pecahan')||positive(r.buy,'Beli')||positive(r.sell,'Jual')||BigInt(r.sell)<BigInt(r.buy))return null;
 return r;
}
export function dedicatedRateFields(row){return [{name:'buy',label:'Kurs beli IDR',value:row.buy,inputMode:'numeric',validate:v=>positive(v,'Kurs beli')},{name:'sell',label:'Kurs jual IDR',value:row.sell,inputMode:'numeric',validate:(v,values)=>positive(v,'Kurs jual')||(!positive(values.buy,'Kurs beli')&&BigInt(v)<BigInt(values.buy)?'Kurs jual tidak boleh lebih rendah dari kurs beli.':'')},{name:'reason',label:'Alasan perubahan',value:'',validate:v=>requiredText(v,'Alasan perubahan',200)}];}
export function dedicatedRateErrors(row,values){const e=dialogErrors(dedicatedRateFields(row),values);if(!e.buy&&!e.sell&&values.buy===row.buy&&values.sell===row.sell)e.buy='Ubah setidaknya satu harga.';return e;}
export function dedicatedRatePayload(row,values,user){if(!selectDedicatedRate([row],row?.id,user)||Object.keys(dedicatedRateErrors(row,values)).length)throw Error('Perubahan kurs tidak valid.');return {buy:values.buy,sell:values.sell,reason:values.reason.trim(),expected_version:row.version};}
export function dedicatedRateReceipt(before,payload,after,user){if(!selectDedicatedRate([after],before?.id,user)||!selectDedicatedRate([before],before?.id,user)||!['tenant','branch','currency','face','grade','quote_unit'].every(k=>after[k]===before[k])||payload.expected_version!==before.version||after.version!==before.version+1||after.buy!==payload.buy||after.sell!==payload.sell)return null;return {id:after.id,buy:after.buy,sell:after.sell,version:after.version};}

// Resolve an entire active currency group from a fresh scoped snapshot, not a filtered table.
export function selectDedicatedBulk(rows,id,user){
 const anchor=selectDedicatedRate(rows,id,user);if(!anchor)return null;
 const group=rows.filter(r=>r?.branch===anchor.branch&&r.currency===anchor.currency&&r.active===true);
 return group.length&&group.every(r=>selectDedicatedRate(rows,r.id,user))?group:null;
}
export function selectMasterStatus(rows,id,user){
 if(user?.role!=='Admin'||!Array.isArray(rows)||!idOK(id))return null;
 const matches=rows.filter(r=>r?.id===id);if(matches.length!==1)return null;const row=matches[0];
 return typeof row.active==='boolean'&&selectDedicatedRate([{...row,active:true}],id,user)?row:null;
}
export function masterStatusPayload(row,reason,user){
 if(!selectMasterStatus([row],row?.id,user)||requiredText(reason,'Alasan perubahan status',160))throw Error('Perubahan status master tidak valid.');
 return {synthetic:true,active:!row.active,expected_version:row.version,reason:reason.trim()};
}
export function masterStatusReceipt(before,payload,after,user){
 if(!selectMasterStatus([before],before?.id,user)||!selectMasterStatus([after],before.id,user)||payload.expected_version!==before.version||payload.active!==!before.active||after.active!==payload.active||after.version!==before.version+1||!['tenant','branch','currency','face','grade','buy','sell','quote_unit'].every(k=>after[k]===before[k]))return null;
 return {id:after.id,active:after.active,version:after.version};
}
