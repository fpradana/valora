export const MAX_STOCK_BATCH=100;
const uint=v=>typeof v==='string'&&/^(0|[1-9]\d{0,17})$/.test(v);
const positive=v=>uint(v)&&v!=='0';
export function stockBatchPlan(rows,inputs,reason,evidence){
 const errors={},changes=[];
 for(const [key,value] of Object.entries({reason,evidence}))if(typeof value!=='string'||!value.trim()||value.length>200)errors[key]='Wajib diisi (maksimal 200 karakter).';
 for(const r of rows){const {direction='ADD',pieces=''}=inputs[r.id]||{};if(pieces==='')continue;
  if(!['ADD','REMOVE'].includes(direction)){errors[r.id+'-direction']='Pilih arah yang valid.';continue;}
  if(!positive(pieces)){errors[r.id+'-pieces']='Jumlah harus bilangan bulat positif, maksimal 18 digit.';continue;}
  if(!uint(r.physical)||!uint(r.reserved)||BigInt(r.physical)<BigInt(r.reserved)){errors[r.id+'-pieces']='Posisi stok tidak valid. Muat ulang.';continue;}
  const next=BigInt(r.physical)+(direction==='ADD'?1n:-1n)*BigInt(pieces);
  if(next<BigInt(r.reserved)||!uint(String(next))){errors[r.id+'-pieces']='Saldo akhir harus dalam batas 18 digit dan tidak di bawah reservasi.';continue;}
  changes.push({stock_id:r.id,direction,pieces,expected_physical:r.physical,expected_reserved:r.reserved});
 }
 if(!changes.length&&!Object.keys(errors).some(k=>k!=='reason'&&k!=='evidence'))errors.batch='Isi minimal satu penyesuaian.';
 if(changes.length>MAX_STOCK_BATCH)errors.batch='Maksimal 100 penyesuaian per batch.';
 return {errors,changes};
}
export function validStockBatchResult(r,p,user){return !!r&&typeof r.id==='string'&&!!r.id&&r.tenant===user.tenant&&r.branch===p.branch&&r.location===p.location&&Array.isArray(r.positions)&&r.positions.length===p.changes.length&&new Set(r.positions.map(x=>x?.id)).size===r.positions.length&&p.changes.every(c=>r.positions.some(x=>x&&x.id===c.stock_id&&x.tenant===user.tenant&&x.branch===p.branch&&x.location===p.location&&x.reserved===c.expected_reserved&&x.physical===String(BigInt(c.expected_physical)+(c.direction==='ADD'?1n:-1n)*BigInt(c.pieces))));}
