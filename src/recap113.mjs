import {reportBucket78} from './report-bucket78.mjs';
// Add frequency columns after the existing columns to retain legacy column indices.
// Counts are distinct transactions, not denomination lines. No FX-equivalent assumptions.
export function withRecapCounts(report,transactions){
 if(report.code!=='SUMMARY')return report;
 const groups=new Map();
 for(const t of transactions){const key=reportBucket78(t.business_date,report.filter.bucket);const counts=groups.get(key)||[0,0];if(t.direction==='BNS')counts[0]++;else if(t.direction==='BNB')counts[1]++;else throw Error('Invalid recap direction');groups.set(key,counts);}
 return {...report,columns:[...report.columns,'Frekuensi BNS','Frekuensi BNB'],rows:report.rows.map(r=>{const counts=groups.get(r[0]);if(!counts||counts[0]+counts[1]!==r[1])throw Error('Invalid recap frequency');return [...r,...counts]})};
}
// Presentation only; caller validates the scoped monitoring response first.
export function branchActivitySummary(result){
 const count=result.summary.count;
 const branches=result.branch_rows.map(r=>({...r,activityLabel:r.count===0?'Tidak ada transaksi':r.handed_over===r.count?'Serah fisik lengkap':'Serah fisik belum lengkap'}));
 return {activeBranches:branches.filter(r=>r.count>0).length,scopedBranches:branches.length,averageIdr:count?String(BigInt(result.summary.submitted_idr)/BigInt(count)):null,handedOver:branches.reduce((n,r)=>n+r.handed_over,0),branches};
}
