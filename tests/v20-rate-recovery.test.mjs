import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seed,run,profiles} from '../src/domain.mjs';
import {validRateWorkspace,readRateWorkspace,bulkRateRefreshOutcome,requireBulkRefresh,stockBulkLocation} from '../src/v20-rate-recovery.mjs';
const user=profiles[2];
const get=(s,u,path)=>run(s,u,'GET',path,{},{});
const master=()=>get(seed(),user,'rates');
test('CP17 scoped rate and favorite workspace accepts real server fixtures and empty lists',()=>{
 const s=seed();for(const u of profiles.filter(u=>u.role!=='Owner'))assert.equal(validRateWorkspace(get(s,u,'rates'),get(s,u,'rates/favorites'),u),true);
 assert.equal(validRateWorkspace([],[],user),true);
 const r=master();assert.equal(validRateWorkspace(r,[{currency:r[0].currency,active:true,version:1}],user),true);
});
test('CP17 rejects malformed, duplicate and out-of-scope master data',()=>{
 const rows=master();for(const patch of [{id:''},{tenant:'other'},{branch:'other'},{version:0},{face:'0'},{buy:'NaN'},{sell:'1'},{active:'true'},{buy:'1'.repeat(19)}])assert.equal(validRateWorkspace([{...rows[0],...patch}],[],user),false,JSON.stringify(patch));
 assert.equal(validRateWorkspace([rows[0],rows[0]],[],user),false);
 assert.equal(validRateWorkspace([null],[],user),false);
});
test('CP17 validates favorite keys and versions against loaded master',()=>{
 const rows=master(),f={currency:rows[0].currency,active:true,version:1};for(const bad of [[f,f],[{...f,currency:'ZZZ'}],[{...f,active:1}],[{...f,version:0}],[null],null])assert.equal(validRateWorkspace(rows,bad,user),false);
});
test('CP17 rate read requires both endpoints and fences between and after requests',async()=>{
 const rows=master(),calls=[];let checks=0;const api=async p=>{calls.push(p);return p==='rates'?rows:[]};
 assert.deepEqual(await readRateWorkspace(api,user,()=>checks++),{rows,favorites:[]});assert.deepEqual(calls,['rates','rates/favorites']);assert.equal(checks,2);
 await assert.rejects(readRateWorkspace(async p=>{if(p==='rates/favorites')throw Error('offline');return rows},user),/offline/);
 await assert.rejects(readRateWorkspace(async p=>p==='rates'?rows:[{currency:'ZZZ',active:true,version:1}],user),/scope/);
 calls.length=0;await assert.rejects(readRateWorkspace(api,user,()=>{throw new DOMException('scope changed','AbortError')}),{name:'AbortError'});assert.deepEqual(calls,['rates']);
});
test('CP17 stale and unverifiable batch acknowledgements cannot be reported as saved',async()=>{
 assert.equal(bulkRateRefreshOutcome('stale',false),'reloaded');assert.equal(bulkRateRefreshOutcome('stale',true),'reloaded');assert.equal(bulkRateRefreshOutcome('refresh',false),'unverified');assert.equal(bulkRateRefreshOutcome('refresh',true),'saved');
 await assert.rejects(requireBulkRefresh(async()=>false),/Refresh gagal/);await assert.rejects(requireBulkRefresh(async()=>{throw Error('offline')}),/offline/);await requireBulkRefresh(async()=>[]);
});
test('CP17 bulk stock requires explicit valid location and drops stale choice',()=>{
 assert.equal(stockBulkLocation(['a','b'],''),'');assert.equal(stockBulkLocation(['a','b'],'b'),'b');assert.equal(stockBulkLocation(['a'],'b'),'');assert.equal(stockBulkLocation([],'a'),'');
});
test('CP17 shared controller uses atomic master and recovery in both render branches; native bulk locks non-write phases',()=>{
 const c=readFileSync(new URL('../app/components/valora.jsx',import.meta.url),'utf8');assert.match(c,/await readRateWorkspace\(api,user.user,checkRead\)/);assert.equal((c.match(/inert=\{rateBlocked\|\|undefined\}/g)||[]).length,2);assert.equal((c.match(/overview=rateBlocked\?null:rateOverview\(data\)/g)||[]).length,2);
 for(const file of ['rate-bulk','stock-bulk'])assert.match(readFileSync(new URL(`../app/components/${file}.jsx`,import.meta.url),'utf8'),/!\['edit','uncertain'\]\.includes\(phase\)/);
});
