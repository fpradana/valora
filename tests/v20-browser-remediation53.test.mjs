import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveInvoicePresentation,invoiceTextError} from '../src/invoice-presentation107.mjs';
import {auditRouteState,auditReadPath} from '../src/aux-route9952.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('CP53 active Classic V2 invoice workspace explicitly imports both presentation functions',()=>{
 const source=read('app/classic-v20/operations.jsx');
 assert.match(source,/import \{invoiceTextError,resolveInvoicePresentation\} from '\.\.\/\.\.\/src\/invoice-presentation107\.mjs';/);
 assert.match(source,/resolveInvoicePresentation\(tpl,cfg\)\.title/);
 assert.equal(typeof invoiceTextError,'function');
 assert.equal(resolveInvoicePresentation({header_mode:'PROFILE'},{company_name:'DEMO CP53'}).title,'DEMO CP53');
});
test('CP53 journal filter keeps visible inset caret instead of resetting background image',()=>{
 const source=read('app/editions/v20-journal-dashboard.css');
 assert.match(source,/\.v7-journal-filter :is\(input,select\) \{[^}]*background-color:var\(--v20-field-bg\)/);
 assert.match(source,/\.v7-journal-filter select \{[^}]*appearance:none;[^}]*padding-inline-end:44px;[^}]*background-image:url\([^}]*background-position:right 14px center/);
});
test('CP53 browser coverage exercises current desktop headings, expandable analytics and metric geometry',()=>{
 const standard=read('scripts/qa-browser.mjs'),rich=read('scripts/qa-rich-browser.mjs');
 for(const title of ['Dashboard Manager','Dashboard Owner','Dashboard Compliance','Dashboard Admin']){assert.ok(standard.includes(title));assert.ok(rich.includes(title));}
 assert.match(standard,/detail\.locator\('\.v7-role-'\+role\.toLowerCase\(\)\)\.waitFor/);
 assert.match(standard,/band\.locator\('article'\)\.evaluateAll\(inspectMetricBand\)/);
 assert.match(standard,/Route refresh must prevent background actions/);
 assert.match(standard,/Exactly one mutation request/);
 assert.match(rich,/details\.locator\(':scope > summary'\)\.click/);
});
test('CP53 private audit URL resets page but portable audit URL preserves pagination; governance selectors explicit',()=>{
 const privateState=auditRouteState('?page=2&limit=5&sort=at_asc&q=PRIVATE-ACTOR');
 assert.deepEqual(privateState,{q:'',page:1,limit:5,sort:'at_asc'});
 const portable=auditRouteState('?page=2&limit=5&sort=at_asc');
 assert.deepEqual(portable,{q:'',page:2,limit:5,sort:'at_asc'});
 assert.equal(new URLSearchParams(auditReadPath(portable).split('?')[1]).get('page'),'2');
 const ui=read('app/permission-governance/governance.jsx'),qa=read('scripts/qa-rbac-browser50.mjs');
 for(const label of ['Tema','Akun Admin','Cabang / loket tujuan'])assert.ok(ui.includes('aria-label="'+label+'"'));
 assert.match(qa,/phase='theme-selector'/);assert.match(qa,/phase='permission-count'/);assert.match(qa,/status:'FAIL',phase,error_type:e\.name/);
});
