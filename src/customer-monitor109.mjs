// Synthetic directory summaries, not eligibility decisions or official screening.
export const monitoringRoles=['Admin','Manager','Compliance'];
export const monitoringFilters={screening:['NOT_RECORDED','PENDING','NO_MATCH_DEMO','POTENTIAL_MATCH','CONFIRMED_DEMO'],risk:['LOW','MEDIUM','HIGH','UNASSESSED','NOT_RECORDED'],pep:['UNKNOWN','YES_DEMO','NO_DEMO','NOT_RECORDED']};
export const monitoringKeys=['monitoring',...Object.keys(monitoringFilters)];
export const monitoringRequested=q=>monitoringKeys.some(k=>q[k]!==undefined&&q[k]!=='');
export const monitoringLabels={NOT_RECORDED:'Belum tercatat',PENDING:'Menunggu review',NO_MATCH_DEMO:'Tidak cocok (demo)',POTENTIAL_MATCH:'Potensi kecocokan',CONFIRMED_DEMO:'Cocok (demo)',LOW:'Rendah',MEDIUM:'Sedang',HIGH:'Tinggi',UNASSESSED:'Belum dinilai',UNKNOWN:'Tidak diketahui',YES_DEMO:'Ya (demo)',NO_DEMO:'Tidak (demo)'};
export function customerMonitoring(s,u,customers){
 const scoped=new Map(customers.map(c=>[c.id,c]));const latest=new Map(),pending=new Set(),docs=new Map();
 const belongs=x=>{const c=scoped.get(x.customer_id);return c&&c.tenant===u.tenant&&x.tenant===c.tenant&&x.branch===c.branch&&(!u.branch||x.branch===u.branch)};
 for(const x of s.screening_cases||[]){if(!belongs(x))continue;if(x.status==='PENDING'){pending.add(x.customer_id);continue;}if(!monitoringFilters.screening.slice(2).includes(x.status))continue;const prev=latest.get(x.customer_id);const date=Date.parse(x.created_at);if(!Number.isFinite(date))continue;if(!prev||date> Date.parse(prev.created_at)||date===Date.parse(prev.created_at)&&String(x.id)>String(prev.id))latest.set(x.customer_id,x);}
 for(const d of s.kyc_documents||[]){if(!belongs(d))continue;const flags=docs.get(d.customer_id)||new Set();flags.add(d.status);docs.set(d.customer_id,flags);}
 return new Map(customers.map(c=>{const x=latest.get(c.id),d=docs.get(c.id);return [c.id,{screening:pending.has(c.id)?'PENDING':x?.status||'NOT_RECORDED',risk:monitoringFilters.risk.slice(0,-1).includes(x?.risk)?x.risk:'NOT_RECORDED',pep:monitoringFilters.pep.slice(0,-1).includes(x?.pep)?x.pep:'NOT_RECORDED',document_review_needed:!d?.size||d.size!==1||!d.has('VERIFIED_DEMO')}]}));
}
