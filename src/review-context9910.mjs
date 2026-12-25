// UI contracts only. The server remains authoritative for every read and mutation.
export function reviewActions(t,u){
 const pending=!!t&&['Manager','Compliance'].includes(u?.role)&&t.workflow==='SUBMITTED'&&t.review==='PENDING';
 const independent=pending&&t.creator!==u.id;
 const beforeRealization=independent&&t.payment==='UNPAID'&&t.physical!=='HANDED_OVER';
 return {pending,decide:independent,amend:beforeRealization,reject:beforeRealization};
}
export function reviewReturnQuery(applied,view){
 return {...applied,page:view.page,limit:view.limit,sort:view.sort==='newest'?'':view.sort};
}
export function nextReviewOrigin(previous,page,applied,view){
 if(page==='review')return reviewReturnQuery(applied,view);
 return ['detail','invoice'].includes(page)?previous:null;
}
export async function readReviewCustomer(api,id,signal){
 const path='customers/'+encodeURIComponent(id);
 const read=p=>signal?api(p,'GET',undefined,undefined,{signal}):api(p);
 signal?.throwIfAborted();
 const [c,k]=await Promise.all([read(path),read(path+'/kyc')]);
 signal?.throwIfAborted();
 if(c?.id!==id||k?.customer_id!==id)throw Error('Konteks nasabah tidak cocok. Muat ulang sebelum melanjutkan.');
 const p=k.profile||{};
 // Display projection: do not retain identity references, raw document payloads or request notes.
 return {id,cif:c.cif,label:c.label,type:c.type,branch:c.branch,archived:!!c.archived,status:k.status,version:k.profile_version,pending:!!k.pending,profile:{identity_type:p.identity_type,nationality:p.nationality,occupation:p.occupation,region:p.region,address:p.address,contact:p.contact,birth_date:p.birth_date,birth_place:p.birth_place,gender:p.gender,identity_display:p.identity_ref==='•••• DEMO'?'•••• DEMO':undefined},documents:{total:k.document_summary?.total??0,verified:k.document_summary?.verified??0,pending:k.document_summary?.pending??0,rejected:k.document_summary?.rejected??0}};
}
