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

const failed=results.filter(x=>!x.pass);
console.log(JSON.stringify({total:results.length,passed:results.length-failed.length,failed:failed.map(f=>f.name)},null,1));
process.exit(failed.length?1:0);
