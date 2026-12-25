import {watchlistMatches} from './watchlist126.mjs';
// Presentation only. Server authorization and workflow status remain authoritative.
const matches=(value,q)=>String(value??'').toLowerCase().includes(q);
export function complianceList(rows,kind,filters={}){
 const q=String(filters.q??'').trim().toLowerCase();
 if(kind==='watchlist')return rows.filter(x=>watchlistMatches(x,filters));
 if(kind==='cases')return rows.filter(x=>(!filters.type||x.type===filters.type)&&(!filters.status||x.status===filters.status)&&(!q||[x.cif,x.indicator,x.transaction_id].some(v=>matches(v,q))));
 throw Error('Unknown compliance list');
}
export function reviewAvailability(record,userId,requiredStatus,blocked=false){
 if(blocked)return 'Muat ulang data sebelum mengambil keputusan.';
 if(record.status!==requiredStatus)return 'Catatan tidak lagi menunggu keputusan.';
 if(record.maker===userId)return 'Pengaju tidak dapat memutuskan pengajuan sendiri.';
 return '';
}
export function kycWorklistRows(rows,filter){
 return rows.filter(x=>filter==='ALL'||(filter==='PENDING'?['PENDING','RECORDED_DEMO'].includes(x.status):!['PENDING','RECORDED_DEMO'].includes(x.status)));
}
