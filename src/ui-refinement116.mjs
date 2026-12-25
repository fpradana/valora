// Presentation-only helpers: no financial or authorization decisions.
export function localTablePage(state,resetKey,defaultSize,total){
 const same=state?.key===resetKey&&state?.defaultSize===defaultSize;
 const limit=state?.defaultSize===defaultSize?state.limit:defaultSize;
 const pages=Math.max(1,Math.ceil(total/limit));
 return {key:resetKey,defaultSize,limit,pages,page:Math.max(1,Math.min(same?state.page:1,pages))};
}
export const tablePageOptions=(defaultSize,current)=>[...new Set([defaultSize,25,50,current])].sort((a,b)=>a-b);
export const showTableNavigation=(rows,total,page,remote)=>rows>0||Boolean(remote&&(total>0||page>1));
export function focusFirstError(root,errors,focusField){
 for(const [key,message] of Object.entries(errors||{}))if(message&&focusField(root,key))return true;
 const summary=root?.querySelector?.('[data-validation-summary]');
 if(!summary||!summary.getClientRects().length)return false;
 summary.focus({preventScroll:true});
 if(summary.ownerDocument.activeElement!==summary)return false;
 summary.scrollIntoView({block:'nearest',inline:'nearest'});return true;
}
// An acknowledged POST and a failed GET are different operations. Never invite a repeated POST.
export async function refreshFeedbackPage(read,page,status){
 const result=await read(page,status);
 if(!result||!Array.isArray(result.items)||!Number.isSafeInteger(result.page)||result.page!==page||!Number.isSafeInteger(result.total)||result.total<0||!Number.isSafeInteger(result.pages)||result.pages!==Math.max(1,Math.ceil(result.total/20))||typeof result.can_manage!=='boolean'||result.items.length>20)throw Error('Format daftar feedback tidak sesuai.');
 if(result.page>result.pages)return refreshFeedbackPage(read,1,status);
 return result;
}
export async function updateFeedbackThenRead(write,read){
 await write();
 try{return {result:await read(),acknowledged:true,error:''};}
 catch{return {result:null,acknowledged:true,error:'Status feedback sudah tersimpan. Daftar gagal diperbarui; muat ulang daftar, jangan ulangi perubahan.'};}
}

// Local sorting must never silently follow a positional column into another schema.
export const tableColumnSignature=columns=>JSON.stringify(columns);
export function localTableSort(state,columns,sortable){
 if(!state||state.schema!==tableColumnSignature(columns)||!Number.isSafeInteger(state.i)||state.i<0||state.i>=columns.length||![1,-1].includes(state.dir)||!sortable(state.i))return null;
 return {i:state.i,dir:state.dir};
}

// Retain the size selector after filtering or shrinking a locally paginated register.
export const showTablePagination=(total,limit,defaultSize,remote)=>Boolean(remote)||total>limit||total>defaultSize||limit!==defaultSize;
export function tableSortActionLabel(label,sort,index){
 const active=sort?.i===index&&[1,-1].includes(sort.dir);
 return `Urutkan ${label}${active?` (saat ini ${sort.dir===1?'menaik':'menurun'})`:''}; ${active&&sort.dir===1?'menurun':'menaik'}`;
}

// Empty local results still need a way to reset a nondefault page size.
export const showActiveTableNavigation=(rows,total,page,remote,limit,defaultSize)=>showTableNavigation(rows,total,page,remote)||(!remote&&limit!==defaultSize);
