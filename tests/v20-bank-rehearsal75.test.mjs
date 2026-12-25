import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {operationallyReconciled,operationalReviewDirectory,recordOperationalReview} from '../src/permission-financial-reconciliation-v20.mjs';import {rehearsalDecision} from '../src/permission-runtime-v20.mjs';
import {seed,run,profiles,governanceMakerDirectory,governanceMakerPreview,governanceMakerCommit,governanceReviewDirectory} from '../src/domain.mjs';import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';import {operatorDirectory,operatorPreview,operatorCommit} from '../src/permission-operator-v20.mjs';
process.env.VALORA_RBAC_REHEARSAL='1';process.env.VALORA_SUPER_ADMIN_REHEARSAL='1';delete process.env.DATABASE_URL;
const root={id:'root',tenant:'demo',role:'SuperAdmin',active:true,governance_enabled:true,branch:null,location:null};
function fixture(open=true){const s=seed();stagePermissionPolicy(s,'demo');s.accounts={root:{...root},[profiles[2].id]:{...profiles[2],active:true}};if(open)for(const action of ['ASSIGN','OPEN']){const d=operatorDirectory(s,root),b={expected_revision:d.revision,expected_version:d.assignment.version,action,branch:'JKT',location:'L02',actual_idr:action==='OPEN'?d.locations.find(x=>x.location==='L02').amount:null,reason:'QA'};operatorCommit(s,root,{...b,snapshot:operatorPreview(s,root,b).snapshot},true)}return s}
const detail={direction:'BNS',customer_id:'demo-c1',rate_id:'demo-USD-100-A',pieces:'1',method:'CASH',source_funds:'Synthetic QA',purpose:'Synthetic QA'};
function body(s,action='CREATE',row=null,patch={}){const d=governanceMakerDirectory(s,root);return {expected_revision:d.revision,expected_context_version:d.assignment.version,action,transaction_id:row?.id??null,expected_version:row?.version??null,details:['CREATE','UPDATE'].includes(action)?{...detail}:null,reason:'QA',...patch}}
function commit(s,b){const p=governanceMakerPreview(s,root,b);return governanceMakerCommit(s,root,{...b,snapshot:p.snapshot},true).transaction}
function approved(s,direction='BNS',method='CASH'){let row=commit(s,body(s,'CREATE',null,{details:{...detail,direction,method}}));row=commit(s,body(s,'SUBMIT',row));return run(s,profiles[2],'POST','transactions/'+row.id+'/review',{expected_version:row.version,decision:'APPROVE',reason:'Independent QA'},{},randomUUID())}
const pay=(s,row,patch={})=>body(s,'SETTLE',row,{details:{evidence:'QA receipt',cash_received_idr:row.direction==='BNS'?row.total_idr:null,change_idr:row.direction==='BNS'?'0':null},...patch});
const hand=(s,row)=>body(s,'HANDOVER',row,{details:{evidence:'QA handover'}});
const manager=profiles[2];
function complete(s,direction='BNS'){const row=approved(s,direction);return commit(s,hand(s,commit(s,pay(s,row))))}
function proposal(s){const d=run(s,manager,'GET','accounting/operational-reviews');const row=d.rows[0];assert(row,'eligible financial review');return {id:row.id,body:{expected_revision:d.revision,expected_version:row.version,fingerprint:row.fingerprint,reason:'QA review',evidence:'QA receipt and handover checked'}}}
function acknowledge(s,p=proposal(s)){return run(s,manager,'POST','transactions/'+p.id+'/operational-review',p.body,{},randomUUID())}
function operate(s,action){const d=operatorDirectory(s,root),b={expected_revision:d.revision,expected_version:d.assignment.version,action,branch:action==='RELEASE'?null:'JKT',location:action==='RELEASE'?null:'L02',actual_idr:['OPEN','CLOSE'].includes(action)?d.locations.find(x=>x.location==='L02').amount:null,reason:'QA'};return operatorCommit(s,root,{...b,snapshot:operatorPreview(s,root,b).snapshot},true)}

const bankPay=(s,row,details={evidence:'SIM-BANK:QA-001',cash_received_idr:null,change_idr:null})=>body(s,'SETTLE',row,{details});
for(const direction of ['BNS','BNB'])test('CP75 '+direction+' BANK simulation, handover, Manager reconciliation and shift release',()=>{
 const s=fixture(),r=approved(s,direction,'BANK'),b=bankPay(s,r),before=structuredClone(s),preview=governanceMakerPreview(s,root,b);
 assert.deepEqual(s,before);assert.equal(preview.impact.cash_before,preview.impact.cash_after);
 assert.throws(()=>governanceMakerCommit(s,root,{...b,snapshot:preview.snapshot},false));
 const paid=commit(s,b);assert.equal(paid.payment,'VERIFIED');assert.deepEqual(s.cash,before.cash);assert.deepEqual(s.stock,before.stock);
 const entry=s.ledger_entries[0];assert.equal(entry.policy,'SIMULATION_CLEARING_ONLY');assert(entry.lines.some(x=>x.account==='BANK_CLEARING'&&x[direction==='BNS'?'debit':'credit']===r.total_idr));
 assert(!entry.lines.some(x=>x.account==='CASH_PHYSICAL'));assert.throws(()=>commit(s,b));
 const done=commit(s,hand(s,paid));assert.equal(done.workflow,'FINANCIAL_REVIEW');assert.equal(s.transactions[0].journal,'PENDING_POLICY');
 assert.throws(()=>operate(s,'CLOSE'));const row=operationalReviewDirectory(s,manager).rows[0];assert.equal(row.method,'BANK');assert.equal(row.cash_delta,'0');
 acknowledge(s);assert(operationallyReconciled(s,s.transactions[0]));assert.deepEqual(s.cash,before.cash);assert.equal(operate(s,'CLOSE').shift.status,'CLOSED');operate(s,'RELEASE');
});
test('CP77 BANK rejects invalid reference, cash details, extra fields, stale preview, self approval and wrong context without mutation',()=>{
 const s=fixture(),r=approved(s,'BNS','BANK'),valid=bankPay(s,r),before=structuredClone(s);
 for(const details of [{evidence:'real reference',cash_received_idr:null,change_idr:null},{evidence:'SIM-BANK:invalid space',cash_received_idr:null,change_idr:null},{...valid.details,cash_received_idr:'0'},{...valid.details,change_idr:'0'},{...valid.details,amount_idr:'1'}])assert.throws(()=>commit(s,bankPay(s,r,details)));
 assert.throws(()=>commit(s,{...valid,expected_context_version:0}));assert.deepEqual(s,before);
 const p=governanceMakerPreview(s,root,valid);s.cash.find(c=>c.location==='L02'&&c.tenant==='demo').amount='85000001';const changed=structuredClone(s);
 assert.throws(()=>governanceMakerCommit(s,root,{...valid,snapshot:p.snapshot},true));assert.deepEqual(s,changed);
 s.events.find(e=>e.kind==='REVIEW_DECISION').actor=root.id;assert.throws(()=>commit(s,valid));
});
test('CP77 corrupt settlement event or clearing evidence prevents physical handover',()=>{
 for(const mutate of [s=>s.ledger_entries[0].lines[0].account='CASH_PHYSICAL',s=>s.events.find(e=>e.kind==='SETTLEMENT_RECORDED').data.cash_balance={before_idr:'0',after_idr:'0'},s=>s.events.find(e=>e.kind==='SETTLEMENT_RECORDED').actor='other',s=>s.events.find(e=>e.kind==='SETTLEMENT_RECORDED').data.evidence='not synthetic',s=>s.ledger_entries.push({...s.ledger_entries[0]})]){
  const s=fixture(),r=approved(s,'BNS','BANK'),paid=commit(s,bankPay(s,r));mutate(s);const before=structuredClone(s);assert.throws(()=>commit(s,hand(s,paid)));assert.deepEqual(s,before);
 }
});
test('CP77 corrupt BANK proof after handover blocks Manager acknowledgment and shift close',()=>{
 const s=fixture(),r=approved(s,'BNB','BANK');commit(s,hand(s,commit(s,bankPay(s,r))));const p=proposal(s);
 s.events.find(e=>e.kind==='SETTLEMENT_RECORDED').data.change_idr='0';assert.equal(operationalReviewDirectory(s,manager).rows.length,0);assert.throws(()=>acknowledge(s,p));assert.throws(()=>operate(s,'CLOSE'));
});
