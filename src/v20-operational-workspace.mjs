// Read-only scope keys. Location names are not globally unique.
export const stockLocationKey=r=>JSON.stringify([r.branch,r.location]);
export function stockLocationOptions(rows){const map=new Map(rows.map(r=>[stockLocationKey(r),`${r.branch} / ${r.location}`]));return [['','Semua loket'],...[...map].sort((a,b)=>a[1].localeCompare(b[1],'id-ID'))]}
export function filterStockPositions(rows,{query='',lowOnly=false,currency='',location=''}={}){const q=query.trim().toLowerCase();return rows.filter(r=>[r.branch,r.location,r.currency,r.face,r.grade].join(' ').toLowerCase().includes(q)&&(!lowOnly||BigInt(r.available)<BigInt(r.minimum))&&(!currency||r.currency===currency)&&(!location||stockLocationKey(r)===location))}
const text=v=>typeof v==='string'&&v.trim().length>0;
const nullableText=v=>v===null||text(v);
const timestamp=v=>text(v)&&Number.isFinite(Date.parse(v));
const decisions=['ACKNOWLEDGED','RECOUNT_REQUIRED'];
const statuses=['PENDING','NOT_REQUIRED','LEGACY_UNATTRIBUTED',...decisions,'RECOUNT_RECORDED'];
export function validCashReviewDetail(d,expected){
 if(!d||!expected||!text(expected.id)||!text(expected.branch)||!text(expected.location)||d.id!==expected.id||d.branch!==expected.branch||d.location!==expected.location||!statuses.includes(d.status)||!nullableText(d.actor)||!nullableText(d.parent_reconciliation_id)||typeof d.can_review!=='boolean'||typeof d.can_recount!=='boolean')return false;
 if(d.can_review&&d.status!=='PENDING'||d.can_recount&&d.status!=='RECOUNT_REQUIRED')return false;
 if(d.review!==null&&(!d.review||!text(d.review.actor)||!timestamp(d.review.at)||!decisions.includes(d.review.decision)||!text(d.review.reason)))return false;
 if(d.recount!==null&&(!d.recount||!text(d.recount.id)||!text(d.recount.actor)||!timestamp(d.recount.at)||!text(d.recount.reason)))return false;
 if(d.status==='RECOUNT_RECORDED'?(d.recount===null||d.review?.decision!=='RECOUNT_REQUIRED'):d.recount!==null)return false;
 if(decisions.includes(d.status)&&d.review?.decision!==d.status)return false;
 if(['PENDING','NOT_REQUIRED','LEGACY_UNATTRIBUTED'].includes(d.status)&&d.review!==null)return false;
 return true;
}
