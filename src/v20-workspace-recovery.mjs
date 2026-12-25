import {validLedgerEntries,validCorrectionCases} from './v20-ledger-integrity.mjs';
import {readWorkspaceTab} from './workspace-reads9922.mjs';

// Only GETs; publish a complete workspace snapshot, never a partially refreshed one.
export async function readSupplementedWorkspace(api,page,tab,checkRead=()=>{}){
 if(!['settings','accounting'].includes(page))throw Error('Workspace tidak didukung.');
 const result=await api(page==='settings'?'admin/workspace':'accounting/entries');
 checkRead();
 if(page==='settings'){
  const extras=await readWorkspaceTab(api,page,tab);
  checkRead();
  return {data:{...result,...extras}};
 }
 const cases=await api('corrections');
 checkRead();
 if(!validLedgerEntries(result)||!validCorrectionCases(cases))throw Error('Format ledger atau antrean koreksi tidak sesuai.');
 return {data:result,meta:{cases}};
}
// A read retry must retain the fact that the preceding write was acknowledged.
export function workspaceRecoveryState(previous,next){
 if(previous?.page===next.page&&previous.acknowledged)return {...next,acknowledged:true};
 return next;
}
export const isWorkspaceSessionFailure=e=>e?.name==='AbortError'||e?.status===401||e?.code==='SESSION_SCOPE_CHANGED';
