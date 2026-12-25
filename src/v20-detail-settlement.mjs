import {settlementLeg,settlementAvailable} from './v20-dedicated-operations.mjs';
// Read-only presentation. Unallocated plan is not an outstanding payment or accounting balance.
export function detailSettlementSummary(t){
 if(!Array.isArray(t?.legs)||typeof t.total_idr!=='string'||!/^\d+$/.test(t.total_idr))return null;
 let allocated=0n,realized=0n;const rows=[];
 for(const l of t.legs){const leg=settlementLeg(t,l?.id);if(!leg)return null;allocated+=BigInt(leg.allocated_idr);realized+=BigInt(leg.realized_idr);rows.push(leg);}
 const total=BigInt(t.total_idr);
 return {rows,allocated:String(allocated),realized:String(realized),remaining:String(allocated-realized),difference:String(total-allocated),differenceLabel:total<allocated?'Kelebihan alokasi':'Rencana belum dialokasikan'};
}
export function detailSettlementEnabled(t,id,user,blocked=false){return !blocked&&!!detailSettlementSummary(t)&&settlementAvailable(t,id,user);}
