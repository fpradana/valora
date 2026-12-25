// Shared, read-only invoice projection. No current KYC lookup, payment reference, or review reason.
export function invoiceDetail72(t){
 const byCurrency=new Map();for(const l of t.lines||[]){const v=byCurrency.get(l.currency)||{currency:l.currency,pieces:0n,volume_fc:0n,subtotal_idr:0n};v.pieces+=BigInt(l.pieces);v.volume_fc+=BigInt(l.volume_fc??BigInt(l.face)*BigInt(l.pieces));v.subtotal_idr+=BigInt(l.subtotal_idr);byCurrency.set(l.currency,v)}
 const legs=(t.legs||[]).map(({method,direction,allocated_idr,realized_idr})=>({method,direction,allocated_idr,realized_idr,remaining_idr:String(BigInt(allocated_idr)-BigInt(realized_idr))}));
 const total=(key)=>String(legs.reduce((a,l)=>a+BigInt(l[key]),0n));
 return {business_date:t.business_date??null,branch:t.branch,location:t.location,representation:t.representation||'SELF',source_funds:t.source_funds||null,purpose:t.purpose||null,currency_totals:[...byCurrency.values()].map(x=>({currency:x.currency,pieces:String(x.pieces),volume_fc:String(x.volume_fc),subtotal_idr:String(x.subtotal_idr)})),payment_legs:legs,payment_totals:{allocated_idr:total('allocated_idr'),realized_idr:total('realized_idr'),remaining_idr:total('remaining_idr')}};
}
