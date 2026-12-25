import {monitoringFilters} from './customer-monitor109.mjs';
const types=['THRESHOLD','TKT','TKM'],statuses=['OPEN','ESCALATED_DEMO','CLOSED_DEMO'];
const count=x=>Number.isSafeInteger(x)&&x>=0;
export function validReviewCompliance(d,id,version){return !!d&&d.policy==='MANUAL_SIMULATION_ONLY'&&d.transaction_id===id&&d.version===version&&monitoringFilters.screening.includes(d.screening)&&monitoringFilters.risk.includes(d.risk)&&monitoringFilters.pep.includes(d.pep)&&typeof d.manual_tkm==='boolean'&&Array.isArray(d.indicators)&&d.indicators.every(x=>typeof x==='string')&&types.every(type=>statuses.every(status=>count(d.cases?.[type]?.[status])));}

// Derive display statuses only from validated simulation context. No clearance or eligibility decision.
export function reviewAttention128(d){
 const recorded=Object.fromEntries(types.map(type=>[type,statuses.some(status=>d.cases[type][status]>0)||(type==='TKM'&&d.manual_tkm)]));
 const attention=[];
 if(d.risk==='HIGH')attention.push('Risk profile tinggi (demo).');
 if(d.risk==='UNASSESSED'||d.risk==='NOT_RECORDED')attention.push('Risk profile belum dinilai atau belum tercatat.');
 if(d.pep==='YES_DEMO')attention.push('PEP tercatat (demo).');
 if(d.pep==='UNKNOWN'||d.pep==='NOT_RECORDED')attention.push('Status PEP belum diketahui atau belum tercatat.');
 if(['PENDING','POTENTIAL_MATCH','CONFIRMED_DEMO','NOT_RECORDED'].includes(d.screening))attention.push('Screening simulasi memerlukan perhatian: periksa status tercatat.');
 if(recorded.TKM)attention.push('Kandidat atau case TKM manual tercatat.');
 if(types.some(type=>d.cases[type].OPEN>0))attention.push('Terdapat case manual terbuka.');
 if(types.some(type=>d.cases[type].ESCALATED_DEMO>0))attention.push('Terdapat case manual yang dieskalasi (demo); periksa tindak lanjut.');
 return {recorded,attention};
}
