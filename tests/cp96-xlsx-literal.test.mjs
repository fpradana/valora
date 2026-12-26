import test from 'node:test';
import assert from 'node:assert/strict';
import {makeXlsx} from '../src/xlsx-export.mjs';
test('CP96 XLSX preserves literal escape-like identifiers and exact financial text',()=>{
 const xml=new TextDecoder().decode(makeXlsx([['ID','Amount'],['_x0041_','999999999999999999'],['_x005F_','=1+1'],['A&B <C>','0000123']]));
 assert.ok(xml.includes('_x005F_x0041_'));
 assert.ok(xml.includes('_x005F_x005F_'));
 assert.ok(xml.includes('999999999999999999'));
 assert.ok(xml.includes('0000123'));
 assert.ok(xml.includes('A&amp;B &lt;C&gt;'));
 assert.ok(xml.includes('=1+1'));
 assert.ok(xml.includes('t="inlineStr"'));
 assert.ok(!xml.includes('<f>'));
});

test('CP96 actual spreadsheet reader round-trip preserves identifiers and financial strings',async()=>{
 const {default:readXlsxFile}=await import('read-excel-file/node');
 const rows=[['ID','Amount'],['0000123','999999999999999999'],['A&B <C>','=1+1'],['_x0041_','_x005F_']];
 const result=await readXlsxFile(Buffer.from(makeXlsx(rows)));
 assert.deepEqual(result,[{sheet:'Internal',data:rows}]);
});
