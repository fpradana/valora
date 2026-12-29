import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildMap,validateMap,rehearsalReport,BANNER} from '../scripts/cp111-cp112-rehearsal.mjs';
const fixture=JSON.parse(readFileSync(new URL('../scripts/fixtures/acceptance97.json',import.meta.url),'utf8'));
test('CP111/CP112 rehearsal map covers 416 rows exactly once, no sign-off fields',()=>{
 const rows=buildMap(fixture);
 assert.equal(rows.length,416);
 assert.deepEqual(validateMap(rows),[]);
 assert.equal(rows.filter(r=>r.source==='CP111'&&r.class==='P').length,33);
 assert.equal(rows.filter(r=>r.source==='CP112'&&r.class==='P').length,13);
 assert.equal(rows.filter(r=>r.class==='HOST').length,10);
});
test('CP111/CP112 rehearsal report cannot be mistaken for sign-off',()=>{
 const report=rehearsalReport(buildMap(fixture),[],'abc');
 assert.equal(report.banner,BANNER);
 assert.equal(report.human_signoff,null);
 assert.equal(report.formal_status.cp111,'NOT_RUN 188/188');
 assert.equal(report.formal_status.cp112,'NOT_RUN 218/218');
 assert.ok(report.rows.every(r=>r.rehearsal!=='REHEARSAL_PASS'));
 assert.ok(!JSON.stringify(report).includes('APPROVED_'));
});
test('CP111/CP112 validator rejects sign-off contamination',()=>{
 const rows=buildMap(fixture);rows[0]={...rows[0],reviewer:'someone'};
 assert.ok(validateMap(rows).length>0);
});
