import {canCreateAdminDraft} from './permission-runtime-v20.mjs';
import {inScope,requireThat} from './domain.mjs';
export function stockAdvisory(s,u){
 requireThat(u.role==='Teller'||canCreateAdminDraft(s,u),'SCOPE_DENIED','Info stok transaksi hanya untuk teller.',403);
 const rates=new Map(s.rates.filter(r=>r.tenant===u.tenant&&r.branch===u.branch&&r.active).map(r=>[r.id,r]));
 return s.stock.filter(r=>inScope(u,r)&&rates.has(r.rate_id)).map(r=>{const rate=rates.get(r.rate_id);return {rate_id:r.rate_id,currency:rate.currency,face:rate.face,grade:rate.grade,buy:rate.buy,sell:rate.sell,rate_version:rate.version,physical:r.physical,reserved:r.reserved,available:String(BigInt(r.physical)-BigInt(r.reserved))}});
}
