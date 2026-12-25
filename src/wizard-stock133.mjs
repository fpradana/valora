// Browser-safe validation of the authorized, advisory-only GET response.
const text=v=>typeof v==='string'&&v.trim().length>0;
const uint=v=>typeof v==='string'&&/^(0|[1-9]\d{0,17})$/.test(v);
const positive=v=>uint(v)&&BigInt(v)>0n;
export function validWizardStock(rows){
 if(!Array.isArray(rows))return false;
 const seen=new Set();
 for(const r of rows){
  if(!r||![r.rate_id,r.currency,r.grade].every(text)||seen.has(r.rate_id)||![r.face,r.buy,r.sell].every(positive)||![r.physical,r.reserved,r.available].every(uint)||!Number.isSafeInteger(r.rate_version)||r.rate_version<1)return false;
  if(BigInt(r.sell)<BigInt(r.buy)||BigInt(r.physical)-BigInt(r.reserved)!==BigInt(r.available))return false;
  seen.add(r.rate_id);
 }
 return true;
}
export function wizardStockSummary(rows){
 const available=rows.filter(r=>BigInt(r.available)>0n);
 return {currencies:new Set(available.map(r=>r.currency)).size,denominations:available.length,positions:rows.length};
}
// Only an explicit, known rejection may direct the operator back to editing.
// Never replay a mutation or infer rejection from a network/unknown outcome.
export function submitRecovery(error){
 if(error?.status!==409)return null;
 if(error.code==='RATE_CHANGED')return 'Kurs berubah. Muat ulang kurs, periksa rincian valas dan simpan ulang. Sesuaikan pembayaran sebelum mengajukan kembali.';
 if(error.code==='STOCK_SHORT')return 'Stok tersedia tidak mencukupi. Periksa Info stok & kurs dan sesuaikan jumlah lembar sebelum mengajukan kembali.';
 return null;
}
