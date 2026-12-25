import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localTableSort,tableColumnSignature} from '../src/ui-refinement116.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const columns=['Kode','Nominal','Aksi'];
const sort={i:1,dir:-1,schema:tableColumnSignature(columns)};
test('local sort survives new rows with the same schema but not reordered or replaced columns',()=>{
 assert.deepEqual(localTableSort(sort,[...columns],i=>i!==2),{i:1,dir:-1});
 for(const schema of [['Nominal','Kode','Aksi'],['Kode','Status','Aksi'],['Kode']])assert.equal(localTableSort(sort,schema,()=>true),null);
});
test('local sort rejects invalid positions, directions and newly non-sortable controls',()=>{
 for(const state of [null,{...sort,i:-1},{...sort,i:3},{...sort,i:1.5},{...sort,dir:0},{...sort,schema:undefined}])assert.equal(localTableSort(state,columns,()=>true),null);
 assert.equal(localTableSort(sort,columns,()=>false),null);
});
test('active table uses schema scoped local sorting while remote sorting remains controlled',()=>{
 const s=read('app/components/ui.jsx');assert.match(s,/remote\?remote.sort:localTableSort\(localSort,columns,sortable\)/);assert.match(s,/Sort\(\{i,dir,schema\}\)/);assert.match(s,/previous.schema!==schema\?null:previous/);assert.match(s,/if\(!sortable\(i\)\)return/);
});
test('shared dialog blocks same-tick preview reentry, validates the preview and releases its lock',()=>{
 const s=read('app/components/workspace-editors.jsx');assert.match(s,/previewLock=useRef\(false\)/);assert.match(s,/if\(previewLock.current\|\|busy\|\|saving\|\|checking\|\|staleRecord/);assert.match(s,/previewLock.current=true;clearError/);assert.match(s,/!validDedicatedMergePreview\(result,values\)/);assert.match(s,/finally\{previewLock.current=false;Checking\(false\)\}/);assert.match(s,/if\(!previewLock.current&&!busy&&!saving&&!checking/);assert.match(s,/if\(saving\|\|checking\|\|previewLock.current\)return/);
});
test('stale shared editor fields are locked and focus falls back to the reachable validation summary',()=>{
 const s=read('app/components/workspace-editors.jsx');assert.match(s,/if\(previewLock.current\|\|staleRecord\|\|saving\)return/);assert.equal((s.match(/disabled=\{saving\|\|checking\|\|staleRecord\|\|f.locked===true\}/g)||[]).length,3);assert.match(s,/focusFirstError\(root.current,errors,focusValidationField\)/);
});
test('overlay rules are scoped to shared active dialog and respect reduced motion preference',()=>{
 const s=read('app/editions/v20-overlay-polish.css');assert.match(read('app/layout.tsx'),/v20-overlay-polish.css/);assert.match(read('app/components/ui.jsx'),/v2-dialog v20-adaptive-dialog/);assert.match(s,/max-width:600px/);assert.match(s,/v20-adaptive-dialog\.v9-drawer/);assert.match(s,/grid-template-columns:minmax\(0,1fr\)!important/);assert.match(s,/prefers-reduced-motion:reduce/);assert.match(s,/animation:none!important/);
});
