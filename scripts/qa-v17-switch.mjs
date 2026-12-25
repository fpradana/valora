// Run only against the local rich fixture. No draft mutations, navigation through the real settings dialog.
import {chromium} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const port=Number(process.argv[2]||3274),url='http://127.0.0.1:'+port;
const user='teller-02',state=()=>JSON.parse(readFileSync('QA_RESULTS/synthetic/demo-state.json'));
const before=state().transactions.find(t=>t.workflow==='DRAFT'&&t.creator===user);
assert.ok(before);
const path='/workspace/exchange/draft/'+before.id+'/pembayaran';
const browser=await chromium.launch(),events=[],writes=[],errors=[];
try{
 const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
 const ready=()=>page.locator('main[aria-busy="false"]').waitFor();
 page.setDefaultTimeout(10000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 await page.getByLabel('Username',{exact:true}).fill(user);
 await page.getByLabel('Kata sandi',{exact:true}).fill('ValoraDemo!2026');
 await page.getByRole('button',{name:'Masuk',exact:true}).click();
 await ready();
 page.on('request',req=>{
  if(req.url().startsWith(url+'/api/')&&!['GET','HEAD','OPTIONS'].includes(req.method()))writes.push([req.method(),new URL(req.url()).pathname]);
 });
 let controls;
 for(const theme of ['purity','aura','classic']){
  await page.goto(url+'/workspace/help');
  await ready();
  const location=page.url();
  const open=page.getByRole('button',{name:'Pengaturan tampilan',exact:true});
  await open.click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state:'hidden'});
  assert.equal(page.url(),location);
  await open.click();
  await page.locator('label[data-option="'+theme+'"]').click();
  await page.waitForFunction(t=>document.documentElement.dataset.valoraTheme===t,theme);
  await ready();
  assert.equal(page.url(),location);
  await page.goto(url+path);
  await ready();
  await page.reload();
  await ready();
  assert.equal(new URL(page.url()).pathname,path);
  assert.equal(await page.locator('html').getAttribute('data-valora-theme'),theme);
  const fields=await page.locator('main input:not([type=hidden]),main select,main textarea').evaluateAll(els=>els.map(e=>[e.type,e.value,e.disabled]).sort());
  assert.ok(fields.length>0,'No payment fields found');
  if(controls)assert.deepEqual(fields,controls);
  controls=fields;
  assert.deepEqual(state().transactions.find(t=>t.id===before.id),before);
  events.push({theme,route:'pembayaran',controls:fields.length,draftUnchanged:true});
 }
 assert.deepEqual(errors,[]);
 assert.deepEqual(writes,[]);
}finally{
 await browser.close();
 writeFileSync('QA_RESULTS/v17-'+port+'/switch.json',JSON.stringify({events,writes,errors},null,2));
}
console.log('PASS',events.length,'switches with draft, no API writes');
