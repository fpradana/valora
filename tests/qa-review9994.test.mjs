import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchesWorkspaceUrl,waitForJournalCommit} from '../scripts/qa-ui9984.mjs';
import {REQUIRED_UI_CASES} from '../scripts/release-gate99.mjs';
const name='DEV9916 review detail and invoice deep links restore filters without URL search disclosure';
test('DEV9994 review navigation waits for exact portable URL and ready content, not an optimistic heading',async()=>{
 const path='/workspace/review/tx/detail',params={direction:'BNB'},expected='http://localhost'+path+'?direction=BNB';let actual='http://localhost/workspace/review?direction=BNB',checks=[];
 const page={waitForURL:async predicate=>{assert.equal(predicate(new URL(actual)),false);assert.equal(predicate(new URL(expected+'&q=private')),false);assert.equal(predicate(new URL(expected+'&direction=BNB')),false);actual=expected;assert.ok(predicate(new URL(actual)));checks.push('url')},locator:s=>({waitFor:async()=>checks.push(s),getByRole:(r,o)=>({waitFor:async()=>{assert.equal(o.name,'BNB-DEMO');checks.push('heading')}})}),url:()=>actual};
 await waitForJournalCommit(page,path,params,'BNB-DEMO');assert.deepEqual(checks,['url','.app-shell[aria-busy="false"]:not([inert])','main[aria-busy="false"]','heading']);assert.ok(matchesWorkspaceUrl(actual,path,params));
});
test('DEV9994 review regression retains full read-only roundtrip and is mandatory in release gate',()=>{
 const s=readFileSync(new URL('../scripts/qa-browser.mjs',import.meta.url),'utf8');const start=s.indexOf("await check('"+name+"'");assert.ok(start>=0);const block=s.slice(start,s.indexOf('},()=>p)}finally',start));assert.equal((block.match(/waitForJournalCommit\(/g)||[]).length,7);assert.equal((block.match(/await p\.reload\(\)/g)||[]).length,2);for(const text of ["params={direction:t.direction}","assert.equal(new URL(p.url()).searchParams.get('q'),null)","assert.equal(writes,0)","assert.deepEqual(await get('transactions/'+t.id),before)","getByLabel('Cari antrean review',{exact:true}).inputValue(),''"])assert.ok(block.includes(text),text);assert.ok(REQUIRED_UI_CASES.includes(name));
});
