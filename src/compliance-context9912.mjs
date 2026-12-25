// UX only: the server independently enforces tenant, branch, role and candidate validity.
export function screeningCustomerOptions(customers,screenings){
 const pending=new Set(screenings.filter(x=>x.status==='PENDING').map(x=>x.customer_id));
 return customers.filter(c=>!c.archived&&!pending.has(c.id)).map(c=>[c.id,`${c.cif} · ${c.label}`]);
}
export function screeningCandidateOptions(customers,watchlist,customerId){
 const c=customers.find(x=>x.id===customerId&&!x.archived);
 return [['','Tanpa kandidat'],...(!c?[]:watchlist.filter(w=>w.tenant===c.tenant&&w.branch===c.branch&&w.status==='ACTIVE_DEMO').map(w=>[w.id,`${w.label} · ${w.branch}`]))];
}
export function screeningDecisionOptions(screening){return ['NO_MATCH_DEMO','POTENTIAL_MATCH',...(screening.watchlist_id?['CONFIRMED_DEMO']:[])];}
export function screeningRows(rows,{status='',risk='',pep='',due='',branch='',q=''}={}){
 const search=q.trim().toLowerCase();
 return rows.filter(x=>(!status||x.status===status)&&(!risk||x.risk===risk)&&(!pep||x.pep===pep)&&(!due||x.due_diligence===due)&&(!branch||x.branch===branch)&&(!search||[x.cif,x.watchlist_label].some(v=>String(v||'').toLowerCase().includes(search))));
}
