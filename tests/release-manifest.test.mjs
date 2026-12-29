import test from 'node:test';import assert from 'node:assert/strict';
import {decideRelease,renderManifest,collectState,defaultGates,EVIDENCE} from '../scripts/release-manifest.mjs';
import {TARGET} from '../scripts/release-gate99.mjs';
const root=new URL('..',import.meta.url).pathname;
const gate=(id,status,extra={})=>({id,label:id,status,...extra});

test('CP113 manifest decision is NO-GO while any mandatory gate is open',()=>{
 for(const status of ['NOT_RUN','BLOCKED','FAIL','APPROVED_SIM_LIMIT'])
  assert.equal(decideRelease([gate('a','PASS'),gate('b',status)]).verdict,'NO-GO',status);
 assert.deepEqual(decideRelease([gate('a','PASS'),gate('b','NOT_RUN')]).open,['b']);
});

test('CP114 GO only when every mandatory gate is PASS or APPROVED_ALTERNATIVE',()=>{
 assert.equal(decideRelease([gate('a','PASS'),gate('b','APPROVED_ALTERNATIVE')]).verdict,'GO');
 assert.equal(decideRelease([gate('a','PASS'),gate('info','NOT_RUN',{mandatory:false})]).verdict,'GO');
 assert.throws(()=>decideRelease([]));
});

test('CP113 manifest renders deterministically from repo state with NO-GO verdict',()=>{
 const state=collectState(root,'a'.repeat(40));
 const md=renderManifest(state);
 assert.equal(md,renderManifest(collectState(root,'a'.repeat(40))));
 assert.match(md,/\*\*NO-GO\*\*/);
 assert.match(md,/188 steps \/ 750 instructions/);
 assert.match(md,/218 scenarios; status: NOT_RUN=218/);
 assert.match(md,/hosting checks: 10 /);
 assert.ok(md.includes(EVIDENCE.cp106Candidate));
 for(const [,url] of EVIDENCE.ci)assert.ok(md.includes(url),url);
 assert.equal(state.target,TARGET);
 assert.equal(state.manual.formalUat.NOT_RUN,188);
 assert.equal(state.manual.parity.POLICY_BLOCKED,33);
});

test('CP113 default gates stay open until acceptance counts actually close',()=>{
 const open=defaultGates({manual:{total:188,formalUat:{NOT_RUN:188}},uat:{total:218,statuses:{NOT_RUN:218}},hosting:{total:10}});
 assert.equal(decideRelease(open).verdict,'NO-GO');
 assert.ok(open.every(g=>g.status!=='PASS'));
});
