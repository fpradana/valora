import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dialogErrors} from '../src/form-validation993.mjs';
import {settlementFormPresentation} from '../src/v20-settlement-interaction.mjs';
import {createFormSession} from '../src/form-session.mjs';
import {acknowledgedDetailMutation,refreshDetailAfterWrite} from '../src/detail-recovery9949.mjs';
const field=(name,value,extra={})=>({name,label:name,value,...extra});
const title='Catat pembayaran aktual';
const fields=(max='999999999999999999',cash=false,context=false)=>[field('amount_idr',max,context?{settlementContext:{remaining:max}}:{}),...(cash?[field('cash_received_idr',max),field('change_idr','0')]:[]),field('evidence','QA sintetis')];
const vals=(f,override={})=>({...Object.fromEntries(f.map(x=>[x.name,x.value])),...override});
test('CP14 settlement amount is an exact positive integer bounded by initial allocation in both edition shapes',()=>{
 for(const context of [false,true]){const base=fields('999999999999999998',false,context),f=settlementFormPresentation(title,base).fields;for(const amount_idr of ['0','-1','1.5','01','1e3','999999999999999999','1000000000000000000'])assert.ok(dialogErrors(f,vals(f,{amount_idr})).amount_idr,amount_idr);for(const amount_idr of ['1','999999999999999998'])assert.deepEqual(dialogErrors(f,vals(f,{amount_idr})),{});assert.equal(base[0].validate,undefined);assert.equal(f[0].inputMode,'numeric');}
});
test('CP14 cash received minus change must exactly equal actual amount without floating point rounding',()=>{
 const f=settlementFormPresentation(title,fields('999999999999999999',true,true)).fields;
 assert.deepEqual(dialogErrors(f,vals(f,{amount_idr:'999999999999999998',cash_received_idr:'999999999999999999',change_idr:'1'})),{});
 assert.ok(dialogErrors(f,vals(f,{amount_idr:'999999999999999997',change_idr:'1'})).change_idr);
 assert.ok(dialogErrors(f,vals(f,{amount_idr:'1',cash_received_idr:'1',change_idr:'2'})).change_idr);
 assert.ok(dialogErrors(f,vals(f,{cash_received_idr:'-1'})).cash_received_idr);
 assert.ok(dialogErrors(f,vals(f,{change_idr:'0.1'})).change_idr);
});
test('CP14 malformed allocation context fails closed and evidence respects existing 200-character limit',()=>{
 for(const remaining of ['-1','bad','1000000000000000000','0']){const f=settlementFormPresentation(title,fields(remaining)).fields;assert.ok(dialogErrors(f,vals(f,{amount_idr:'1'})).amount_idr);}
 const f=settlementFormPresentation(title,fields('100')).fields;assert.ok(dialogErrors(f,vals(f,{evidence:'x'.repeat(201)})).evidence);assert.deepEqual(dialogErrors(f,vals(f,{evidence:'x'.repeat(200)})),{});assert.ok(dialogErrors(f,vals(f,{evidence:'  '})).evidence);
});
test('CP14 preflight leaves unrelated dialogs untouched and preserves existing validators',()=>{
 const other=fields('100');assert.equal(settlementFormPresentation('Other',other,'note').fields,other);other[0].validate=()=> 'Custom';const f=settlementFormPresentation(title,other,'note');assert.equal(dialogErrors(f.fields,vals(f.fields)).amount_idr,'Custom');assert.ok(f.sub.startsWith('note'));
});
test('CP14 stale modal token cannot submit again and cannot invalidate a replacement dialog',()=>{
 const f=createFormSession(),a=f.open({title});assert.ok(f.begin(a.id));assert.equal(f.begin(a.id),false);assert.equal(f.finish(a.id,false),false);assert.ok(f.invalidate(a.id));assert.equal(f.isInvalidated(a.id),true);assert.equal(f.begin(a.id),false);assert.ok(f.close(a.id));const b=f.open({title});assert.equal(f.invalidate(a.id),false);assert.equal(f.isInvalidated(b.id),false);assert.ok(f.begin(b.id));assert.ok(f.finish(b.id,true));
});
test('CP14 acknowledged detail refresh propagates session changes and retries no writes',async()=>{
 for(const e of [Object.assign(Error('scope changed'),{code:'SESSION_SCOPE_CHANGED',status:409}),Object.assign(Error('expired'),{status:401}),new DOMException('aborted','AbortError')]){let writes=0,reads=0;const read=async()=>{reads++;throw e};await assert.rejects(acknowledgedDetailMutation(async()=>{writes++},read,'tx',2),v=>v===e);await assert.rejects(refreshDetailAfterWrite(read,'tx',2),v=>v===e);assert.equal(writes,1);assert.equal(reads,2);}
});
test('CP14 shared shell applies settlement preflight and preserves stale guard across edition render paths',()=>{
 const source=readFileSync(new URL('../app/components/valora.jsx',import.meta.url),'utf8');assert.match(source,/settlementFormPresentation\(title,lifecycle.fields,lifecycle.sub\)/);assert.match(source,/formSession.current.invalidate\(opened.id\)/);assert.match(source,/formSession.current.isInvalidated\(opened.id\)/);assert.equal((source.match(/if\(!formSession.current.isInvalidated\(modal.id\)\)ModalError/g)||[]).length,2);
});
