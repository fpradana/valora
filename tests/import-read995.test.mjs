import test from 'node:test';import assert from 'node:assert/strict';
import {readImportRows,selectedImportBatch,importReadMessages} from '../src/import-read995.mjs';
import {normalizeCustomers} from '../src/customer-import-format.mjs';
import {normalizeSheet,importHeaders} from '../src/import-format.mjs';
import {makeXlsx} from '../src/xlsx-export.mjs';
const file=(name,content)=>new File([content],name);
test('DEV995 CSV BOM and CRLF remain accepted',async()=>assert.deepEqual(await readImportRows(file('cif.CSV','\ufeffexternal_ref,label,type,branch\r\nDEMO-123,Demo A,Perorangan,JKT'),normalizeCustomers),[['DEMO-123','Demo A','Perorangan','JKT']]));
test('DEV995 invalid UTF-8 has actionable localized error',async()=>assert.rejects(readImportRows(file('bad.csv',new Uint8Array([255,255])),normalizeSheet),{message:importReadMessages.encoding}));
test('DEV995 file I/O error does not expose internal exception',async()=>assert.rejects(readImportRows({name:'bad.csv',arrayBuffer:async()=>{throw Error('SECRET IO')}},normalizeSheet),{message:importReadMessages.read}));
test('DEV995 corrupt XLSX never invokes parser',async()=>{let called=false;await assert.rejects(readImportRows(file('bad.xlsx','not zip'),normalizeSheet,{xlsxReader:async()=>{called=true;return []}}),{message:importReadMessages.xlsx});assert.equal(called,false)});
test('DEV995 valid ZIP parser failure is localized',async()=>assert.rejects(readImportRows(file('valid.xlsx',makeXlsx([importHeaders])),normalizeSheet,{xlsxReader:async()=>{throw Error('internal XML exception')}}),{message:importReadMessages.xlsx}));
test('DEV995 CSV header and quote errors retain actionable validation',async()=>{await assert.rejects(readImportRows(file('bad.csv','wrong,header'),normalizeSheet),/Header harus sesuai/);await assert.rejects(readImportRows(file('bad.csv','"unclosed'),normalizeSheet),/CSV quote belum ditutup/)});
test('DEV995 unsupported format rejected',async()=>assert.rejects(readImportRows(file('bad.exe','demo'),normalizeSheet),{message:importReadMessages.format}));
test('DEV995 explicit preview selection never falls back to history',()=>{const a=[{id:'one'},{id:'two'}];assert.equal(selectedImportBatch(a,null),null);assert.equal(selectedImportBatch(a,'missing'),null);assert.equal(selectedImportBatch(a,'two'),a[1]);assert.equal(selectedImportBatch([], 'one'),null)});

import {dialogErrors} from '../src/form-validation993.mjs';
test('DEV995 shared dialog rejects invalid calendar dates and accepts leap day',()=>{const fields=[{name:'date',label:'Tanggal',type:'date'}];for(const date of ['2026-02-29','2026-04-31','0000-01-01','31/12/2026'])assert.ok(dialogErrors(fields,{date}).date);assert.deepEqual(dialogErrors(fields,{date:'2024-02-29'}),{});assert.ok(dialogErrors(fields,{date:''}).date)});
test('DEV995 optional select and date accept absence but reject nonempty invalid value',()=>{const fields=[{name:'type',label:'Jenis',optional:true,options:[['A','A']]},{name:'date',label:'Tanggal',optional:true,type:'date'}];assert.deepEqual(dialogErrors(fields,{}),{});assert.deepEqual(dialogErrors(fields,{type:'',date:''}),{});assert.deepEqual(Object.keys(dialogErrors(fields,{type:'B',date:'2026-13-01'})),['type','date'])});
