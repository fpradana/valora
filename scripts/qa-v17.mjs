import {chromium} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {themeKey} from '../src/theme-preference.mjs';
const port=Number(process.argv[2]||3271),url='http://127.0.0.1:'+port;
const tablet=process.env.VALORA_QA_VIEWPORT==='1024';
const out='QA_RESULTS/'+(tablet?'v20-tablet-':'v17-')+port;
mkdirSync(out,{recursive:true});
const rows=JSON.parse(readFileSync('docs/figma-routes.json'));
const d=JSON.parse(readFileSync(tablet?'QA_RESULTS/v20-synthetic/demo-state.json':'QA_RESULTS/synthetic/demo-state.json'));
const roles=['teller-01','manager-01','owner-01','compliance-01','admin-01','teller-02'];
function actor(path){
 const key=path.split('/')[2];
 if(path.includes('/draft/'))return 5;
 if(['accounting','monitoring','review','kyc-review','audit','stock','cash','reports','rates'].includes(key))return 1;
 if(key==='settings')return 4;
 if(key==='compliance')return 3;
 return 0;
}
function resolve(path){
 const tx=d.transactions.find(t=>path.includes('/draft/')?t.workflow==='DRAFT'&&t.creator==='teller-02':path.includes('/review/')&&!path.endsWith('invoice')?t.review==='PENDING':t.invoice_no&&t.creator==='teller-01');
 const id=path.includes('/customers/')?'demo-c1':path.includes('/snapshot/')?d.report_snapshots[0].id:path.includes('/batch/')?d.import_batches[0].id:path.includes('/screenings/')?d.screening_cases[0].id:path.includes('/cases/')?d.aml_cases[0].id:path.includes('/request/')?d.kyc_requests[0].id:tx?.id;
 return path.replace('[id]',id).replace('[reportCode]','SUMMARY');
}
const browser=await chromium.launch(),results=[],errors=[],sessionProbes=[];
const save=()=>writeFileSync(out+'/results.json',JSON.stringify({results,errors,sessionProbes},null,2));
try{
for(const [i,user] of roles.entries()){
 const paths=rows.filter(([path])=>actor(path)===i||path==='/workspace/dashboard').map(r=>r[0]);
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const p=await ctx.newPage();
 p.setDefaultTimeout(10000);
 p.on('pageerror',e=>errors.push([user,p.url(),e.message]));
 p.on('console',m=>{
  if(m.type()!=='error')return;
  const location=m.location().url;
  const expected=p.url()===url+'/'&&location.endsWith('/api/v1/me')&&m.text().includes('401');
  (expected?sessionProbes:errors).push([user,location,m.text().slice(0,250)]);
 });
 await p.goto(url);
 await p.getByLabel('Username',{exact:true}).fill(user);
 await p.getByLabel('Kata sandi',{exact:true}).fill('ValoraDemo!2026');
 await p.getByRole('button',{name:'Masuk',exact:true}).click();
 const ready=()=>p.locator('main[aria-busy="false"]').waitFor();
 await ready();
 for(const theme of ['classic','purity','aura']){
 if(process.env.VALORA_QA_THEME&&theme!==process.env.VALORA_QA_THEME)continue;
 await p.evaluate(([key,t])=>localStorage.setItem(key,t),[themeKey({tenant:'demo',id:user}),theme]);
 for(const path of paths){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(path))continue;
 const target=resolve(path),name=user+'-'+theme+'-'+rows.findIndex(r=>r[0]===path);
 try{
 await p.goto(url+target);
 await ready();
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('html').getAttribute('data-valora-theme'),theme);
 for(const width of tablet?[1024]:process.env.ALL_WIDTHS==='1'||path.endsWith('/dashboard')||path==='/workspace/journal'?[1920,1366,1280,820,1440]:[1440]){
 await p.setViewportSize({width,height:tablet?768:1000});
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 const info=await p.evaluate(()=>({actual:location.pathname,title:document.querySelector('main h1')?.textContent,overflow:document.documentElement.scrollWidth-innerWidth,alert:document.querySelector('main [role=alert]')?.textContent?.slice(0,100)}));
 if(tablet&&i===0&&path==='/workspace/dashboard'){
  const sidebar=p.locator('aside.sidebar');
  assert.ok((await sidebar.boundingBox()).width<100,'Expected compact tablet navigation');
  await sidebar.getByRole('button',{name:'Perluas sidebar'}).click();
  const search=sidebar.getByRole('textbox',{name:'Cari menu'});
  await search.fill('Jurnal');
  assert.equal(await sidebar.getByRole('button',{name:'Jurnal transaksi',exact:true}).count(),1);
  await search.fill('');
  await sidebar.getByRole('button',{name:'Ciutkan sidebar'}).click();
  assert.equal(new URL(p.url()).pathname,target);
  if(theme==='purity'){
   const chart=p.locator('.pd28-dashboard .pu-chart');
   const groups=chart.locator('.pu-volume-bars:visible');
   const toggle=chart.getByRole('button',{name:'BNS',exact:true});
   assert.equal(await groups.count(),2);
   await toggle.click();
   assert.equal(await groups.count(),1);
   await toggle.click();
   assert.equal(await groups.count(),2);
   await p.setViewportSize({width:1440,height:1000});
   assert.equal(await groups.count(),0);
   assert.equal(await chart.locator('.pu-volume-lines:visible').count(),2);
   await p.setViewportSize({width:1024,height:768});
  }
 }
 if(width===1440&&path.endsWith('/dashboard')&&i===0){
  if(theme==='purity'){
   const cash=p.locator('.pu-balance17 dd').first();
   assert.equal(await cash.evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
   const series=p.locator('.pu-chart-legend button').first();
   await series.click();assert.equal(await series.getAttribute('aria-pressed'),'false');
   await series.click();assert.equal(await series.getAttribute('aria-pressed'),'true');
  }
  if(theme==='aura'){
   const toggle=p.getByRole('button',{name:'Perluas sidebar'});
   await toggle.click();await p.getByLabel('Cari menu',{exact:true}).fill('zzzz-missing');
   await p.getByText('Menu tidak ditemukan',{exact:true}).waitFor();
   await p.getByRole('button',{name:'Hapus pencarian menu'}).click();
   await p.getByRole('button',{name:'Ciutkan sidebar'}).click();
   await p.locator('.au-dock-label17').first().waitFor();
  }
 }
 await p.screenshot({path:out+'/'+name+'-'+width+'.jpg',quality:77,fullPage:true,animations:'disabled'});
 results.push({user,theme,path,width,...info,redirect:info.actual!==(target==='/workspace'?'/workspace/dashboard':target)});
 }
 }catch(e){errors.push([name,path,e.message.slice(0,280)])}
 save();
 }
 console.log(user,theme,results.length,errors.length);
 }
 await ctx.close();
}
}finally{save();await browser.close()}
if(errors.length||results.some(r=>r.overflow||r.redirect))process.exitCode=1;
