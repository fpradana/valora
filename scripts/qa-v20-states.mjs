import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {chromium} from '@playwright/test';
import {themeKey} from '../src/theme-preference.mjs';
const url='http://127.0.0.1:'+Number(process.argv[2]||3281);
const out='QA_RESULTS/v20-states';mkdirSync(out,{recursive:true});
const fixture=()=>JSON.parse(readFileSync('QA_RESULTS/v20-synthetic/demo-state.json'));
const before=fixture(),events=[],errors=[];
const browser=await chromium.launch();
async function withAccount(user,fn){
 const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
 try{
 const p=await ctx.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy="false"]').waitFor();
 await p.goto(url);await p.getByLabel('Username',{exact:true}).fill(user);
 await p.getByLabel('Kata sandi',{exact:true}).fill('ValoraDemo!2026');
 await p.getByRole('button',{name:'Masuk',exact:true}).click();await ready();
 for(const theme of ['classic','purity','aura']){
 await p.evaluate(([key,t])=>localStorage.setItem(key,t),[themeKey({id:user,tenant:'demo'}),theme]);
 await fn(p,ready,theme);events.push({user,theme});
 }
 }finally{await ctx.close()}
}
try{
 await withAccount('admin-01',async(p,ready,t)=>{
 await p.goto(url+'/workspace/settings/config');await ready();
 const area=p.locator('section[aria-label="Identifier warisan cabang"]');
 const select=area.locator('select');
 const branches=before.org_branches.filter(x=>x.tenant==='demo');
 for(const branch of branches){
 await select.selectOption(branch.branch);
 assert.ok((await area.innerText()).includes(branch.name+' · diwarisi dari pusat'));
 assert.ok((await area.innerText()).includes(before.tenant_settings.find(x=>x.tenant==='demo').id_pjk));
 assert.equal(await area.locator('input,button').count(),0);
 }
 await area.screenshot({path:out+'/'+t+'-warisan.png'});
 });
 await withAccount('compliance-01',async(p,ready,t)=>{
 await p.goto(url+'/workspace/reports/GOAML');await ready();
 const details=p.locator('details').filter({has:p.getByText('Panduan status goAML',{exact:true})});
 await details.locator('summary').click();
 assert.ok((await details.innerText()).includes('Unduhan internal tidak menghasilkan bukti pengiriman'));
 assert.equal(await details.locator('button,form,a').count(),0);
 await details.screenshot({path:out+'/'+t+'-goaml.png'});
 });
 await withAccount('teller-01',async(p,ready,t)=>{
 const batch=before.import_batches.find(x=>x.actor==='teller-01');
 await p.goto(url+'/workspace/imports/batch/'+batch.id);await ready();
 if(fixture().import_batches.find(x=>x.id===batch.id).status==='PREVIEW'){
 await p.getByRole('button',{name:'Konfirmasi / retry grup',exact:true}).click();
 }
 const group=before.import_groups.find(g=>g.batch_id===batch.id&&g.status==='BLOCKED');
 const button=p.getByRole('button',{name:'Ulangi grup '+group.external_code,exact:true});await button.waitFor();
 const current=fixture();
 await button.click();await p.getByText('Grup '+group.external_code+' masih tertahan.',{exact:false}).waitFor();
 const after=fixture();assert.deepEqual(after.transactions,current.transactions);
 for(const k of ['stock','cash','ledger_entries'])assert.deepEqual(after[k],current[k]);
 const parent=after.import_batches.find(b=>b.id===batch.id);assert.equal(parent.version,current.import_batches.find(b=>b.id===batch.id).version+1);
 await button.screenshot({path:out+'/'+t+'-retry.png'});
 let draft=after.transactions.find(x=>x.creator==='teller-01'&&x.import_group_id&&x.direction==='BNB'&&x.workflow==='DRAFT');
 assert.ok(draft,'Expected the successful import group to create a BNB draft');
 for(const step of ['nasabah','rincian-valas','pembayaran','informasi-dokumen','konfirmasi']){
  const path='/workspace/exchange/draft/'+draft.id+'/'+step;
  await p.goto(url+path);await ready();
  if(step==='konfirmasi'&&draft.documents==='REQUIRED'){
   assert.ok(new URL(p.url()).pathname.endsWith('/informasi-dokumen'));
   await p.getByRole('checkbox',{name:/Checklist dokumen sintetis lengkap/i}).check();
   await p.getByRole('button',{name:'Lanjut',exact:true}).click();
   await p.waitForURL(url+path);await ready();
   draft=fixture().transactions.find(x=>x.id===draft.id);
   assert.equal(draft.documents,'COMPLETE_DEMO');
   assert.equal(draft.workflow,'DRAFT');
  }
  assert.equal(new URL(p.url()).pathname,path);
  assert.match(await p.locator('main h1').first().innerText(),/BNB/);
  for(const width of [820,1024,1280,1366,1440,1920]){
   await p.setViewportSize({width,height:width===1024?768:1000});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'BNB overflow at '+width);
   if(width===1024)await p.screenshot({path:out+'/'+t+'-BNB-'+step+'.jpg',quality:80,fullPage:true});
  }
 }
 await p.setViewportSize({width:1024,height:768});
 assert.deepEqual(fixture().transactions.find(x=>x.id===draft.id),draft);
 });
 assert.deepEqual(errors,[]);
}finally{await browser.close();writeFileSync(out+'/results.json',JSON.stringify({events,errors},null,2))}
console.log('PASS',events.length,'role/theme scenarios');
