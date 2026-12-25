import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {catalogueRehearsalEnabled91,catalogueWriteGate91,compareFavorites91} from '../src/relational-rehearsal91.mjs';
import {seed,profiles,run} from '../src/domain.mjs';import {encodeState} from '../src/state-codec.mjs';
import {VERSION} from '../src/version.mjs';
test('DEV91 catalogue rehearsal is opt-in, local QA-only, and fails before/after persistence',async()=>{
 const url=`postgresql://qa@127.0.0.1/valora_qa${VERSION.split('.')[1]}_0123456789abcdef`;
 assert.equal(catalogueRehearsalEnabled91(url),false);assert.equal(catalogueRehearsalEnabled91(url,{verifyCatalogueWrites:true}),true);
 for(const bad of [url.replace('127.0.0.1','example.invalid'),url.replace('valora_qa','valora_dev'),url+'?sslmode=disable',url.replace('0123456789abcdef','bad')])assert.throws(()=>catalogueRehearsalEnabled91(bad,{verifyCatalogueWrites:true}));
 assert.throws(()=>catalogueRehearsalEnabled91(url,{verifyCatalogueWrites:'true'}));
 const trace=[];const verify=async()=>{trace.push('verify');return {status:'PASS'}};const persist=async()=>{trace.push('persist');return 'saved'};
 assert.equal(await catalogueWriteGate91({enabled:true,initialized:true,verify,persist}),'saved');assert.deepEqual(trace.splice(0),['verify','persist','verify']);
 await catalogueWriteGate91({enabled:true,initialized:false,verify,persist});assert.deepEqual(trace.splice(0),['persist','verify']);
 await catalogueWriteGate91({enabled:false,initialized:true,verify,persist});assert.deepEqual(trace.splice(0),['persist']);
 for(const failure of [1,2]){let checks=0;await assert.rejects(catalogueWriteGate91({enabled:true,initialized:true,verify:async()=>{trace.push('verify');return {status:++checks===failure?'FAIL':'PASS'}},persist}),/must roll back/);assert.deepEqual(trace.splice(0),failure===1?['verify']:['verify','persist','verify']);}
 await assert.rejects(catalogueWriteGate91({enabled:true,initialized:true,verify,persist:async()=>{throw Error('DB failure')}}),/DB failure/);
});
test('DEV91 exact favorites shadow preserves actor scope, order, inactive versions and rejects drift',()=>{
 const s=seed(),a=profiles[0],b=profiles[1];const change=(u,c,active,v)=>run(s,u,'POST','rates/favorites',{currency:c,active,expected_version:v},{},randomUUID());
 change(a,'USD',true,0);change(a,'SGD',true,0);change(a,'USD',false,1);change(b,'USD',true,0);
 const {rows,meta}=encodeState(s),canonical=rows.filter(r=>r.collection==='currency_favorites').map(r=>r.payload),typed=structuredClone(canonical).reverse(),order=meta.order.currency_favorites;
 const accounts=profiles.map(({id,tenant,role,branch})=>({id,tenant,role,branch}));
 assert.deepEqual(compareFavorites91(canonical,typed,order,accounts,s.rates),{status:'PASS',collection:'currency_favorites',records:3,view_checks:accounts.length+1,canonical_unchanged:true});
 for(const change of [x=>x.pop(),x=>x[0].active=!x[0].active,x=>x[0].actor='missing',x=>x[0].tenant='other',x=>x[0].version++,x=>x[0].at=x[0].at.replace('Z','001Z'),x=>x[0].unknown='future',x=>x.push({...x[0]})]){const bad=structuredClone(typed);change(bad);assert.throws(()=>compareFavorites91(canonical,bad,order,accounts,s.rates),/shadow verification failed/)}
 assert.throws(()=>compareFavorites91(canonical,typed,[order[0],order[0],order[2]],accounts,s.rates),/shadow verification failed/);
 assert.equal(compareFavorites91([],[],[],accounts,s.rates).records,0);
});
