import {historyUrl,nextHistoryIndex,validEntryIndex} from './workspace-history9920.mjs';
import {parseWorkspaceRoute} from './workspace-route9915.mjs';
// Never hand external, ambiguous, or unregistered destinations to Next router.
export function isNativeWorkspaceUrl(path){
 if(typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')||/[\\#\u0000-\u001f\u007f]/.test(path))return false;
 const pathname=path.split('?')[0];
 return !!parseWorkspaceRoute(pathname);
}

// Native Next owns URL changes. Only annotate the committed entry, preserving its tree.
export function annotateHistoryEntry(history,index,entryId){
 if(!validEntryIndex(index))throw Error('Indeks riwayat tidak valid.');
 const state=history.state||{};
 if(state.valoraIndex!==index||(entryId&&state.valoraEntryId!==entryId))history.replaceState({...state,valoraIndex:index,...(entryId?{valoraEntryId:entryId}:{})},'');
}
export function matchesRouterLocation(pathname,search,location){
 return pathname===location.pathname&&new URLSearchParams(search).toString()===new URLSearchParams(location.search).toString();
}
export function sameNativeUrl(left,right){
 try{const a=new URL(left,'http://workspace.invalid'),b=new URL(right,'http://workspace.invalid');return a.origin===b.origin&&matchesRouterLocation(a.pathname,a.search,b)&&a.hash===b.hash;}catch{return false;}
}

// A timed-out or interrupted Next operation cannot be cancelled reliably. Quarantine
// the current document until the operator performs a fresh document navigation.
export function createNativeNavigation({read,write,stamp,onPending=()=>{},onCommit=()=>{},onFailure=()=>{},timeoutMs=15000,schedule=setTimeout,unschedule=clearTimeout}){
 let pending=null,queued=null,fault=null;
 function clearFlight(){if(pending?.timer!=null)unschedule(pending.timer);pending=null;queued=null;}
 function fail(reason,error){
  if(fault)return;
  clearFlight();fault={reason,error};onPending(false);onFailure(fault);
 }
 function request(path,replace=false,indexOverride){
  if(fault)return false;
  if(!isNativeWorkspaceUrl(path)||(indexOverride!=null&&!validEntryIndex(indexOverride)))throw Error('Tujuan navigasi tidak valid.');
  if(pending){queued=sameNativeUrl(pending.path,path)?null:{path,replace,indexOverride};return true;}
  try{
   const current=read(),same=sameNativeUrl(historyUrl(current),path);
   const index=indexOverride??nextHistoryIndex(current.index,same||replace);
   if(same){onCommit(stamp(index));return true;}
   const flight={path,index,timer:null};pending=flight;onPending(true);
   flight.timer=schedule(()=>{if(pending===flight)fail('timeout');},timeoutMs);
   flight.timer?.unref?.();
   write(replace?'replace':'push',path);return true;
  }catch(error){fail('router-error',error);throw error;}
 }
 function observe(target){
  if(fault||!pending||!sameNativeUrl(historyUrl(target),pending.path))return false;
  const flight=pending,next=queued;
  clearFlight();
  try{
   // A delayed hook may be observing a location that has since been replaced.
   if(!sameNativeUrl(historyUrl(read()),historyUrl(target))){fail('location-changed');return false;}
   onCommit(stamp(flight.index));
   if(next)request(next.path,next.replace,next.indexOverride);
   if(!pending&&!fault)onPending(false);
   return true;
  }catch(error){fail('router-error',error);return false;}
 }
 function cancel(){clearFlight();onPending(false);}
 function interrupt(){if(pending)fail('interrupted');return !!fault;}
 function reset(){cancel();fault=null;}
 return {request,observe,cancel,interrupt,reset,quarantine:fail,get pending(){return pending!==null},get fault(){return fault}};
}
