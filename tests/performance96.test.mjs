import test from 'node:test';import assert from 'node:assert/strict';
import {canonicalBatches96,persistCanonicalDelta96,MAX_BATCH_ROWS,MAX_BATCH_BYTES} from '../src/canonical-batch96.mjs';
import {nativeRead20} from '../src/sql-read20.mjs';
const row=i=>({collection:'transactions',key:`demo-${i}`,tenant:i%2?'demo':'other',payload:{id:`demo-${i}`,amount:'9007199254740993123',label:"Unicode 印尼 ' quoted",nested:{a:[1,null,true]}}});
test('DEV96 canonical delta batches preserve exact JSON semantics, keys, UTF8 byte bounds and operation ordering',async()=>{
 const rows=Array.from({length:10000},(_,i)=>row(i));const batches=[...canonicalBatches96(rows)];assert.equal(batches.length,Math.ceil(rows.length/MAX_BATCH_ROWS));assert.deepEqual(batches.flatMap(b=>JSON.parse(b.json)),rows);assert.ok(batches.every(b=>b.count<=MAX_BATCH_ROWS&&Buffer.byteLength(b.json)<=MAX_BATCH_BYTES));
 const huge={...row(10001),payload:{text:'€'.repeat(MAX_BATCH_BYTES)}};const mixed=[row(1),huge,row(2)];assert.deepEqual([...canonicalBatches96(mixed)].map(b=>b.count),[1,1,1]);assert.throws(()=>[...canonicalBatches96([row(1),row(1)])],/Duplicate/);
 const calls=[];await persistCanonicalDelta96({remove:rows.slice(0,300),upsert:rows.slice(300,900)},async(kind,json)=>calls.push({kind,rows:JSON.parse(json)}));assert.deepEqual(calls.map(c=>c.kind),['remove','remove','upsert','upsert','upsert']);assert.deepEqual(calls.slice(0,2).flatMap(c=>c.rows),rows.slice(0,300).map(({collection,key})=>({collection,key})));assert.deepEqual(calls.slice(2).flatMap(c=>c.rows),rows.slice(300,900));
 let attempts=0;const fail=Error('database failure');await assert.rejects(persistCanonicalDelta96({remove:[],upsert:rows},async()=>{if(++attempts===2)throw fail}),e=>e===fail);assert.equal(attempts,2);
});
test('DEV96 failed native SQL rollback discards connection and preserves original request error',async()=>{
 const error=Error('query failure'),rollback=Error('connection lost');const seen=[];let release=[];const c={query:async text=>{seen.push(text);if(text.startsWith('SET LOCAL'))throw error;if(text==='ROLLBACK')throw rollback;return {rows:[]}},release:e=>release.push(e)};
 await assert.rejects(nativeRead20({connect:async()=>c},'','transactions',{page:'1'}),e=>e===error);assert.equal(seen.at(-1),'ROLLBACK');assert.deepEqual(release,[rollback]);
});
