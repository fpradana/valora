import test from 'node:test';import assert from 'node:assert/strict';
import {relationalRehearsalEnabled92,reconciliationSummary92,relationalWriteGate92} from '../src/relational-gate92.mjs';import {VERSION} from '../src/version.mjs';import {projectionFieldMap} from '../src/relational-projection.mjs';
const catalogue={status:'PASS',records:5},masters={status:'PASS',collections:{bank_references:2,legal_profiles:1,invoice_templates:3}},favorites={status:'PASS',records:4};
const projection={status:'PASS',tables:Object.keys(projectionFieldMap()).map((table,i)=>({table,expected:i,missing:0,extra:0,secret:'not output'}))};
test('DEV92 combined reconciliation requires all exact checks and 39 unique projection results, returns counts only',()=>{
 const result=reconciliationSummary92(catalogue,masters,favorites,projection);assert.equal(result.status,'PASS');assert.deepEqual(result.exact_collections,{document_types:5,bank_references:2,legal_profiles:1,invoice_templates:3,currency_favorites:4});assert.equal(result.projection_tables.length,39);assert.ok(!JSON.stringify(result).includes('secret'));
 for(const bad of [{...projection,tables:projection.tables.slice(1)},{...projection,tables:projection.tables.map((r,i)=>i===0?{...r,table:'unknown'}:r)},{...projection,tables:[...projection.tables.slice(1),projection.tables[1]]},{...projection,tables:projection.tables.map((r,i)=>i===0?{...r,expected:-1}:r)}])assert.throws(()=>reconciliationSummary92(catalogue,masters,favorites,bad),/verification failed/);
 assert.throws(()=>reconciliationSummary92(catalogue,{...masters,status:'FAIL'},favorites,projection),/verification failed/);
 assert.equal(reconciliationSummary92(catalogue,masters,favorites,{...projection,tables:projection.tables.map((r,i)=>i===0?{...r,missing:1}:r)}).status,'FAIL');
});
test('DEV92 combined write rehearsal is QA-only and prevents persistence/commit on drift',async()=>{
 const url=`postgresql://qa@127.0.0.1/valora_qa${VERSION.split('.')[1]}_0123456789abcdef`;
 assert.equal(relationalRehearsalEnabled92(url),false);assert.equal(relationalRehearsalEnabled92(url,{verifyRelationalWrites:true}),true);
 for(const bad of [url.replace('127.0.0.1','example.invalid'),url.replace('valora_qa','valora_dev'),url+'?x=1',url.replace('0123456789abcdef','bad')])assert.throws(()=>relationalRehearsalEnabled92(bad,{verifyRelationalWrites:true}));assert.throws(()=>relationalRehearsalEnabled92(url,{verifyRelationalWrites:'true'}));
 for(const [enabled,initialized,fail,expected] of [[true,true,0,['verify','persist','verify']],[true,false,0,['persist','verify']],[false,true,0,['persist']],[true,true,1,['verify']],[true,true,2,['verify','persist','verify']]]){let n=0;const trace=[];const promise=relationalWriteGate92({enabled,initialized,verify:async()=>{trace.push('verify');return {status:++n===fail?'FAIL':'PASS'}},persist:async()=>{trace.push('persist');return 'saved'}});if(fail)await assert.rejects(promise,/must roll back/);else assert.equal(await promise,'saved');assert.deepEqual(trace,expected)}
});
