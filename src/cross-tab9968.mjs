// One origin-wide opaque revision, never a user identifier, command key or payload.
export const CROSS_TAB_KEY='valora:workspace-revision:v1';
export const CROSS_TAB_LOCK='valora:workspace-write:v1';
const error=code=>Object.assign(new Error('Workspace tidak aktual atau koordinasi tab tidak tersedia. Muat ulang sebelum melanjutkan.'),{code});
export function createCrossTab({storage,locks,uuid,onFault=()=>{}}){
 let initialized=false,revision=null,fault=null;
 function fail(code){if(!fault){fault=code;onFault(code)}throw error(fault)}
 function read(){try{return storage().getItem(CROSS_TAB_KEY)}catch{return fail('TAB_STORAGE_UNAVAILABLE')}}
 function check(){if(fault)throw error(fault);const next=read();if(!initialized){revision=next;initialized=true}else if(next!==revision)fail('TAB_DATA_STALE');}
 function observe(){if(!initialized||fault)return;try{check()}catch{/* fault is latched */}}
 function advance(){const next=uuid();try{storage().setItem(CROSS_TAB_KEY,next);revision=next}catch{return fail('TAB_STORAGE_UNAVAILABLE')}}
 async function run(fn,{write=false}={}){
  check();
  if(!write){const started=revision;const result=await fn();check();
   // A same-tab mutation may advance revision while this GET is in flight.
   // Reject the old response without quarantining the tab that made the write.
   if(started!==revision)throw new DOMException('Read superseded by a workspace mutation','AbortError');
   return result}
  let manager;try{manager=locks()}catch{fail('TAB_LOCK_UNAVAILABLE')}if(!manager?.request)fail('TAB_LOCK_UNAVAILABLE');
  let entered=false;try{return await manager.request(CROSS_TAB_LOCK,{mode:'exclusive'},async()=>{entered=true;
   check();let result;
   try{result=await fn()}catch(e){if(e?.code==='OPERATION_OUTCOME_UNKNOWN'||e?.status>=500||e?.name==='AbortError')advance();throw e}
   // Publish before releasing the lock. No retries, no automatic replay.
   advance();check();return result;
  });}catch(e){if(!entered)fail('TAB_LOCK_UNAVAILABLE');throw e}
 }
 return {run,observe,get fault(){return fault}};
}
