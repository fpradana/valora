import test from 'node:test';
import assert from 'node:assert/strict';
import {roleSummaryV20,hasV20RoleSummary} from '../src/v20-role-summary.mjs';
import {readFileSync} from 'node:fs';
const data={volume_idr:'900719925474099312345',cash_idr:'0',counts:{all:42,pending:77}};
const analytics={pending_review:8,branches:[{branch:'Scoped only',count:42,volume:'900719925474099312345'}],roleData:{open_shifts:2,low_stock:3,pending_kyc:0,pending_documents:5,pending_merges:2,watchlist:4,screenings:3,open_cases:2,active_accounts:6,branches:1,locations:2,rates:36}};
test('V2 Manager and Owner preserve exact server amounts, review counts and scoped branches',()=>{
 for(const role of ['Manager','Owner']){const m=roleSummaryV20(role,data,analytics,[['review'],['reports']]);assert.deepEqual(m.metrics.map(x=>x.value),[data.volume_idr,42,8,'0']);assert.deepEqual(m.rows,[{label:'Scoped only',value:42,unit:'transaksi',detail:data.volume_idr,kind:'money'}]);assert.equal(m.primary.page,role==='Manager'?'review':'reports');}
 assert.equal(data.counts.pending,77);
});
test('V2 compliance and admin summaries use scoped role metrics and do not infer branch locations',()=>{
 const c=roleSummaryV20('Compliance',data,analytics,[['review']]);assert.deepEqual(c.metrics.map(x=>x.value),[8,0,3,2]);assert.deepEqual(c.rows.map(x=>x.value),[5,2,4]);assert.equal(c.primary.page,'review');
 const a=roleSummaryV20('Admin',data,analytics,[['settings']]);assert.deepEqual(a.metrics.map(x=>x.value),[6,1,2,36]);assert.deepEqual(a.rows.map(x=>x.value),[1,2,6]);assert.equal(a.primary.page,'settings');assert.ok(!JSON.stringify(a).includes('Scoped only'));
});
test('V2 dashboard omits unauthorized primary action and never invents missing data',()=>{
 for(const role of ['Manager','Owner','Compliance','Admin']){const m=roleSummaryV20(role,{},{});assert.equal(m.primary,null);assert.ok(m.metrics.every(x=>x.value==='—'));}
 assert.deepEqual(roleSummaryV20('Manager',{},{}).rows,[]);assert.equal(hasV20RoleSummary('Teller'),false);assert.equal(roleSummaryV20('Teller',data,analytics),null);assert.equal(roleSummaryV20('constructor',data,analytics),null);
});
test('V2 adapters are wired to both edition paths, guarded account switch and native forms',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const shell=read('app/components/valora.jsx'),dashboard=read('app/components/workspace-dashboard.jsx'),view=read('app/components/editions/v20-role-summary.jsx'),css=read('app/editions/v20-responsive.css');
 assert.match(shell,/<V20RoleWorkspace theme="classic"/);assert.match(shell,/allowedRoute\(\{page:p\},session\.capabilities\)/);assert.match(shell,/capabilities=\{session\.capabilities\} onSwitchAccount=\{logout\}/);assert.match(dashboard,/actions=\{actions\.filter\(\(\[p\]\)=>capabilities\?\.includes\(p\)\)\}/);
 assert.match(view,/onClick=\{onSwitchAccount\}/);assert.match(view,/<details className="v20-role-details">/);assert.match(view,/if\(!compact\|\|!model\)return children/);
 assert.match(shell,/v20-classic-form-surface/);assert.match(read('app/components/workspace-editors.jsx'),/className=\{"v20-form-dialog"/);assert.match(css,/aria-invalid=true/);assert.match(css,/v20-classic-form-surface dialog\.v2-dialog/);assert.match(read('app/layout.tsx'),/editions\/v20-responsive\.css/);
});
