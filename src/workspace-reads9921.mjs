// Read-only supplemental data plan. Required summary data stays available on every tab.
export function workspaceExtraReads(page,tab){
 if(page==='stock')return tab==='transfer'?{transfers:'stock/transfers',chain:'stock/reconciliation/chain'}:tab==='history'?{history:'stock/history/detail',chain:'stock/reconciliation/chain'}:{};
 if(page==='cash')return {shifts:'shifts',reconciliations:'cash/reconciliations',...(['movements','shifts','reconciliation'].includes(tab)?{cashChain:'cash/reconciliation/chain'}:{}),...(tab==='pending'?{pending:'cash/pending'}:{})};
 return {};
}
export async function loadWorkspaceExtras(api,page,tab){
 const pairs=Object.entries(workspaceExtraReads(page,tab));
 return Object.fromEntries(await Promise.all(pairs.map(async ([key,path])=>[key,await api(path)])));
}
export function stockCountHistoryPath(selected,filters={},page=1,limit=12){
 if(!selected?.branch||!selected?.location)return null;
 return 'stock/count/history?'+new URLSearchParams({...filters,location:selected.location,branch:selected.branch,page:String(page),limit:String(limit)});
}
// One latest-only request owner per mounted directory, including explicit retry/pagination.
export function createLatestRead(){let generation=0;return {begin(){const id=++generation;return ()=>id===generation},invalidate(){generation++}}}
