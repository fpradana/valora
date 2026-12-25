// Route restoration reads only; the existing API is authoritative for scope and actor.
import {isReviewEntity,reviewEntityRecord} from './review-route9918.mjs';
import {workspacePath} from './workspace-route9915.mjs';
export function entityReadPath(route){
 if(!route?.entity)return null;
 workspacePath(route); // validate pair and ID before building API path
 if(isReviewEntity(route))return null; // use authorized workspace list; screening context read separately
 return route.entity==='batch'?`imports/${route.id}`:`reports/snapshots/${route.id}`;
}
export function validateEntityRestore(route,entity,workspace){
 if(!route?.entity)return;
 if(isReviewEntity(route)){reviewEntityRecord(route,workspace);return;}
 const available=entity?.id===route.id&&(route.entity==='batch'?(Array.isArray(workspace)&&workspace.some(b=>b.id===route.id)):workspace?.catalog?.some(d=>d.code===entity.code));
 if(!available)throw Error(route.entity==='batch'?'Batch tidak tersedia untuk akun ini.':'Snapshot tidak tersedia untuk akun ini.');
}
export function confirmDiscard(dirty,confirm){return !dirty||confirm('Perubahan langkah ini belum disimpan. Tinggalkan tanpa menyimpan?')===true;}
