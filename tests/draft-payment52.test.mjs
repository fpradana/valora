import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,run,profiles} from '../src/domain.mjs';
import {draftPaymentInputs} from '../src/draft-payment52.mjs';
import {randomUUID} from 'node:crypto';
const T=profiles[0],B=profiles[6];
const cmd=(s,m,p,b,u=T)=>run(s,u,m,p,b,{},randomUUID());
const change=(s,t,op,m,b)=>cmd(s,m,`transactions/${t.id}/${op}`,{expected_version:t.version,...b});
for(const direction of ['BNS','BNB'])test(`DEV52 ${direction} valuation invalidates plan without silently changing methods; reopen restores advisory only`,()=>{
 const s=seed();let t=cmd(s,'POST','transactions',{direction});t=change(s,t,'customer','PATCH',{customer_id:'demo-c1'});const lines=n=>[{rate_id:'demo-USD-100-A',pieces:String(n)}];t=change(s,t,'lines','PUT',{lines:lines(2)});
 const plan=[{method:'CASH',allocated_idr:'1000000'},{method:'BANK',allocated_idr:String(BigInt(t.total_idr)-1000000n)}];t=change(s,t,'payment-plan','PUT',{legs:plan});t=change(s,t,'info','PATCH',{source_funds:'Demo',purpose:'Demo',scenario:'NORMAL'});const financial=structuredClone([s.stock,s.cash,s.ledger_entries]);const oldTotal=t.total_idr;
 t=change(s,t,'lines','PUT',{lines:lines(3)});assert.deepEqual(t.legs,[]);assert.equal(t.payment_plan_advisory.previous_total_idr,oldTotal);assert.deepEqual(draftPaymentInputs(t),plan);
 t=change(s,t,'lines','PUT',{lines:lines(4)});const reopened=run(s,T,'GET',`transactions/${t.id}`);assert.deepEqual(draftPaymentInputs(reopened),plan);assert.equal(reopened.payment,'UNPAID');assert.throws(()=>change(s,t,'submit','POST',{confirmed_total_idr:t.total_idr}),e=>e.code==='DRAFT_INCOMPLETE');assert.throws(()=>change(s,t,'payment-plan','PUT',{legs:plan}),e=>e.code==='ALLOCATION_MISMATCH');assert.deepEqual(run(s,T,'GET',`transactions/${t.id}`).legs,[]);assert.throws(()=>run(s,B,'GET',`transactions/${t.id}`),e=>e.code==='NOT_FOUND');
 t=change(s,t,'payment-plan','PUT',{legs:[{...plan[0]},{...plan[1],allocated_idr:String(BigInt(t.total_idr)-1000000n)}]});assert.equal(t.payment_plan_advisory,undefined);assert.equal(t.legs.length,2);assert.ok(t.legs.every(l=>l.realized_idr==='0'));assert.deepEqual([s.stock,s.cash,s.ledger_entries],financial);
});
test('DEV52 initial draft retains default input and invalid allocation leaves persisted plan intact',()=>{const s=seed();let t=cmd(s,'POST','transactions',{direction:'BNS'});t=change(s,t,'lines','PUT',{lines:[{rate_id:'demo-USD-100-A',pieces:'1'}]});assert.deepEqual(draftPaymentInputs(t),[{method:'CASH',allocated_idr:t.total_idr}]);t=change(s,t,'payment-plan','PUT',{legs:draftPaymentInputs(t)});const before=structuredClone(run(s,T,'GET',`transactions/${t.id}`));assert.throws(()=>change(s,t,'payment-plan','PUT',{legs:[{method:'BANK',allocated_idr:'1'}]}),e=>e.code==='ALLOCATION_MISMATCH');assert.deepEqual(run(s,T,'GET',`transactions/${t.id}`),before)});
