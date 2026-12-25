import {uintField} from './operational-preflight998.mjs';
import {requiredText} from './form-validation993.mjs';

// UI preflight of existing domain contracts. The server still owns balance,
// authorization, idempotency and optimistic concurrency.
export function settlementFormPresentation(title,fields,sub){
 if(title!=='Catat pembayaran aktual')return {fields,sub};
 const amount=fields.find(f=>f.name==='amount_idr');
 if(!amount)return {fields,sub};
 // Both editions initialize amount to the remaining allocation at open time.
 // Never derive the limit from the editable current input.
 const remaining=amount.settlementContext?.remaining??amount.value;
 const max=typeof remaining==='string'&&!uintField(remaining,'Sisa alokasi')?BigInt(remaining):null;
 const cash=fields.some(f=>f.name==='cash_received_idr')&&fields.some(f=>f.name==='change_idr');
 const amountError=v=>max===null?'Sisa alokasi tidak valid. Tutup form dan muat ulang detail.':uintField(v,'Nominal aktual IDR',{positive:true,max});
 const cashError=(v,label)=>uintField(v,label);
 const changeError=(v,values)=>{
  const own=cashError(v,'Kembalian');if(own)return own;
  if(amountError(values.amount_idr)||cashError(values.cash_received_idr,'Tunai diterima'))return '';
  const received=BigInt(values.cash_received_idr),change=BigInt(v);
  if(change>received)return 'Kembalian tidak boleh melebihi tunai diterima.';
  return received-change!==BigInt(values.amount_idr)?'Tunai diterima dikurangi kembalian harus sama dengan nominal aktual.':'';
 };
 const validators={amount_idr:amountError,evidence:v=>requiredText(v,'Referensi bukti sintetis',200),...(cash?{cash_received_idr:v=>cashError(v,'Tunai diterima'),change_idr:changeError}:{})};
 return {fields:fields.map(f=>Object.hasOwn(validators,f.name)?{...f,...(f.name==='amount_idr'||f.name==='cash_received_idr'||f.name==='change_idr'?{inputMode:'numeric'}:{}),validate:(v,values)=>f.validate?.(v,values)||validators[f.name](v,values)}:f),sub:[sub,'Periksa nominal dan bukti sebelum mencatat realisasi. Validasi saldo, izin, dan versi transaksi tetap dilakukan server.'].filter(Boolean).join(' ')};
}
