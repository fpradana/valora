import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appliedReportParameters,exportExtraParameterText} from '../src/analytics-polish9978.mjs';
import {makeReportPdf} from '../src/report-pdf.mjs';
const x={columns:['Periode'],rows:[['2026-12-01']]};
const pdf=filter=>makeReportPdf(x,{code:'SUMMARY',id:'demo',definition_version:4,filter});
test('CP95A recorded USD equivalent is listed in applied parameters and PDF header',()=>{
 assert.deepEqual(appliedReportParameters({usd_equivalent:'RECORDED'}),[{key:'usd_equivalent',label:'Ekuivalen USD internal',value:'Referensi tercatat saat transaksi'}]);
 assert.match(pdf({usd_equivalent:'RECORDED'}),/Ekuivalen USD internal: Referensi tercatat saat transaksi/);
});
test('CP95A unselected USD equivalent is not claimed',()=>{
 for(const filter of [{},{usd_equivalent:''}]){assert.deepEqual(appliedReportParameters(filter),[]);assert.doesNotMatch(pdf(filter),/Ekuivalen USD/);}
});
test('CP95A export headers list view, consolidation layout and USD equivalent',()=>{
 const filter={view:'ANALYTIC',layout:'LINES',usd_equivalent:'RECORDED',branch:'JKT'};
 const text='Tampilan: Analitik | Rincian konsolidasi: Per pecahan | Ekuivalen USD internal: Referensi tercatat saat transaksi';
 assert.equal(exportExtraParameterText(filter),text);
 assert.equal(exportExtraParameterText({branch:'JKT'}),'');
 assert.ok(pdf({view:'ANALYTIC',layout:'LINES'}).includes('Tampilan: Analitik | Rincian konsolidasi: Per pecahan'));
});
test('CP95A Purity and Aura printable HTML escapes and prints the shared parameter text',()=>{
 const source=readFileSync(new URL('../app/components/operations.jsx',import.meta.url),'utf8');
 assert.ok(source.includes("esc(exportExtraParameterText(preview.filter))"));
});

test('CP95 PDF extra header wraps within page and reserves table clearance',()=>{
 const filter={view:'ANALYTIC',layout:'LINES',usd_equivalent:'RECORDED'};
 const output=pdf(filter);
 assert.ok(output.includes(exportExtraParameterText(filter)));
 const longFilter={view:'ANALYTIC',layout:'LINES',usd_equivalent:'X'.repeat(220)};
 const long=pdf(longFilter);
 const lines=[...long.matchAll(/BT \/F1 10 Tf 1 0 0 1 35\.00 ([\d.]+) Tm \(([^\n]*)\) Tj ET/g)].filter(m=>m[2].startsWith('Tampilan:')||/^X+$/.test(m[2]));
 assert.ok(lines.length>=2);
 for(const line of lines)assert.ok(line[2].length*6<=1120);
 const table=Number(long.match(/35 ([\d.]+) 1120 [\d.]+ re f/)[1]);
 assert.ok(table<Number(lines.at(-1)[1])-14);
});
