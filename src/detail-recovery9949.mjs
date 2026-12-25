import {isWorkspaceSessionFailure} from './v20-workspace-recovery.mjs';
// A confirmed write and its follow-up read are separate outcomes. Never replay a write here.
export function requireDetailRevision(t,minimumVersion){
 if(minimumVersion!==undefined&&(!Number.isSafeInteger(minimumVersion)||!Number.isSafeInteger(t?.version)||t.version<minimumVersion))throw Error('Versi detail belum mencerminkan penyimpanan. Muat ulang detail.');
 return t;
}
export async function refreshDetailAfterWrite(read,id,minimumVersion){
 try{const detail=await read(id,minimumVersion);if(detail?.id!==id)throw Error('ID detail tidak sesuai.');requireDetailRevision(detail,minimumVersion);return {ok:true};}
 catch(e){if(isWorkspaceSessionFailure(e))throw e;return {ok:false,id,minimumVersion,message:e?.message||'Detail gagal diperbarui.'};}
}
export async function acknowledgedDetailMutation(write,read,id,minimumVersion){
 await write(); // Failure or unknown outcome belongs to existing command recovery.
 return refreshDetailAfterWrite(read,id,minimumVersion);
}
