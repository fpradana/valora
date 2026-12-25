import test from 'node:test';
import assert from 'node:assert/strict';
import {roleDesktopActions,countComposition,scopedBranchRows} from '../src/v20-desktop-role.mjs';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('desktop worklist includes only capabilities supplied by the workspace; zero remains zero',()=>{
 const a={pending_review:0,roleData:{pending_kyc:3,screenings:1,open_cases:2}};
 assert.deepEqual(roleDesktopActions('Compliance',a,[['review'],['kyc-review']],'aura').map(x=>[x.page,x.value]),[['review',0],['kyc-review',3]]);
 assert.deepEqual(roleDesktopActions('Compliance',{},[['compliance']],'aura').map(x=>x.value),['—','—']);
 assert.deepEqual(roleDesktopActions('Admin',{},[['rates'],['stock']]).map(x=>x.page),['rates','stock']);
 assert.deepEqual(roleDesktopActions('Admin',{},[]),[]);
});
test('Owner composition uses count rather than volume and handles empty, invalid or missing values',()=>{
 assert.deepEqual(countComposition({bns:24,bnb:18}),{bns:24,bnb:18,percent:57.1});
 assert.deepEqual(countComposition({bns:'0',bnb:8}),{bns:0,bnb:8,percent:0});
 assert.deepEqual(countComposition({bns:0,bnb:0}),{bns:0,bnb:0,percent:null});
 assert.deepEqual(countComposition({bns:-1,bnb:1}),{bns:'—',bnb:1,percent:null});
 assert.equal(countComposition({bns:1}).percent,null);
 assert.equal(countComposition({bns:Number.MAX_SAFE_INTEGER,bnb:1}).percent,null);
});
test('branch presentation keeps scoped records and exact amounts, never fabricates branch or location data',()=>{
 assert.deepEqual(scopedBranchRows({branches:[{branch:'JKT',count:0,volume:'900719925474099312345'}]}),[{label:'JKT',count:0,volume:'900719925474099312345'}]);
 assert.deepEqual(scopedBranchRows({branches:[{branch:'JKT'}]}),[{label:'JKT',count:'—',volume:'—'}]);
 assert.deepEqual(scopedBranchRows({}),[]);
});
test('desktop and transaction detail adapters preserve existing callbacks, workflow statuses and guard',()=>{
 const v=read('app/components/editions/v20-desktop-role.jsx'),s=read('app/components/editions/v20-role-summary.jsx'),h=read('app/components/editions/v20-detail-header.jsx'),shell=read('app/components/valora.jsx');
 assert.match(s,/desktop&&model&&\['Owner','Compliance','Admin'\]\.includes\(role\)/);assert.match(v,/countComposition\(data.counts\)/);assert.match(v,/go\(x.page\)/);assert.doesNotMatch(v,/\b(?:fetch|api)\(/);
 assert.match(h,/t.total_idr==null/);assert.match(h,/\['Pembayaran',t.payment\]/);assert.match(h,/bukan realisasi/);
 assert.equal((shell.match(/<V20DetailHeading /g)||[]).length,2);assert.equal((shell.match(/<TransactionDetail key=\{data.id\} guard=\{editorGuard.current\} canNavigate=\{canLeaveWorkspace\}/g)||[]).length,2);
 assert.match(read('app/layout.tsx'),/v20-desktop-role\.css/);
});
