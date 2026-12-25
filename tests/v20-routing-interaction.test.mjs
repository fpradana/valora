import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWorkspaceRoute,workspacePath} from '../src/workspace-route9915.mjs';
import {workspaceBreadcrumb} from '../src/workspace-registry9919.mjs';
import {validWorkspaceDirectory,matchesDirectoryRequest,createDirectoryReader} from '../src/directory-read9924.mjs';
import {readListQuery} from '../src/workspace-query9916.mjs';
import {canonicalJournalDetailQuery} from '../src/transaction-navigation9937.mjs';
import {customerDirectoryState} from '../src/customer-navigation9936.mjs';
const journal={items:[{id:'demo-a'},{id:'demo-b'}],total:2,page:1,limit:12,pages:1,sort:'newest',summary:{count:2,review:0,unpaid:0,total_idr:'100'}};
test('CP16 malformed routes and prototype-named segments fail closed',()=>{
 for(const path of [null,undefined,{},42,'/workspace/constructor/x','/workspace/toString/x','/workspace/__proto__/x','/workspace/hasOwnProperty/x'])assert.equal(parseWorkspaceRoute(path),null);
 for(const page of ['constructor','toString','__proto__'])assert.deepEqual(workspaceBreadcrumb({page}),['Workspace']);
 assert.deepEqual(workspaceBreadcrumb({page:'settings',tab:'constructor'}),['Workspace','Pengaturan']);
});
test('CP16 wizard path requires an integer valid step, not inherited array properties',()=>{
 for(const step of ['constructor','length','0',-1,5,NaN,null])assert.throws(()=>workspacePath({page:'wizard',id:'demo-a',step}),/Rute workspace tidak valid/);
 assert.throws(()=>workspacePath(null),/Rute workspace tidak valid/);
 assert.equal(workspacePath({page:'wizard',id:'demo-a',step:0}),'/workspace/exchange/draft/demo-a/nasabah');
});
test('CP16 directory rejects duplicate identities and out-of-contract page size',()=>{
 assert.equal(validWorkspaceDirectory('journal',journal),true);
 assert.equal(validWorkspaceDirectory('journal',{...journal,items:[{id:'demo-a'},{id:'demo-a'}]}),false);
 assert.equal(validWorkspaceDirectory('journal',{...journal,limit:101}),false);
});
test('CP16 directory accepts legitimate clamped page but rejects wrong page, size and sort',()=>{
 assert.equal(matchesDirectoryRequest('journal','transactions?page=5&limit=12&summary=1',journal),true);
 assert.equal(matchesDirectoryRequest('journal','transactions?page=1&limit=25',journal),false);
 assert.equal(matchesDirectoryRequest('journal','transactions?page=1&limit=12&sort=oldest',journal),false);
 const second={...journal,total:13,pages:2,page:2,items:[{id:'demo-b'}]};
 assert.equal(matchesDirectoryRequest('journal','transactions?page=1&limit=12',second),false);
 assert.equal(matchesDirectoryRequest('journal','transactions?page=5&limit=12',second),true);
});
test('CP16 mismatched response is rejected and retry is a fresh GET',async()=>{
 const reader=createDirectoryReader(),calls=[];const path='transactions?page=1&limit=12&sort=oldest&summary=1';
 const api=async(p,m,b,k)=>{calls.push([p,m,b,k]);return calls.length===1?journal:{...journal,sort:'oldest'}};
 await assert.rejects(reader.read(api,'journal',path),/Format data/);
 assert.equal((await reader.read(api,'journal',path)).sort,'oldest');
 assert.deepEqual(calls,[[path,'GET',undefined,undefined],[path,'GET',undefined,undefined]]);
});
test('CP16 private legacy URL criteria reset nonportable page on both directory and detail',()=>{
 assert.deepEqual(readListQuery('customers','?q=private&nationality=demo&page=5&limit=25&sort=cif_desc'),{filters:{},view:{page:1,limit:25,sort:'cif_desc'}});
 assert.equal(customerDirectoryState('?birth_from=2000-01-01&page=3').view.page,1);
 assert.equal(canonicalJournalDetailQuery('?q=private&q=other&page=8&direction=BNS&list=archives'),'?direction=BNS&list=archives');
 assert.equal(readListQuery('review','?q=%20&page=4').view.page,4);
 assert.equal(readListQuery('journal','?page=4').view.page,4);
});
