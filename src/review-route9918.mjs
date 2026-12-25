// Only opaque IDs of records already authorized by the server worklist are routed.
export const reviewEntityRoutes=Object.freeze([
 {page:'kyc-review',entity:'request',segment:'request',collection:'requests'},
 {page:'compliance',tab:'screenings',entity:'screening',segment:'screenings',collection:'screenings'},
 {page:'compliance',tab:'cases',entity:'case',segment:'cases',collection:'cases'},
]);
export const reviewEntityIdOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
export function parseReviewEntity(parts){
 const [page,segment,id]=parts;
 const rule=reviewEntityRoutes.find(r=>r.page===page&&r.segment===segment);
 if(parts.length!==3||!rule||!reviewEntityIdOK(id))return null;
 return {page,...(rule.tab?{tab:rule.tab}:{}),entity:rule.entity,id};
}
export function reviewEntityPath(route){
 const rule=reviewEntityRoutes.find(r=>r.page===route?.page&&r.entity===route.entity&&r.tab===route.tab);
 return rule&&reviewEntityIdOK(route.id)?`/workspace/${rule.page}/${rule.segment}/${route.id}`:null;
}
export function isReviewEntity(route){return !!reviewEntityPath(route)}
export function reviewEntityRecord(route,workspace){
 if(!isReviewEntity(route))return null;
 const rule=reviewEntityRoutes.find(r=>r.entity===route.entity);
 const rows=workspace?.[rule.collection];
 const matches=Array.isArray(rows)?rows.filter(x=>x?.id===route.id):[];
 if(matches.length!==1)throw Error('Catatan review tidak tersedia untuk akun ini.');
 return matches[0];
}
export function checkedScreeningContext(id,result){
 if(!reviewEntityIdOK(id)||result?.screening?.id!==id)throw Error('Konteks screening tidak cocok. Muat ulang.');
 return result;
}
