import test from 'node:test';
import assert from 'node:assert/strict';
import {allocationPresentation,supportsCustomerCards} from '../src/v20-workspace-presentation.mjs';
import {readFileSync} from 'node:fs';
test('allocation presentation preserves large exact amounts and over/under allocation for both directions',()=>{
 const total='900719925474099312345';
 assert.deepEqual(allocationPresentation('BNS',total,900719925474099312344n),[{label:'Tagihan',value:BigInt(total)},{label:'Total alokasi',value:900719925474099312344n},{label:'Sisa alokasi',value:1n}]);
 assert.deepEqual(allocationPresentation('BNB',total,900719925474099312346n).at(-1),{label:'Kelebihan alokasi',value:1n});
 assert.deepEqual(allocationPresentation('BNB','0',0n).at(-1),{label:'Sisa alokasi',value:0n});
});
test('compact CIF cards fail closed to ordinary tables for additional archive or monitoring columns or malformed rows',()=>{
 const cols=['CIF','Nama','Jenis','Cabang','Identitas','KYC','Status CIF','Aksi'];const row=['CIF1','Demo','Perorangan','JKT','***','PENDING','ACTIVE','open'];
 assert.equal(supportsCustomerCards(cols,[row]),true);
 assert.equal(supportsCustomerCards([...cols,'Monitoring sintetis'],[row]),false);
 assert.equal(supportsCustomerCards(cols,[row.slice(1)]),false);
 assert.equal(supportsCustomerCards(cols.toReversed(),[row]),false);
});
test('card view uses existing paged rows and sort/action callbacks and does not add mutation endpoints',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const view=read('app/components/editions/table.jsx'),ui=read('app/components/ui.jsx');
 assert.match(view,/visibleRows\.map/);assert.match(view,/toggleSort\(i\)/);assert.match(view,/row\.at\(-1\)/);assert.match(view,/\{pagination\}/);assert.doesNotMatch(view,/\b(?:api|fetch)\(/);
 assert.match(ui,/\[rows\.length,columns\.length,edition,showCards\]/);assert.match(ui,/supportsCustomerCards\(columns,rows\)/);
});

test('Manager priority never invents counts or grants a navigation capability',async()=>{
 const {managerPriorityV20}=await import('../src/v20-workspace-presentation.mjs');
 const a={pending_review:0,roleData:{open_shifts:3,low_stock:2}};
 assert.deepEqual(managerPriorityV20({},a,[['cash'],['review']]),[{label:'Review transaksi',value:0,page:'review'},{label:'Shift terbuka',value:3,page:'cash'},{label:'Stok rendah',value:2,page:null}]);
 assert.ok(managerPriorityV20({},{}).every(x=>x.value==='—'&&x.page===null));
});
test('Aura journal card schema keeps time and both statuses; archive and review fall back to table',async()=>{
 const {supportsJournalCards}=await import('../src/v20-workspace-presentation.mjs');
 const cols=['Resi / draft','Nasabah','Jenis','Total IDR','Workflow','Pembayaran','Waktu WIB','Ringkas'];
 const row=['ref','demo','BNB','Rp12','DRAFT','UNPAID','—','open'];
 assert.equal(supportsJournalCards(cols,[row]),true);
 assert.equal(supportsJournalCards(cols,[row.slice(0,-1)]),false);
 assert.equal(supportsJournalCards([...cols,'Waktu arsip'],[row]),false);
 assert.equal(supportsJournalCards(cols.toReversed(),[row]),false);
});
test('desktop manager, journal register and drawer adapters use scoped data and existing callbacks',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const manager=read('app/components/editions/v20-manager-desktop.jsx'),summary=read('app/components/editions/v20-role-summary.jsx'),journal=read('app/components/journal-worklist.jsx'),table=read('app/components/editions/table.jsx'),shell=read('app/components/valora.jsx');
 assert.match(summary,/desktop&&role==='Manager'&&model/);assert.match(manager,/analytics\.days\|\|\[\]/);assert.match(manager,/model\.rows\.map/);assert.match(manager,/go\(item\.page\)/);assert.doesNotMatch(manager,/\b(?:fetch|api)\(/);
 assert.match(journal,/journalCards=\{remote&&!archive\}/);assert.match(journal,/list\[i\]\.created_at\?formatWib/);assert.match(table,/cards&&journalAvailable/);assert.match(table,/columns.indexOf\("Workflow"\).*columns.indexOf\("Pembayaran"\)/);assert.match(table,/columns.indexOf\("Ringkas"\)/);
 assert.equal((shell.match(/className="v20-journal-drawer"/g)||[]).length,2);assert.equal((shell.match(/await openDetail\(preview\.id\);Preview\(null\)/g)||[]).length,2);assert.match(read('app/layout.tsx'),/v20-journal-dashboard\.css/);
});
