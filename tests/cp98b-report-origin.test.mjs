import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,run,profiles} from '../src/domain.mjs';
import {seedHistory} from '../src/rich-seed.mjs';
import {createReportReturnHistory,reportReturnContext,restoreReportReturn} from '../src/report-return-cp98b.mjs';
import {reportGroupKey,reportGroupQuery} from '../src/recap-navigation118.mjs';
import {historyTarget,sameHistoryEntry} from '../src/workspace-history9920.mjs';
import {annotateHistoryEntry} from '../src/native-router9966.mjs';
const M=profiles[2],B=profiles[6];
function fixture(code='CONSOLIDATED',filter={search:'Ayu Demo'}){
 const s=seed();seedHistory(s);
 const api=async path=>{const [name,query]=path.split('?');return run(s,M,'GET',name,{},Object.fromEntries(new URLSearchParams(query)))};
 const preview=run(s,M,'GET','reports/preview/'+code,{},{view:'ANALYTIC',...filter});
 const group=reportGroupKey(preview,preview.rows[0]);
 return {s,api,preview,group};
}
for(const [code,filter] of [['CONSOLIDATED',{search:'Ayu Demo'}],['SUMMARY',{bucket:'WEEK',direction:'BNS'}],['DENOMINATION',{}],['PAYMENT',{}]])test(`CP98B ${code} restores effective criteria, fingerprint and selected group via fresh reads`,async()=>{
 const {api,preview,group}=fixture(code,filter);const detail=await api(reportGroupQuery(preview,group,1,1));
 const context=reportReturnContext(preview,detail,detail.items[0].id,M.role);
 assert.deepEqual(Object.keys(context).sort(),['code','filter','group','hash','id','limit','page']);assert.deepEqual(context.filter,preview.filter);
 const restored=await restoreReportReturn(api,context,M.role);assert.equal(restored.preview.preview_hash,preview.preview_hash);assert.deepEqual(restored.preview.rows,preview.rows);assert.deepEqual(restored.detail,detail);
});
test('CP98B context capture rejects wrong transaction, stale detail and unauthorized role',async()=>{
 const {api,preview,group}=fixture();const detail=await api(reportGroupQuery(preview,group));
 assert.throws(()=>reportReturnContext(preview,detail,'foreign',M.role));assert.throws(()=>reportReturnContext(preview,{...detail,preview_hash:'0'.repeat(64)},detail.items[0].id,M.role));assert.throws(()=>reportReturnContext(preview,detail,detail.items[0].id,'Owner'));
});
test('CP98B stale source drops preview and group and retains filters, denied scope drops criteria',async()=>{
 const {s,api,preview,group}=fixture();const detail=await api(reportGroupQuery(preview,group));const context=reportReturnContext(preview,detail,detail.items[0].id,M.role);
 const tx=s.transactions.find(t=>t.id===detail.items[0].id);tx.customer_label='Renamed historical test';
 const stale=await restoreReportReturn(api,context,M.role);assert.deepEqual(stale.filter,context.filter);assert.equal(stale.preview,undefined);assert.equal(stale.detail,undefined);assert.match(stale.notice,/Data laporan berubah/);
 const denied=await restoreReportReturn(async()=>{throw Object.assign(Error('denied'),{status:403})},context,M.role);assert.equal(denied.filter,undefined);assert.equal(denied.preview,undefined);assert.match(denied.notice,/hak akses/);
 const owner=await restoreReportReturn(()=>assert.fail('Unauthorized request'),context,'Owner');assert.equal(owner.filter,undefined);
});
test('CP98B stale group or superseded restoration does not publish a preview',async()=>{
 const {api,preview,group}=fixture();const detail=await api(reportGroupQuery(preview,group));const context=reportReturnContext(preview,detail,detail.items[0].id,M.role);
 const stale=await restoreReportReturn(async path=>{if(path.includes('/drilldown/'))throw Object.assign(Error('stale'),{status:409});return api(path)},context,M.role);assert.equal(stale.preview,undefined);assert.match(stale.notice,/Data laporan berubah/);
 await assert.rejects(restoreReportReturn(api,context,M.role,()=>{throw new DOMException('superseded','AbortError')}),{name:'AbortError'});
});
test('CP98B history identity and scope distinguish duplicate URLs, direct access and session reset',()=>{
 const history=createReportReturnHistory(),source={pathname:'/workspace/reports/CONSOLIDATED',search:'',index:2,browserKey:'source'},detail={pathname:'/workspace/journal/a/detail',search:'',index:3,browserKey:'detail'};
 const origin=history.capture(source,{id:'a'},M);history.bindDetail(detail,origin);
 assert.equal(history.report(source,M),origin);assert.equal(history.detail(detail,M,'a'),origin);
 assert.equal(history.report({...source,browserKey:'duplicate'},M),null);assert.equal(history.detail(detail,M,'b'),null);assert.equal(history.report(source,B),null);assert.equal(history.detail(detail,{...M,branch:'TGR'},'a'),null);
 assert.equal(createReportReturnHistory().detail(detail,M,'a'),null);history.clear();assert.equal(history.report(source,M),null);
});
test('CP98B legacy history uses opaque per-entry identity without copying criteria to Next state',()=>{
 const id='b9db4d73-0f6a-498b-9a83-90112395761a',loc={pathname:'/workspace/reports/CONSOLIDATED',search:''};let state={__NA:true,tree:{segment:'reports'}};
 const history={get state(){return state},replaceState(next){state=next}};annotateHistoryEntry(history,2,id);assert.deepEqual(state,{__NA:true,tree:{segment:'reports'},valoraIndex:2,valoraEntryId:id});
 const entry=historyTarget(loc,state);const memory=createReportReturnHistory();const origin=memory.capture(entry,{id:'a'},M);assert.equal(memory.report(entry,M),origin);
 const reused=historyTarget(loc,{...state,valoraEntryId:'a9db4d73-0f6a-498b-9a83-90112395761a'});assert.equal(sameHistoryEntry(entry,reused),false);assert.equal(memory.report(reused,M),null);assert.equal(memory.report(historyTarget(loc,{valoraIndex:2}),M),null);
});
