// History traversal is serialized; only the latest target can reveal its content.
export function createHistoryQueue({restore,onStart=()=>{},onFinish=()=>{}}){
 let pending=null,running=false,generation=0;
 async function enqueue(target){
  pending=target;generation++;
  if(running)return;
  running=true;onStart();
  try{while(pending){const next=pending,token=generation;pending=null;let error=null;
    try{await restore(next,()=>token===generation)}catch(e){error=e}
    if(token===generation)onFinish(error,next);
  }}finally{running=false}
 }
 return {enqueue,cancel(){pending=null;generation++;},get running(){return running}};
}
export const validEntryIndex=n=>Number.isSafeInteger(n)&&n>=0;
export const historyTarget=(location,state,browserIndex,browserKey)=>({pathname:location.pathname,search:location.search,index:validEntryIndex(state?.valoraIndex)?state.valoraIndex:null,...(validEntryIndex(browserIndex)?{browserIndex}: {}),...(typeof browserKey==='string'&&browserKey?{browserKey}: {}),...(!browserKey&&typeof state?.valoraEntryId==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(state.valoraEntryId)?{entryId:state.valoraEntryId}:{})});
const hasBrowserPositions=(a,b)=>validEntryIndex(a?.browserIndex)&&validEntryIndex(b?.browserIndex);
export function sameHistoryEntry(a,b){return !!a&&!!b&&historyUrl(a)===historyUrl(b)&&(a.browserKey&&b.browserKey?a.browserKey===b.browserKey:a.entryId&&b.entryId?a.entryId===b.entryId:hasBrowserPositions(a,b)?a.browserIndex===b.browserIndex:a.index===b.index)}
export const historyUrl=t=>t.pathname+t.search;
export function nextHistoryIndex(index,preserve=false){const base=validEntryIndex(index)?index:0;if(!preserve&&base===Number.MAX_SAFE_INTEGER)throw Error('Indeks riwayat tidak valid. Muat ulang workspace.');return base+(preserve?0:1);}
export function historyWrite(current,path,replace=false){
 const same=historyUrl(current)===path;
 return {method:replace||same?'replaceState':'pushState',index:nextHistoryIndex(current.index,replace||same),path};
}
export function historyRollback(current,target){
 // On browsers with Navigation API, actual entry positions take precedence over
 // framework-managed history.state metadata. This avoids overshooting after branching.
 if(hasBrowserPositions(current,target)){const delta=current.browserIndex-target.browserIndex;if(delta)return {delta};}
 else if(validEntryIndex(current.index)&&validEntryIndex(target.index)&&current.index!==target.index)return {delta:current.index-target.index};
 return {replace:historyUrl(current),index:validEntryIndex(current.index)?current.index:0};
}

// Prefer a stable browser entry key; numeric history positions are a legacy fallback.
export function rollbackNavigation(current,target,navigation,history){
 if(current.browserKey&&target.browserKey&&typeof navigation?.traverseTo==='function'){
  if(current.browserKey===target.browserKey) return {replace:historyUrl(current),index:validEntryIndex(current.index)?current.index:0};
  const entry=navigation.entries().find(e=>e.key===current.browserKey);
  if(!entry||!entry.sameDocument)throw Error('Committed history entry is unavailable');
  const result=navigation.traverseTo(current.browserKey);
  // Both promises can reject on cancellation; observe both.
  return {traversal:Promise.all([result.committed,result.finished])};
 }
 const action=historyRollback(current,target);
 if(action.delta){history.go(action.delta);return {traversal:null};}
 return action;
}
