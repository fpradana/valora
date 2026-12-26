import test from 'node:test';import assert from 'node:assert/strict';
import {appliedReportParameters} from '../src/analytics-polish9978.mjs';
import {makeReportPdf} from '../src/report-pdf.mjs';
const x={columns:['Periode'],rows:[['2026-12-01']]};
const pdf=filter=>makeReportPdf(x,{code:'SUMMARY',id:'demo',definition_version:4,filter});
test('CP95A recorded USD equivalent is listed in applied parameters and PDF header',()=>{
 assert.deepEqual(appliedReportParameters({usd_equivalent:'RECORDED'}),[{key:'usd_equivalent',label:'Ekuivalen USD internal',value:'Referensi tercatat saat transaksi'}]);
 assert.match(pdf({usd_equivalent:'RECORDED'}),/Ekuivalen USD: referensi tercatat/);
});
test('CP95A unselected USD equivalent is not claimed',()=>{
 for(const filter of [{},{usd_equivalent:''}]){assert.deepEqual(appliedReportParameters(filter),[]);assert.doesNotMatch(pdf(filter),/Ekuivalen USD/);}
});
