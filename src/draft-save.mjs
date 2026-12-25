// Shared by the React wizard and regression tests. No server-only dependencies.
export function draftStepCommand(step,t,lines,legs,info,rates=[]){
 if(step===1){const same=t.lines.length===lines.length&&lines.every((l,i)=>l.rate_id===t.lines[i]?.rate_id&&l.pieces===t.lines[i]?.pieces&&rates.find(r=>r.id===l.rate_id)?.version===t.lines[i]?.rate_version);return same?null:{op:'lines',method:'PUT',body:{lines}}}
 if(step===2){const same=t.legs.length===legs.length&&legs.every((l,i)=>l.method===t.legs[i]?.method&&l.allocated_idr===t.legs[i]?.allocated_idr);return same?null:{op:'payment-plan',method:'PUT',body:{legs}}}
 if(step===3)return {op:'info',method:'PATCH',body:{...info,synthetic:true,complete:info.docs===true}};
 return null;
}
export async function saveDraftStep(step,t,lines,legs,info,rates,send){const cmd=draftStepCommand(step,t,lines,legs,info,rates);return cmd?await send(cmd.op,cmd.method,cmd.body):t}

// The UI operation gate is owned by this command; saveActive and exitDraft are
// ungated inner operations. Await persistence before navigation; a rejected save
// must never discard the editor. Navigation errors propagate to the same gate.
export function runDraftExit(call,saveActive,exitDraft){
 return call(async()=>{await saveActive();await exitDraft()});
}
