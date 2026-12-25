// A stale allocation is a suggestion only. It is never a settlement leg.
export function draftPaymentInputs(t){
 const saved=t.legs?.length?t.legs:t.payment_plan_advisory?.legs;
 return saved?.length?saved.map(({method,allocated_idr})=>({method,allocated_idr})):[{method:'CASH',allocated_idr:t.total_idr}];
}
export function invalidateDraftPayment(t,nextLines,nextTotal){
 if(t.legs.length){
  t.payment_plan_advisory={previous_total_idr:t.total_idr,legs:t.legs.map(({method,allocated_idr})=>({method,allocated_idr}))};
 }
 t.lines=nextLines;t.total_idr=nextTotal;t.legs=[];
}
