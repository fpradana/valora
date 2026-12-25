import test from 'node:test';
import assert from 'node:assert/strict';
import {seed} from '../src/domain.mjs';
import {stageCashMovementRequest} from '../src/finance.mjs';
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
