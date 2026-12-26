import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {settlementAvailable,dedicatedSettlementReceipt} from '../src/v20-dedicated-operations.mjs';
import {profiles} from '../src/domain.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const controller=read('app/components/valora.jsx');
const classic=controller.slice(controller.indexOf("if(edition==='classic')"),controller.indexOf('const editionGroups='));
const source=n=>read('app/classic-v20/'+n+'.jsx');
const T=profiles.find(x=>x.role==='Teller');
const tx={id:'tx',tenant:T.tenant,branch:T.branch,location:T.location,direction:'BNS',workflow:'SUBMITTED',review:'NOT_REQUIRED',version:5,legs:[{id:'leg',method:'CASH',allocated_idr:'1000',realized_idr:'0'}]};
test('CP25 Classic settlement and CIF merge buttons use explicit dedicated callbacks, no nested command gate',()=>{
 assert.match(source('transaction-workspace'),/onClick=\{\(\)=>onSettlement\(l.id\)\}/);
 assert.doesNotMatch(source('transaction-workspace'),/form\('Catat pembayaran aktual'/);
 assert.match(source('customer-workspace'),/disabled=\{busy\|\|readBlocked\} onClick=\{onMerge\}>Gabungkan/);
 assert.doesNotMatch(source('customer-workspace'),/form\('Ajukan penggabungan CIF'/);
 assert.match(classic,/<TransactionDetail [^>]*onSettlement=\{openSettlement\}/);
 assert.match(classic,/<CustomerDirectory onMerge=\{openMerge\}/);
});
test('CP25 Classic batch rate and master status select explicit anchors',()=>{
 assert.match(source('rate-workspace'),/openBulk\(detailRows.find\(r=>r.active\)\)/);
 assert.doesNotMatch(source('rate-workspace'),/<BulkRateEditor|Bulk\(detailRows\)/);
 assert.match(source('operations'),/onClick=\{\(\)=>openMasterStatus\(x\)\}/);
 assert.doesNotMatch(source('operations'),/make\('admin\/rates\/'\+x.id\+'\/status'/);
 assert.match(classic,/openBulk=\{openBulkRate\}/);
 assert.match(classic,/openMasterStatus=\{openMasterStatus\}/);
});
test('CP25 versioned Classic overrides resolve local imports and preserve original non-migrated component bindings',()=>{
 for(const [file,component] of [['customer-workspace','CustomerDirectory'],['transaction-workspace','TransactionDetail'],['rate-workspace','RateWorkspace'],['operations','AdminWorkspace']]){
  assert.match(controller,new RegExp(`import \\{ ${component} as ${component}V20 \\} from '../classic-v20/${file}.jsx'`));
  assert.match(classic,new RegExp(`const ${component}=${component}V20;`));
  for(const [,spec] of source(file).matchAll(/from ['"](\.[^'"]+)['"]/g)){
   const path=new URL('../app/classic-v20/'+spec,import.meta.url);assert.ok(existsSync(path)||existsSync(new URL(path.href+'.jsx')),file+' '+spec);
  }
 }
 assert.match(classic,/const \{CustomerDetail\}=ClassicModule1/);
 assert.match(classic,/const \{TransactionInvoice\}=ClassicModule9/);
 assert.match(controller,/import \{ImportWorkspace,ReportWorkspace,AdminWorkspace,InheritedIdentifiers\} from '\.\/operations\.jsx'/);
 assert.match(classic,/<ReportWorkspace guard=/);
 assert.doesNotMatch(classic,/const \{ReportWorkspace\}=ClassicModule17/);
});
test('CP25 settlement preflight rejects mismatched branch and location even in same tenant',()=>{
 assert.ok(settlementAvailable(tx,'leg',T));
 assert.equal(settlementAvailable({...tx,branch:'OTHER'},'leg',T),false);
 assert.equal(settlementAvailable({...tx,location:'OTHER'},'leg',T),false);
 const M=profiles.find(x=>x.role==='Manager');assert.equal(settlementAvailable({...tx,branch:'OTHER'},'leg',M),false);
 assert.ok(settlementAvailable({...tx,location:'OTHER'},'leg',M));
});
test('CP25 settlement preflight refuses unsafe next version',()=>{
 assert.equal(settlementAvailable({...tx,version:Number.MAX_SAFE_INTEGER},'leg',T),false);
 assert.equal(settlementAvailable({...tx,version:0},'leg',T),false);
 assert.ok(settlementAvailable({...tx,version:Number.MAX_SAFE_INTEGER-1},'leg',T));
});
test('CP25 settlement receipt must correspond to exact submitted version',()=>{
 const next={...tx,version:6,legs:[{...tx.legs[0],realized_idr:'100'}]},payload={amount_idr:'100',expected_version:5};
 assert.ok(dedicatedSettlementReceipt(tx,'leg',payload,next));
 assert.equal(dedicatedSettlementReceipt(tx,'leg',{...payload,expected_version:4},next),null);
 assert.equal(dedicatedSettlementReceipt(tx,'leg',{amount_idr:'100'},next),null);
});
