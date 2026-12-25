import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localTablePage,showTablePagination,tableSortActionLabel} from '../src/ui-refinement116.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('pagination remains visible when a smaller selected limit still has multiple pages below default size',()=>{
 const state={key:'all',defaultSize:80,page:3,limit:25};
 const next=localTablePage(state,'all',80,60);
 assert.equal(next.page,3);assert.equal(next.pages,3);assert.equal(showTablePagination(60,next.limit,80,false),true);
});
test('changed page size remains reversible even after filtering to one page',()=>{
 const state={key:'all',defaultSize:12,page:2,limit:25};const next=localTablePage(state,'filtered',12,5);
 assert.equal(next.page,1);assert.equal(next.limit,25);assert.equal(showTablePagination(5,next.limit,12,false),true);
 assert.equal(showTablePagination(5,12,12,false),false);assert.equal(showTablePagination(5,12,12,true),true);
});
test('sort description announces current direction and next action without changing accessible control names',()=>{
 assert.equal(tableSortActionLabel('Nama',null,1),'Urutkan Nama; menaik');
 assert.equal(tableSortActionLabel('Nama',{i:1,dir:1},1),'Urutkan Nama (saat ini menaik); menurun');
 assert.equal(tableSortActionLabel('Nama',{i:1,dir:-1},1),'Urutkan Nama (saat ini menurun); menaik');
 assert.equal(tableSortActionLabel('Nama',{i:0,dir:1},1),'Urutkan Nama; menaik');
 assert.match(read('app/components/ui.jsx'),/aria-label=\{'Urutkan '\+c\} aria-description=\{tableSortActionLabel\(c,sort,i\)\}/);
 assert.equal((read('app/components/editions/table.jsx').match(/aria-description=\{tableSortActionLabel\(label,sort,i\)\}/g)||[]).length,5);
});
test('active table retains pagination controls according to selected limit',()=>{
 assert.match(read('app/components/ui.jsx'),/const pagination=showTablePagination\(total,limit,pageSize,remote\)/);
});
test('unloaded active directories and audit routes never render factual empty table before data arrives',()=>{
 for(const file of ['app/components/customer-workspace.jsx','app/components/journal-worklist.jsx','app/classic-v20/customer-workspace.jsx'])assert.match(read(file),/\{directoryFeedback\}\{data!=null&&<Table/);
 assert.equal((read('app/components/valora.jsx').match(/\{directoryFeedback\}\{data!=null&&<Table empty=\{auxiliaryEmpty/g)||[]).length,2);
});
test('directory feedback only represents loading and error, retry is actionable, CSS is narrowly scoped',()=>{
 const s=read('app/components/directory-feedback.jsx');assert.match(s,/!\['loading','error'\]\.includes\(state.status\)/);assert.match(s,/data-read-state=\{state.status\}/);assert.match(s,/disabled=\{busy\|\|typeof onRetry!=='function'\}/);assert.match(s,/jangan ulangi penyimpanan/);
 const css=read('app/editions/v20-overlay-polish.css');assert.match(css,/\.v20-directory-feedback :is\(\.pu-directory-loading,\.au-directory-loading\) \{flex:1 1 100%\}/);assert.match(css,/\.v20-directory-feedback \.btn \{min-height:44px;width:100%\}/);
});
