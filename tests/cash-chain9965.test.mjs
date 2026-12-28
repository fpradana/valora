import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {seed as baseSeed,run,profiles} from '../src/domain.mjs';import {initAuth} from '../src/auth.mjs';import {validCashChain} from '../src/cash-chain-read9965.mjs';import {encodeState,decodeState} from '../src/state-codec.mjs';
const [T,T2,M,O,C,A,B]=profiles;
function seed(){return initAuth(baseSeed())}
const cash=(s,u=T)=>s.cash.find(x=>x.tenant===u.tenant&&x.branch===u.branch&&x.location===u.location);
const read=(s,u=M)=>run(s,u,'GET','cash/reconciliation/chain');const p=(s,u=T)=>read(s,M).positions.find(x=>x.branch===u.branch&&x.location===u.location);
const write=(s,u,path,b,m='POST',k=randomUUID())=>run(s,u,m,path,b,{},k);
const move=(s,amount='100',direction='DEPOSIT',u=M,desk=T,k=randomUUID())=>write(s,u,'cash/movements',{branch:desk.branch,location:desk.location,expected_idr:cash(s,desk).amount,direction,amount_idr:amount,reason:'QA',evidence:'DEMO'},'POST',k);
const recon=(s,actual=cash(s).amount)=>write(s,T,'cash/reconcile',{branch:T.branch,location:T.location,expected_idr:cash(s).amount,actual_idr:actual});
const open=s=>write(s,T,'shifts/open',{location:T.location,actual_idr:cash(s).amount});const close=(s,sh)=>write(s,T,'shifts/'+sh.id+'/close',{actual_idr:cash(s).amount});
const update=(s,t,path,b,m='POST')=>write(s,T,'transactions/'+t.id+'/'+path,{expected_version:t.version,...b},m);
function submitted(s,dir='BNS',split=false){let t=write(s,T,'transactions',{direction:dir});t=update(s,t,'customer',{customer_id:'demo-c1'},'PATCH');t=update(s,t,'lines',{lines:[{rate_id:'demo-USD-100-A',pieces:'3'}]},'PUT');t=update(s,t,'payment-plan',{legs:split?[{method:'CASH',allocated_idr:'2000000'},{method:'BANK',allocated_idr:String(BigInt(t.total_idr)-2000000n)}]:[{method:'CASH',allocated_idr:t.total_idr}]},'PUT');t=update(s,t,'info',{source_funds:'Tabungan',purpose:'Demo',scenario:'NORMAL'},'PATCH');return update(s,t,'submit',{confirmed_total_idr:t.total_idr})}
function settle(s,t,leg=0,amount=t.legs[leg].allocated_idr,k=randomUUID()){const l=t.legs[leg];return write(s,T,'transactions/'+t.id+'/legs/'+l.id+'/settlements',{expected_version:t.version,amount_idr:amount,evidence:'DEMO',...(l.method==='CASH'&&t.direction==='BNS'?{cash_received_idr:String(BigInt(amount)+100n),change_idr:'100'}:{})},'POST',k)}
test('DEV9965 canonical same-timestamp order, deposits/withdrawals, shift and reconciliations; read-only JSON codec roundtrip',()=>{const s=seed();assert.equal(p(s).status,'NO_HISTORY');const sh=open(s);move(s);move(s,'25','WITHDRAW');const r=recon(s);close(s,sh);const at='2026-12-07T00:00:00.000Z';for(const e of s.events)e.at=at;sh.opened_at=sh.closed_at=r.at=at;const a=p(s);assert.equal(a.status,'CHAIN_MATCH');assert.equal(a.event_count,5);assert.equal(a.first_idr,'85000000');assert.equal(a.last_idr,'85000075');assert.ok(validCashChain(read(s)));const before=structuredClone(s),encoded=encodeState(s);assert.deepEqual(read(decodeState(encoded.rows.reverse(),encoded.meta)),read(s));assert.deepEqual(s,before);});
test('DEV9965 split payment excludes bank, cash partial settlements use net cash and BNB decreases balance',()=>{const s=seed();let t=submitted(s,'BNS',true);t=settle(s,t,0,'1000000');t=settle(s,t,1);t=settle(s,t,0,'1000000');let b=submitted(s,'BNB');b=settle(s,b,0,'500000');const a=p(s);assert.equal(a.status,'CHAIN_MATCH');assert.equal(a.event_count,3);assert.deepEqual(a.events.map(e=>e.delta_idr),['1000000','1000000','-500000']);assert.equal(a.current_idr,'86500000');assert.ok(validCashChain(read(s)));});
test('DEV9965 cash variance and recount are non-mutating observations; different reviewer preserved',()=>{const s=seed();move(s);const r=recon(s,'85000000');assert.equal(p(s).events.at(-1).variance_idr,'-100');assert.equal(p(s).status,'CHAIN_MATCH');write(s,M,'cash/reconciliations/'+r.id+'/review',{decision:'RECOUNT_REQUIRED',reason:'QA',synthetic:true});write(s,T,'cash/reconciliations/'+r.id+'/recount',{actual_idr:cash(s).amount,expected_idr:cash(s).amount,reason:'QA',synthetic:true});assert.equal(p(s).events.at(-1).kind,'CASH_RECOUNT_RECORDED');assert.equal(p(s).events.at(-1).delta_idr,'0');assert.equal(cash(s).amount,'85000100');assert.equal(p(s).status,'CHAIN_MATCH');});
test('DEV9965 chain gap and terminal drift, missing movement event, malformed snapshot and ledger drift detected',()=>{const s=seed();move(s);cash(s).amount='85000200';move(s);cash(s).amount='85000400';assert.deepEqual(p(s).issues.map(i=>i.code),['CHAIN_GAP','CURRENT_MISMATCH']);assert.ok(validCashChain(read(s)));s.events.shift();assert.ok(p(s).issues.some(i=>i.code==='MISSING_MOVEMENT_EVENT'));s.events[0].data.cash_balance.after_idr='0';s.ledger_entries.at(-1).lines[0].debit='1';assert.ok(p(s).issues.some(i=>i.code==='INVALID_SNAPSHOT'));assert.ok(p(s).issues.some(i=>i.code==='LEDGER_MISMATCH'));assert.ok(validCashChain(read(s)));});
test('DEV9965 legacy settlement breaks continuity without fabricating balance, legacy observations are partial',()=>{const s=seed();move(s);let t=submitted(s);t=settle(s,t,0,'500000');const e=s.events.find(e=>e.kind==='SETTLEMENT_RECORDED');delete e.data.cash_balance;assert.equal(p(s).status,'PARTIAL');assert.equal(p(s).last_idr,null);move(s);assert.equal(p(s).status,'PARTIAL');const r=recon(s);s.events.pop();assert.ok(p(s).legacy_count>=2);assert.equal(p(s).status,'PARTIAL');cash(s).amount='1';assert.equal(p(s).status,'MISMATCH');assert.ok(validCashChain(read(s)));});
test('DEV9965 corrupt shift, recon and leg evidence; duplicate event fails closed',()=>{const s=seed(),sh=open(s);close(s,sh);const r=recon(s);r.variance_idr='1';sh.closing_idr='123';let t=submitted(s);t=settle(s,t,0,'2000000');s.transactions.find(x=>x.id===t.id).legs[0].realized_idr='1';const codes=p(s).issues.map(i=>i.code);for(const code of ['INVALID_SNAPSHOT','RECONCILIATION_MISMATCH','SETTLEMENT_TOTAL_MISMATCH'])assert.ok(codes.includes(code),code);assert.ok(validCashChain(read(s)));s.events.push(structuredClone(s.events.find(e=>e.kind==='SHIFT_OPENED')));assert.throws(()=>read(s),e=>e.code==='CASH_HISTORY_INVALID');});
test('DEV9965 idempotent funding, negative paths and strict scope',()=>{const s=seed(),b={branch:T.branch,location:T.location,expected_idr:cash(s).amount,direction:'DEPOSIT',amount_idr:'100',reason:'QA',evidence:'DEMO'},k=randomUUID();write(s,M,'cash/movements',b,'POST',k);write(s,M,'cash/movements',b,'POST',k);assert.equal(p(s).event_count,1);const before=structuredClone(s);assert.throws(()=>write(s,M,'cash/movements',b),e=>e.code==='STALE_VERSION');assert.throws(()=>move(s,'999999999','WITHDRAW'),e=>e.code==='CASH_SHORT');assert.deepEqual(s,before);move(s,'200','DEPOSIT',M,T2);assert.equal(read(s,T).positions.length,1);assert.equal(read(s,T).positions[0].event_count,1);assert.equal(read(s,T2).positions[0].current_idr,'85000200');assert.equal(read(s,B).positions[0].status,'NO_HISTORY');for(const u of [O,C])assert.throws(()=>read(s,u),e=>e.code==='SCOPE_DENIED');});
test('DEV9965 response validation rejects forged counts, status, event order, balances, duplicate IDs',()=>{const s=seed();move(s);move(s);const a=read(s);assert.ok(validCashChain(a));for(const f of [r=>r.positions[0].event_count++,r=>r.positions[0].status='NO_HISTORY',r=>r.positions[0].events.reverse(),r=>r.positions[0].current_idr='1',r=>r.positions.push(r.positions[0]),r=>r.positions[0].events[0].delta_idr='bad',r=>r.positions[0].events[1].id=r.positions[0].events[0].id]){const x=structuredClone(a);f(x);assert.equal(validCashChain(x),false)}});
test('DEV9965 HTTP authorization and actual persisted chain via JSON store',async()=>{const {mkdtempSync,rmSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const dir=mkdtempSync(join(tmpdir(),'valora-cash-chain-'));process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;const {dispatch}=await import('../src/api.mjs');const call=(path,method='GET',body,cookie='')=>dispatch(new Request('http://127.0.0.1:3000/api/v1/'+path,{method,headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000',cookie,'content-type':'application/json','idempotency-key':randomUUID()},...(body===undefined?{}:{body:JSON.stringify(body)})}));try{const login=async username=>{const res=await call('auth/login','POST',{username,password:'ValoraDemo!2026'});assert.equal(res.status,200);return res.headers.get('set-cookie').split(';')[0]};const m=await login('manager-01'),t=await login('teller-01'),o=await login('owner-01');const accounts=await(await call('cash/accounts','GET',undefined,m)).json(),c=accounts.find(x=>x.location===T.location);assert.equal((await call('cash/movements','POST',{location:c.location,branch:c.branch,direction:'DEPOSIT',expected_idr:c.amount,amount_idr:'100',reason:'QA',evidence:'DEMO'},m)).status,200);const res=await call('cash/reconciliation/chain','GET',undefined,t);assert.equal(res.status,200);const r=await res.json();assert.ok(validCashChain(r));assert.equal(r.positions.length,1);assert.equal(r.positions[0].current_idr,String(BigInt(c.amount)+100n));assert.equal(r.positions[0].status,'CHAIN_MATCH');assert.equal((await call('cash/reconciliation/chain','GET',undefined,o)).status,403)}finally{rmSync(dir,{recursive:true,force:true})}});
test('CP101B cash chain rejects incorrect clearing accounts and ledger policy for funding and settlement',()=>{
 const cases=[
  {kind:'CASH_DEPOSIT',expected:'INTERNAL_FUNDING_CLEARING',build:s=>move(s),corrupt:l=>{l.lines[1].account='UNAPPROVED_CLEARING'}},
  {kind:'SETTLEMENT_RECORDED',expected:'FX_SETTLEMENT_CLEARING',build:s=>{let t=submitted(s,'BNS');settle(s,t);},corrupt:l=>{l.lines[1].account='INTERNAL_FUNDING_CLEARING'}},
  {kind:'SETTLEMENT_RECORDED',expected:'FX_SETTLEMENT_CLEARING',build:s=>{let t=submitted(s,'BNB');settle(s,t);},corrupt:l=>{l.lines[0].account='CASH_PHYSICAL'}}
 ];
 for(const c of cases){
  const s=seed();c.build(s);
  const event=s.events.find(e=>e.kind===c.kind);
  const entry=s.ledger_entries.find(x=>x.event_id===event.id);
  assert.ok(entry.lines.some(x=>x.account===c.expected));
  c.corrupt(entry);
  assert.ok(p(s).issues.some(x=>x.code==='LEDGER_MISMATCH'),c.kind);
  assert.equal(p(s).status,'MISMATCH');
 }
 const s=seed();move(s);const event=s.events.find(e=>e.kind==='CASH_DEPOSIT');
 s.ledger_entries.find(x=>x.event_id===event.id).policy='UNAPPROVED_POLICY';
 assert.ok(p(s).issues.some(x=>x.code==='LEDGER_MISMATCH'));
});
test('CP101E orphan cash funding ledger cannot disappear when both movement and event records are missing',()=>{
 const s=seed();move(s,'250','DEPOSIT');
 const event=s.events.find(e=>e.kind==='CASH_DEPOSIT');
 const ledger=s.ledger_entries.find(x=>x.event_id===event.id);
 s.events=s.events.filter(e=>e.id!==event.id);
 s.cash_movements=s.cash_movements.filter(x=>x.id!==event.data.movement_id);
 const a=p(s);
 assert.equal(a.status,'MISMATCH');
 assert.ok(a.issues.some(x=>x.code==='ORPHAN_LEDGER_ENTRY'&&x.reference===ledger.id));
 assert.ok(validCashChain(read(s)));
 const forged=structuredClone(read(s));forged.positions[0].issues[0].code='UNKNOWN';
 assert.equal(validCashChain(forged),false);
});
test('CP101E duplicate cash ledger rows cannot be treated as one valid posting',()=>{
 const s=seed();move(s,'100','DEPOSIT');
 const event=s.events.find(e=>e.kind==='CASH_DEPOSIT');
 const original=s.ledger_entries.find(x=>x.event_id===event.id);
 s.ledger_entries.push({...structuredClone(original),id:randomUUID()});
 const a=p(s);
 assert.equal(a.status,'MISMATCH');
 assert.ok(a.issues.some(x=>x.code==='LEDGER_MISMATCH'&&x.reference===event.id));
 assert.ok(validCashChain(read(s)));
});
test('CP102B shift chain rejects close event attributed to an unrelated teller',()=>{
 const s=seed(),sh=open(s);close(s,sh);
 const closeEvent=s.events.find(e=>e.kind==='SHIFT_CLOSED');
 closeEvent.actor=T2.id;
 const a=p(s);
 assert.equal(a.status,'MISMATCH');
 assert.ok(a.issues.some(x=>x.code==='SHIFT_MISMATCH'&&x.reference===closeEvent.id));
 assert.ok(validCashChain(read(s)));
});
test('CP102B shift close cannot be attributed to an out-of-scope Manager',()=>{
 const s=seed(),sh=open(s);close(s,sh);
 const closeEvent=s.events.find(e=>e.kind==='SHIFT_CLOSED');
 s.accounts[M.id].tenant='demo-b';
 closeEvent.actor=M.id;
 assert.ok(p(s).issues.some(x=>x.code==='SHIFT_MISMATCH'&&x.reference===closeEvent.id));
});
test('CP102B scoped Manager is an authorized independent shift closer',()=>{
 const s=seed(),sh=open(s);
 write(s,M,'shifts/'+sh.id+'/close',{actual_idr:cash(s).amount});
 assert.equal(p(s).status,'CHAIN_MATCH');
 assert.ok(validCashChain(read(s)));
});
test('CP102C shift opening requires the canonical operator account to remain in scope',()=>{
 const s=seed(),sh=open(s);
 s.accounts[sh.operator].tenant='demo-b';
 const a=p(s);
 assert.equal(a.status,'MISMATCH');
 assert.ok(a.issues.some(x=>x.code==='SHIFT_MISMATCH'));
 assert.ok(validCashChain(read(s)));
});
test('CP103B cash-chain rejects settlement actors without canonical active tenant identity',()=>{
 const s=seed(),t=submitted(s,'BNS');settle(s,t);
 const e=s.events.find(x=>x.kind==='SETTLEMENT_RECORDED');
 s.accounts[e.actor].tenant='demo-b';
 assert.ok(p(s).issues.some(x=>x.code==='ACTOR_MISMATCH'&&x.reference===e.id));
 assert.equal(p(s).status,'MISMATCH');
 const forged=seed(),tx=submitted(forged,'BNS');settle(forged,tx);
 const event=forged.events.find(x=>x.kind==='SETTLEMENT_RECORDED');
 event.actor='unregistered-settlement-actor';
 assert.ok(p(forged).issues.some(x=>x.code==='ACTOR_MISMATCH'&&x.reference===event.id));
});
test('CP103B cash-chain validates active role and branch/location scope for funding, reconciliation and shift events',()=>{
 const cases=[
  {make:s=>{move(s);return s.events.find(e=>e.kind==='CASH_DEPOSIT')},patch:{active:false}},
  {make:s=>{recon(s);return s.events.find(e=>e.kind==='CASH_RECONCILED')},patch:{role:'Owner'}},
  {make:s=>{open(s);return s.events.find(e=>e.kind==='SHIFT_OPENED')},patch:{branch:'TGR'}},
  {make:s=>{const sh=open(s);close(s,sh);return s.events.find(e=>e.kind==='SHIFT_CLOSED')},patch:{location:'L99'}}
 ];
 for(const c of cases){const s=seed(),e=c.make(s);Object.assign(s.accounts[e.actor],c.patch);const result=p(s);assert.equal(result.status,'MISMATCH',e.kind);assert.ok(result.issues.some(x=>x.code==='ACTOR_MISMATCH'&&x.reference===e.id),e.kind)}
});
test('CP103B cash-chain rejects cash funding actor with unauthorized role even when event and movement agree',()=>{
 const s=seed();move(s);const e=s.events.find(x=>x.kind==='CASH_DEPOSIT');s.accounts[e.actor].role='Teller';
 assert.ok(p(s).issues.some(x=>x.code==='ACTOR_MISMATCH'&&x.reference===e.id));
});
test('CP103C cash chain includes independent variance review and validates its decision link',()=>{
 const s=seed(),r=recon(s,String(BigInt(cash(s).amount)+25n));
 write(s,M,'cash/reconciliations/'+r.id+'/review',{synthetic:true,decision:'RECOUNT_REQUIRED',reason:'Verify physical count'});
 const e=s.events.find(x=>x.kind==='CASH_VARIANCE_REVIEWED');
 assert.ok(e);
 assert.equal(p(s).status,'CHAIN_MATCH');
 assert.ok(p(s).events.some(x=>x.id===e.id&&x.kind==='CASH_VARIANCE_REVIEWED'));
 assert.ok(validCashChain(read(s)));
 const forged=structuredClone(s);forged.events.find(x=>x.id===e.id).actor=T.id;
 assert.ok(p(forged).issues.some(x=>x.code==='ACTOR_MISMATCH'||x.code==='RECONCILIATION_MISMATCH'));
 assert.equal(p(forged).status,'MISMATCH');
 const badDecision=structuredClone(s);badDecision.events.find(x=>x.id===e.id).data.decision='APPROVE_WITHOUT_REASON';
 assert.ok(p(badDecision).issues.some(x=>x.code==='RECONCILIATION_MISMATCH'));
});
test('CP103C duplicate variance review cannot satisfy a single reconciliation decision',()=>{
 const s=seed(),r=recon(s,String(BigInt(cash(s).amount)+25n));
 write(s,M,'cash/reconciliations/'+r.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Reviewed variance'});
 const e=s.events.find(x=>x.kind==='CASH_VARIANCE_REVIEWED');
 const duplicate={...structuredClone(e),id:randomUUID()};s.events.push(duplicate);
 assert.ok(p(s).issues.some(x=>x.code==='REFERENCE_MISMATCH'&&x.reference===duplicate.id));
 assert.equal(p(s).status,'MISMATCH');
 assert.ok(validCashChain(read(s)));
});
test('CP103C variance review must follow a nonzero recorded discrepancy',()=>{
 const s=seed(),r=recon(s,String(BigInt(cash(s).amount)+25n));
 write(s,M,'cash/reconciliations/'+r.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Reviewed discrepancy'});
 const e=s.events.find(x=>x.kind==='CASH_VARIANCE_REVIEWED');
 s.reconciliations.find(x=>x.id===r.id).variance_idr='0';
 assert.ok(p(s).issues.some(x=>x.code==='RECONCILIATION_MISMATCH'&&x.reference===e.id));
 assert.equal(p(s).status,'MISMATCH');
});
test('CP103D orphan settlement ledger cannot disappear when its cash event is missing',()=>{
 const s=seed(),tx=submitted(s,'BNS');settle(s,tx);
 const event=s.events.find(e=>e.kind==='SETTLEMENT_RECORDED');
 const ledger=s.ledger_entries.find(x=>x.event_id===event.id);
 s.events=s.events.filter(e=>e.id!==event.id);
 const result=p(s);
 assert.equal(result.status,'MISMATCH');
 assert.ok(result.issues.some(x=>x.code==='ORPHAN_LEDGER_ENTRY'&&x.reference===ledger.id));
 assert.ok(result.issues.some(x=>x.code==='SETTLEMENT_TOTAL_MISMATCH'&&x.reference===tx.id));
 assert.ok(validCashChain(read(s)));
});
test('CP103D canonical tenant Admin remains a valid funding and independent variance-review actor',()=>{
 const s=seed();move(s,'100','DEPOSIT',A,T);
 assert.equal(p(s).status,'CHAIN_MATCH');
 const r=recon(s,String(BigInt(cash(s).amount)+25n));
 write(s,A,'cash/reconciliations/'+r.id+'/review',{synthetic:true,decision:'ACKNOWLEDGED',reason:'Admin review'});
 assert.equal(p(s).status,'CHAIN_MATCH');
 assert.ok(validCashChain(read(s)));
});
