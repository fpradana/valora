// Read-only lifecycle. Never use this for mutations, including audited previews.
export async function readScopedData(api,path,signal,validate=()=>true){
 signal.throwIfAborted();
 try{const data=await api(path,'GET',undefined,undefined,{signal});signal.throwIfAborted();if(!validate(data))throw Error('Format data server tidak sesuai. Coba muat ulang.');return data}
 catch(error){signal.throwIfAborted();throw error}
}
export function startScopedRead(api,path,publish,validate=()=>true){
 const controller=new AbortController();const {signal}=controller;
 const emit=value=>{if(!signal.aborted)publish(value)};
 emit({status:'loading',data:null,error:''});
 const done=(async()=>{try{const data=await readScopedData(api,path,signal,validate);emit({status:'success',data,error:''})}catch(error){emit({status:'error',data:null,error:error?.message||'Data gagal dimuat.'})}})();
 return {done,cancel:()=>controller.abort()};
}
export function scopedReadView(state,identity,enabled){
 if(!enabled)return {status:'idle',data:null,error:''};
 return state?.identity===identity?state.value:{status:'loading',data:null,error:''};
}
export const isReadArray=Array.isArray;
export const isReadDirectory=data=>!!data&&Array.isArray(data.items)&&Number.isSafeInteger(data.total)&&data.total>=0&&Number.isSafeInteger(data.page)&&data.page>=1&&Number.isSafeInteger(data.pages)&&data.pages>=0;
