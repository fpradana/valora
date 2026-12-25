// Browser-safe validation and a bounded, single branch/currency batch contract.
export const MAX_RATE_BATCH=100;
const positive=x=>typeof x==='string'&&/^[1-9]\d{0,17}$/.test(x);
export function bulkRateErrors(rows,inputs,reason){
 const errors={};let changes=[];
 if(typeof reason!=='string'||!reason.trim()||reason.length>200)errors.reason='Alasan perubahan wajib diisi (maksimal 200 karakter).';
 for(const r of rows){const {buy='',sell=''}=inputs[r.id]||{};if(buy===''&&sell==='')continue;
  const b=buy===''?r.buy:buy,s=sell===''?r.sell:sell;
  if(!positive(b))errors[r.id+'-buy']='Kurs beli harus bilangan bulat positif (maksimal 18 digit).';
  if(!positive(s))errors[r.id+'-sell']='Kurs jual harus bilangan bulat positif (maksimal 18 digit).';
  if(!errors[r.id+'-buy']&&!errors[r.id+'-sell']){if(BigInt(s)<BigInt(b))errors[r.id+'-sell']='Kurs jual tidak boleh di bawah kurs beli.';else if(b!==r.buy||s!==r.sell)changes.push({rate_id:r.id,expected_version:r.version,buy:b,sell:s});}
 }
 if(!changes.length&&!Object.keys(errors).some(k=>k!=='reason'))errors.batch='Isi minimal satu perubahan harga.';
 if(changes.length>MAX_RATE_BATCH)errors.batch='Maksimal 100 perubahan per batch.';
 return {errors,changes};
}
export function applyQuickRate(rows,inputs,buy,sell){const errors={};if(buy!==''&&!positive(buy))errors.quickBuy='Kurs beli tidak valid.';if(sell!==''&&!positive(sell))errors.quickSell='Kurs jual tidak valid.';if(!buy&&!sell)errors.quickBuy='Isi setidaknya satu harga cepat.';if(Object.keys(errors).length)return {errors,inputs};return {errors,inputs:Object.fromEntries(rows.map(r=>[r.id,{...inputs[r.id],...(buy!==''?{buy}:{}),...(sell!==''?{sell}:{})}]))};}
export function validBulkRateResult(result,payload,user){return !!result&&typeof result.id==='string'&&!!result.id&&result.tenant===user.tenant&&result.branch===payload.branch&&result.currency===payload.currency&&Array.isArray(result.rates)&&result.rates.length===payload.changes.length&&new Set(result.rates.map(r=>r?.id)).size===result.rates.length&&payload.changes.every(c=>result.rates.some(r=>r&&r.id===c.rate_id&&r.tenant===user.tenant&&r.branch===payload.branch&&r.currency===payload.currency&&r.version===c.expected_version+1&&r.buy===c.buy&&r.sell===c.sell));}
