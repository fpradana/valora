import test from 'node:test';
import assert from 'node:assert/strict';
import {seed} from '../src/domain.mjs';
import {stageCashMovementRequest,previewCashMovementDecision,decideCashMovementRequest} from '../src/finance.mjs';
import {validateState} from '../src/backup.mjs';
import {encodeState,decodeState} from '../src/state-codec.mjs';
const actor={id:'manager-test',role:'Manager',tenant:'demo',branch:'JKT',location:'L01'};
const input={synthetic:true,branch:'JKT',location:'L01',direction:'DEPOSIT',amount_idr:'1000',expected_idr:'85000000',reason:'Synthetic test',evidence:'TEST-CP91'};
const financial=s=>structuredClone([s.cash,s.stock,s.transactions,s.ledger_entries,s.cash_movements]);
test('CP91 staging preserves financial state and round trips through codec',()=>{
 const s=seed(),before=financial(s);
 const request=stageCashMovementRequest(s,actor,input);
 assert.deepEqual(financial(s),before);
 assert.equal(request.status,'REQUESTED');
 assert.equal(request.maker,actor.id);
 assert.equal(s.events.at(-1).kind,'CASH_MOVEMENT_REQUESTED');
 assert.equal(s.events.at(-1).data.request_id,request.id);
 const encoded=encodeState(s),restored=decodeState(encoded.rows,encoded.meta);
 assert.deepEqual(restored.cash_movement_requests,[request]);
 request.amount_idr='999';
 assert.equal(s.cash_movement_requests[0].amount_idr,'1000');
});
test('CP91 invalid staging leaves state unchanged',()=>{
 for(const [u,b] of [
 [{...actor,role:'Teller'},input],
 [actor,{...input,synthetic:false}],
 [actor,{...input,branch:'OTHER'}],
 [actor,{...input,location:'L02'}],
 [actor,{...input,branch:''}],
 [actor,{...input,amount_idr:'0'}],
 [actor,{...input,expected_idr:'1'}],
 [actor,{...input,direction:'WITHDRAW',amount_idr:'85000001'}],
 [actor,{...input,direction:'INVALID'}],
 [actor,{...input,evidence:''}]
 ]){
 const s=seed(),before=structuredClone(s);
 assert.throws(()=>stageCashMovementRequest(s,u,b));
 assert.deepEqual(s,before);
 }
});

const checker={...actor,id:'admin-test',role:'Admin'};
test('CP91 independent approval applies exactly one existing movement and ledger',()=>{
 const s=seed(),r=stageCashMovementRequest(s,actor,input),before=financial(s);
 const preview=previewCashMovementDecision(s,checker,r.id,'APPROVE');
 assert.deepEqual(financial(s),before);
 assert.equal(preview.after_idr,'85001000');
 const result=decideCashMovementRequest(s,checker,r.id,'APPROVE',preview);
 assert.equal(result.status,'APPROVED');
 assert.equal(result.checker,checker.id);
 assert.equal(s.cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount,'85001000');
 assert.equal(s.cash_movements.length,1);
 assert.equal(s.cash_movements[0].id,result.movement_id);
 assert.equal(s.ledger_entries.length,1);
 assert.deepEqual(s.stock,before[1]);
 assert.deepEqual(s.transactions,before[2]);
 const after=structuredClone(s);
 assert.throws(()=>decideCashMovementRequest(s,checker,r.id,'APPROVE',preview));
 assert.deepEqual(s,after);
});
test('CP91 rejection is financially nonmutating and terminal',()=>{
 const s=seed(),r=stageCashMovementRequest(s,actor,input),before=financial(s);
 const preview=previewCashMovementDecision(s,checker,r.id,'REJECT');
 const result=decideCashMovementRequest(s,checker,r.id,'REJECT',preview);
 assert.equal(result.status,'REJECTED');
 assert.equal(result.movement_id,null);
 assert.deepEqual(financial(s),before);
 assert.throws(()=>previewCashMovementDecision(s,checker,r.id,'APPROVE'));
});
test('CP91 decision denies self review, foreign scope, tampered preview and stale balance',()=>{
 const s=seed(),r=stageCashMovementRequest(s,actor,input);
 const preview=previewCashMovementDecision(s,checker,r.id,'APPROVE');
 const before=structuredClone(s);
 for(const u of [actor,{...checker,tenant:'demo-b'},{...checker,branch:'OTHER'},{...checker,location:'L02'},{...checker,role:'Teller'}]){
 assert.throws(()=>previewCashMovementDecision(s,u,r.id,'APPROVE'));
 assert.deepEqual(s,before);
 }
 assert.throws(()=>decideCashMovementRequest(s,checker,r.id,'APPROVE',{...preview,after_idr:'1'}));
 assert.deepEqual(s,before);
 s.cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount='85000001';
 const stale=structuredClone(s);
 assert.throws(()=>decideCashMovementRequest(s,checker,r.id,'APPROVE',preview));
 assert.deepEqual(s,stale);
});

test('CP91 missing identities and ambiguous request IDs fail closed',()=>{
 const s=seed(),initial=structuredClone(s);
 assert.throws(()=>stageCashMovementRequest(s,{...actor,id:' '},input));
 assert.deepEqual(s,initial);
 const r=stageCashMovementRequest(s,actor,input);
 const before=structuredClone(s);
 assert.throws(()=>previewCashMovementDecision(s,{...checker,id:' '},r.id,'APPROVE'));
 assert.deepEqual(s,before);
 s.cash_movement_requests.push({...r,tenant:'demo-b'});
 const ambiguous=structuredClone(s);
 assert.throws(()=>previewCashMovementDecision(s,checker,r.id,'APPROVE'),e=>e.code==='REQUEST_CONFLICT');
 assert.deepEqual(s,ambiguous);
 s.cash_movement_requests.pop();
 s.cash_movement_requests[0].maker='';
 const invalid=structuredClone(s);
 assert.throws(()=>previewCashMovementDecision(s,checker,r.id,'REJECT'));
 assert.deepEqual(s,invalid);
});


test('CP91 preview belongs to one checker and active scope is required',()=>{
 const s=seed(),r=stageCashMovementRequest(s,actor,input);
 const preview=previewCashMovementDecision(s,checker,r.id,'APPROVE');
 const before=structuredClone(s);
 assert.throws(()=>decideCashMovementRequest(s,{...checker,id:'other-checker'},r.id,'APPROVE',preview));
 assert.deepEqual(s,before);
 s.org_locations.find(x=>x.tenant==='demo'&&x.location==='L01').active=false;
 const inactive=structuredClone(s);
 assert.throws(()=>decideCashMovementRequest(s,checker,r.id,'APPROVE',preview));
 assert.throws(()=>stageCashMovementRequest(s,actor,input));
 assert.deepEqual(s,inactive);
});

test('CP91 withdrawal approval and persisted evidence validation',()=>{
 const s=seed(),r=stageCashMovementRequest(s,actor,{...input,direction:'WITHDRAW'});
 validateState(s);
 const preview=previewCashMovementDecision(s,checker,r.id,'APPROVE');
 assert.equal(preview.after_idr,'84999000');
 decideCashMovementRequest(s,checker,r.id,'APPROVE',preview);
 validateState(s);
 for(const corrupt of [state=>state.cash_movement_requests[0].checker=actor.id,state=>state.cash_movements[0].amount_idr='1',state=>state.ledger_entries[0].lines[0].account='OTHER',state=>state.events.pop()]){
  const copy=structuredClone(s);corrupt(copy);assert.throws(()=>validateState(copy));
 }
});
