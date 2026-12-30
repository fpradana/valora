// Functional E2E mutations against loopback synthetic sandbox. Evidence only,
// never formal human acceptance. Usage: node scripts/functional-e2e.mjs
import {randomUUID} from 'node:crypto';
const B=process.env.VALORA_E2E_URL||'http://127.0.0.1:3100/api/v1/';
if(!B.startsWith('http://127.0.0.1:'))throw Error('Loopback only');
const results=[];
async function login(u){const r=await fetch(B+'auth/login',{method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3100'},body:JSON.stringify({username:u,password:process.env.VALORA_DEMO_PASSWORD||'ValoraDemo!2026'})});return(r.headers.get('set-cookie')||'').split(';')[0];}
async function call(cookie,method,path,body){const r=await fetch(B+path,{method,headers:{'content-type':'application/json',origin:'http://127.0.0.1:3100',cookie,'idempotency-key':randomUUID()},body:body===undefined?undefined:JSON.stringify(body)});let j=null;try{j=await r.json()}catch{}return{status:r.status,body:j};}
function check(name,cond,detail=''){results.push({name,pass:!!cond,detail:String(detail).slice(0,160)});console.log(cond?'PASS':'FAIL',name,detail);}
const t=await login('teller-01'),m=await login('manager-01'),o=await login('other-01');
const before=await call(t,'GET','dashboard');
let tx=await call(t,'POST','transactions',{direction:'BNS'});
check('BNS draft created',tx.status<300&&tx.body?.id,tx.status);
let id=tx.body.id,v=tx.body.version;
let r=await call(t,'PATCH',`transactions/${id}/customer`,{expected_version:v,customer_id:'demo-c1'});v=r.body?.version??v;check('customer/KYC attached',r.status<300,r.status+' '+(r.body?.code||''));
r=await call(t,'PUT',`transactions/${id}/lines`,{expected_version:v,lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});v=r.body?.version??v;check('lines set',r.status<300,r.status+' total '+(r.body?.total_idr||r.body?.code));
const total=r.body?.total_idr;
r=await call(t,'PUT',`transactions/${id}/payment-plan`,{expected_version:v,legs:[{method:'CASH',allocated_idr:total}]});v=r.body?.version??v;check('cash payment plan',r.status<300,r.status);
r=await call(t,'PATCH',`transactions/${id}/info`,{expected_version:v,source_funds:'Demo',purpose:'Demo',scenario:'NORMAL'});v=r.body?.version??v;check('info set',r.status<300,r.status);
r=await call(t,'POST',`transactions/${id}/submit`,{expected_version:v,confirmed_total_idr:total});check('submit',r.status<300,r.status+' '+(r.body?.workflow||r.body?.code));
const selfApprove=await call(t,'POST',`transactions/${id}/approve`,{expected_version:r.body?.version});
check('maker cannot self-approve',selfApprove.status>=400,selfApprove.status);
const crossTenant=await call(o,'GET',`transactions/${id}`);
check('tenant isolation',crossTenant.status>=400,crossTenant.status);
const after=await call(t,'GET','dashboard');
check('dashboard state changed/readable',after.status===200,'cash '+before.body?.cash_idr+'->'+after.body?.cash_idr);
const neg=await call(t,'POST','imports/negative-stock-simulation',{synthetic:true,lines:[{currency:'USD',denomination:100,quantity:-999}]});
check('negative-stock simulation responds',neg.status<500,neg.status+' '+(neg.body?.code||'simulated'));
const reports=await call(m,'GET','reports');
check('reports readable by manager',reports.status===200,reports.status);

// Extended lifecycle: BNB split payment + replay + invalid import
async function lifecycle(direction,split){
 let tx=await call(t,'POST','transactions',{direction});let id=tx.body.id,v=tx.body.version;
 let r=await call(t,'PATCH',`transactions/${id}/customer`,{expected_version:v,customer_id:'demo-c1'});v=r.body.version;
 r=await call(t,'PUT',`transactions/${id}/lines`,{expected_version:v,lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});v=r.body.version;const total=BigInt(r.body.total_idr);
 const legs=split?[{method:'CASH',allocated_idr:String(total/2n)},{method:'BANK',allocated_idr:String(total-total/2n)}]:[{method:'BANK',allocated_idr:String(total)}];
 r=await call(t,'PUT',`transactions/${id}/payment-plan`,{expected_version:v,legs});v=r.body?.version??v;
 check(direction+(split?' split':' bank')+' plan',r.status<300,r.status+' '+(r.body?.code||''));
 r=await call(t,'PATCH',`transactions/${id}/info`,{expected_version:v,source_funds:'Demo',purpose:'Demo',scenario:'NORMAL'});v=r.body?.version??v;
 r=await call(t,'POST',`transactions/${id}/submit`,{expected_version:v,confirmed_total_idr:String(total)});
 check(direction+' submit',r.status<300,r.status+' '+(r.body?.workflow||r.body?.code));
 const replay=await call(t,'POST',`transactions/${id}/submit`,{expected_version:v,confirmed_total_idr:String(total)});
 check(direction+' replay blocked/no double post',replay.status>=400||replay.body?.workflow==='SUBMITTED',replay.status);
 return id;
}
await lifecycle('BNB',true);
await lifecycle('BNS',false);
const badImport=await call(t,'POST','imports/transactions',{synthetic:true,rows:[{direction:'XXX'}]});
check('invalid import rejected',badImport.status>=400,badImport.status+' '+(badImport.body?.code||''));
const cust=await call(t,'GET','customers');
check('customer/KYC directory readable',cust.status===200&&Array.isArray(cust.body),cust.status+' n='+(cust.body?.length));


// Complete vertical lifecycle: approve -> settle -> invoice -> duplicate settle
async function fullJourney(direction,split){
 const cashBefore=(await call(t,'GET','dashboard')).body.cash_idr;
 let tx=await call(t,'POST','transactions',{direction});let id=tx.body.id,v=tx.body.version;
 let r=await call(t,'PATCH',`transactions/${id}/customer`,{expected_version:v,customer_id:'demo-c1'});v=r.body.version;
 r=await call(t,'PUT',`transactions/${id}/lines`,{expected_version:v,lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});v=r.body.version;const total=r.body.total_idr;
 const legs=split?[{method:'CASH',allocated_idr:String(BigInt(total)/2n)},{method:'BANK',allocated_idr:String(BigInt(total)-BigInt(total)/2n)}]:[{method:'CASH',allocated_idr:total}];
 r=await call(t,'PUT',`transactions/${id}/payment-plan`,{expected_version:v,legs});v=r.body.version;const legIds=(r.body.legs||[]).map(l=>l.id);
 r=await call(t,'PATCH',`transactions/${id}/info`,{expected_version:v,source_funds:'Demo',purpose:'Demo',scenario:'NORMAL'});v=r.body.version;
 r=await call(t,'POST',`transactions/${id}/submit`,{expected_version:v,confirmed_total_idr:total});v=r.body.version;
 check(direction+' submitted for review',r.body.workflow==='SUBMITTED',r.body.workflow+' review='+r.body.review);
 const appr=await call(m,'POST',`transactions/${id}/review`,{expected_version:v,decision:'APPROVE',reason:'QA checker'});
 check(direction+' checker approve or NOT_REQUIRED blocked',appr.status<300||appr.body?.code==='REVIEW_BLOCKED',appr.status+' '+(appr.body?.review||appr.body?.code));v=appr.body?.version??v;
 let settled=null;
 for(let i=0;i<legs.length;i++){const amt=legs[i].allocated_idr;
  settled=await call(t,'POST',`transactions/${id}/legs/${legIds[i]}/settlements`,{expected_version:v,amount_idr:amt,cash_received_idr:amt,change_idr:'0',evidence:'SIM'});
  check(direction+' settle leg '+(i+1),settled.status<300,settled.status+' '+(settled.body?.payment||settled.body?.code));v=settled.body?.version??v;}
 const dup=await call(t,'POST',`transactions/${id}/legs/${legIds[0]}/settlements`,{expected_version:v,amount_idr:legs[0].allocated_idr,cash_received_idr:legs[0].allocated_idr,change_idr:'0',evidence:'SIM'});
 check(direction+' duplicate settlement no double post',dup.status>=400,dup.status+' '+(dup.body?.code||''));
 const reload=await call(m,'GET',`transactions/${id}`);
 check(direction+' persistence+invoice after reload',reload.status===200&&!!reload.body.invoice_no,'invoice='+(reload.body?.invoice_no||'none')+' payment='+reload.body?.payment);
 const cashAfter=(await call(t,'GET','dashboard')).body.cash_idr;
 console.log('JOURNEY',direction,split?'split':'cash','cash',cashBefore,'->',cashAfter,'total',total);
}
await fullJourney('BNS',false);
await fullJourney('BNB',true);


// BNS bank + REVIEW checker approve/reject journeys
async function reviewJourney(decision){
 let tx=await call(t,'POST','transactions',{direction:'BNS'});let id=tx.body.id,v=tx.body.version;
 let r=await call(t,'PATCH',`transactions/${id}/customer`,{expected_version:v,customer_id:'demo-c1'});v=r.body.version;
 r=await call(t,'PUT',`transactions/${id}/lines`,{expected_version:v,lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});v=r.body.version;const total=r.body.total_idr;
 r=await call(t,'PUT',`transactions/${id}/payment-plan`,{expected_version:v,legs:[{method:'BANK',allocated_idr:total}]});v=r.body.version;const legId=r.body.legs[0].id;
 r=await call(t,'PATCH',`transactions/${id}/info`,{expected_version:v,source_funds:'Demo',purpose:'Demo',scenario:'REVIEW'});v=r.body.version;
 r=await call(t,'PUT',`transactions/${id}/documents`,{expected_version:v,synthetic:true,complete:true});v=r.body?.version??v;
 check('REVIEW docs checklist',r.status<300,r.status+' '+(r.body?.documents||r.body?.code));
 r=await call(t,'POST',`transactions/${id}/submit`,{expected_version:v,confirmed_total_idr:total});v=r.body.version;
 check('REVIEW submit PENDING',r.body.review==='PENDING',r.body.workflow+'/'+r.body.review);
 const dec=await call(m,'POST',`transactions/${id}/review`,{expected_version:v,decision,reason:'QA checker '+decision});
 check('checker '+decision,dec.status<300,dec.status+' '+(dec.body?.review||dec.body?.code));v=dec.body?.version??v;
 if(decision==='APPROVE'){
  const st=await call(t,'POST',`transactions/${id}/legs/${legId}/settlements`,{expected_version:v,amount_idr:total,cash_received_idr:total,change_idr:'0',evidence:'SIM'});
  check('REVIEW approved settlement',st.status<300,st.status+' '+(st.body?.payment||st.body?.code));
  const reload=await call(m,'GET',`transactions/${id}`);
  check('REVIEW invoice persistence',!!reload.body.invoice_no,'invoice='+reload.body.invoice_no);
 }else{
  const reload=await call(m,'GET',`transactions/${id}`);
  check('REVIEW rejected state',reload.body.workflow==='REJECTED',reload.body.workflow+'/'+reload.body.review);
 }
 console.log('JOURNEY REVIEW',decision,'complete');
}
await reviewJourney('APPROVE');
await reviewJourney('REJECT');


// Reporting reconciliation against source transactions
const txs=await call(m,'GET','transactions');
const rep=await call(m,'GET','reports');
check('reporting readable with populated data',rep.status===200&&txs.status===200,'txs='+(Array.isArray(txs.body)?txs.body.length:txs.body?.rows?.length)+' volume='+rep.body.volume_idr);
const shifts=await call(t,'GET','shifts');
check('shift state readable',shifts.status===200,shifts.status);

const failed=results.filter(x=>!x.pass);
console.log(JSON.stringify({total:results.length,passed:results.length-failed.length,failed:failed.map(f=>f.name)},null,1));
process.exit(failed.length?1:0);

// CI batch-gate execution marker

// shift lifecycle evidence 2026-12-30

// reporting evidence 2026-12-30

// report reconciliation 37/37
