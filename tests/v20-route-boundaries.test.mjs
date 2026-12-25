import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWorkspaceRoute,workspacePath} from '../src/workspace-route9915.mjs';
import {routeInventory,workspaceBreadcrumb} from '../src/workspace-registry9919.mjs';
import {auditRouteState,auditRouteQuery,underlyingRouteState,canonicalUnderlyingQuery} from '../src/aux-route9952.mjs';
import {historyTarget,historyRollback,historyWrite,nextHistoryIndex} from '../src/workspace-history9920.mjs';
import {isNativeWorkspaceUrl,createNativeNavigation,annotateHistoryEntry,sameNativeUrl} from '../src/native-router9966.mjs';

test('CP19 all registered routes still roundtrip; tab serializer cannot impersonate nested entities',()=>{
 for(const {sample,canonical} of routeInventory())assert.deepEqual(parseWorkspaceRoute(canonical),parseWorkspaceRoute(sample));
 for(const r of [{page:'reports',tab:'snapshot/demo-id'},{page:'imports',tab:'batch/demo-id'},{page:'compliance',tab:'cases/demo-id'},{page:'journal',tab:'demo-id/detail'},{page:'settings',tab:'constructor'},{page:'cash',tab:'unknown'},{page:'cash',tab:['position']},{page:'cash',tab:'position/'}])assert.throws(()=>workspacePath(r),/Rute tab tidak valid/);
 assert.equal(workspacePath({page:'rates',tab:undefined}),'/workspace/rates');
 assert.equal(workspacePath({page:'reports',tab:'UKA_STOCK'}),'/workspace/reports/UKA_STOCK');
});
test('CP19 breadcrumb rejects inherited or noninteger steps and tabs',()=>{
 for(const step of ['constructor','length','0',-1,5,null])assert.deepEqual(workspaceBreadcrumb({page:'wizard',step}),['Workspace','Transaksi valas','Draft','Nasabah']);
 for(const tab of ['constructor','__proto__','toString'])assert.deepEqual(workspaceBreadcrumb({page:'customer-detail',tab}),['Workspace','Nasabah','Detail nasabah','Profil']);
 assert.equal(workspaceBreadcrumb({page:'customer-detail',tab:'history'}).at(-1),'Riwayat transaksi');
});
test('CP19 audit legacy search strips private criteria and resets its page',()=>{
 assert.deepEqual(auditRouteState('?q=private&page=4&limit=25&sort=actor_desc'),{q:'',page:1,limit:25,sort:'actor_desc'});
 assert.equal(auditRouteQuery(auditRouteState('?q=&q=private&page=7&sort=at_desc')),'?sort=at_desc');
 assert.equal(auditRouteState('?q=%20&page=4').page,4);
});
test('CP19 underlying report legacy private search resets page but keeps public dates',()=>{
 const dates='uploaded_from=2026-01-01&uploaded_to=2026-02-01';
 assert.equal(canonicalUnderlyingQuery('?'+dates+'&q=private&uploaded_page=7'),'?'+dates);
 assert.equal(underlyingRouteState('?q=&q=private&uploaded_page=9').page,1);
 assert.equal(underlyingRouteState('?q=%20&uploaded_page=9').page,9);
});
test('CP19 unsafe history metadata cannot cause invalid traversal or overflow',()=>{
 const loc={pathname:'/workspace/cash',search:''};
 for(const index of [-1,-999,Number.MAX_SAFE_INTEGER+1,Infinity,1.5]){
  assert.equal(historyTarget(loc,{valoraIndex:index},index).index,null);
  assert.deepEqual(historyRollback({...loc,index},{pathname:'/workspace/stock',search:'',index:3}),{replace:'/workspace/cash',index:0});
  assert.equal(historyWrite({...loc,index},'/workspace/stock').index,1);
 }
 assert.throws(()=>nextHistoryIndex(Number.MAX_SAFE_INTEGER),/Indeks riwayat/);
 assert.equal(nextHistoryIndex(Number.MAX_SAFE_INTEGER,true),Number.MAX_SAFE_INTEGER);
 let wrote=false;assert.throws(()=>annotateHistoryEntry({replaceState(){wrote=true}},-1));assert.equal(wrote,false);
});
test('CP19 unsafe native destinations never reach router, even when a valid navigation is pending',()=>{
 const writes=[],loc={pathname:'/workspace/cash',search:'',index:1};
 const nav=createNativeNavigation({read:()=>loc,write:(...a)=>writes.push(a),stamp:()=>loc});
 const invalid=['https://outside.invalid/workspace/cash','//outside.invalid','javascript:alert(1)','/\\outside.invalid','/workspace/../api/v1/me','/workspace/cash#hash','/workspace/cash\n','/workspace/unknown','/workspace/cash/%2f'];
 for(const path of invalid){assert.equal(isNativeWorkspaceUrl(path),false);assert.throws(()=>nav.request(path),/Tujuan navigasi/)}
 assert.equal(writes.length,0);
 assert.equal(nav.request('/workspace/cash/shifts?sort=at_desc'),true);
 assert.throws(()=>nav.request('//outside.invalid'),/Tujuan navigasi/);
 assert.throws(()=>nav.request('/workspace/stock',true,-1),/Tujuan navigasi/);
 assert.equal(nav.pending,true);assert.equal(writes.length,1);nav.cancel();
 assert.equal(sameNativeUrl('http://[bad','/workspace/cash'),false);
});
