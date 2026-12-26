// Real Chromium report-origin navigation QA; run on the disposable rich JSON fixture only.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {DemoStore} from '../src/store.mjs';

const url=process.env.VALORA_QA_URL,out=process.env.VALORA_QA_OUT,password=process.env.VALORA_QA_PASSWORD,dataDir=process.env.VALORA_QA_DATA_DIR;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url||'')||!out||!password||!dataDir||!resolve(dataDir).toLowerCase().includes('cp98b-data'))throw Error('Use the isolated CP98B synthetic fixture only');
mkdirSync(out,{recursive:true});
const store=new DemoStore(dataDir),browser=await chromium.launch({headless:true}),results=[],errors=[];
const save=()=>writeFileSync(join(out,'results.json'),JSON.stringify({results,errors},null,2));
const watch=(p,predicate)=>{const pending=p.waitForResponse(predicate);pending.catch(()=>{});return pending};
const reportPath=code=>`/workspace/reports/${code}`;
const reportResponse=(p,code)=>watch(p,r=>r.url().includes('/api/v1/reports/preview/'+code+'?'));
const groupResponse=(p,code)=>watch(p,r=>r.url().includes('/api/v1/reports/drilldown/'+code+'?'));
const field=(p,name)=>(['Username','Kata sandi'].includes(name)?p:p.locator('fieldset[aria-label="Filter laporan"]')).getByLabel(name,{exact:true});
const button=(p,name)=>p.getByRole('button',{name,exact:true});
async function ready(p,path){await p.waitForURL(u=>u.pathname===path);await p.locator('main[aria-busy="false"]').waitFor();}
async function login(theme,width,height){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
 await ctx.addInitScript(theme=>localStorage.setItem('valora.appearance.v1:demo:manager-01',theme),theme);
 const p=await ctx.newPage();p.setDefaultTimeout(18000);p.on('pageerror',e=>errors.push({theme,width,message:e.message}));
 await p.goto(url);await field(p,'Username').fill('manager-01');await field(p,'Kata sandi').fill(password);await button(p,'Masuk').click();await ready(p,'/workspace/dashboard');
 assert.equal(await p.locator('html').getAttribute('data-valora-theme'),theme);return {ctx,p};
}
async function enterReport(p,code){
 await p.goto(url+reportPath(code));await ready(p,reportPath(code));await field(p,'Tampilan laporan').selectOption('ANALYTIC');
 if(code==='CONSOLIDATED'){await field(p,'Cabang laporan').selectOption('JKT');await field(p,'Cari nasabah / resi').fill('Ayu Demo');}
 else {await field(p,'Periode rekap').selectOption('WEEK');await field(p,'Jenis').selectOption('BNS');}
 const response=reportResponse(p,code);await button(p,'Preview laporan').click();const r=await response;assert.equal(r.status(),200);const preview=await r.json();
 await p.getByRole('heading',{name:'Parameter hasil laporan',exact:true}).waitFor();return preview;
}
async function openGroup(p,preview,page=1){
 const response=groupResponse(p,preview.code);await p.getByRole('button',{name:/Detail kelompok/}).first().click();let detail=await (await response).json();
 await p.locator('.v118-report-detail').getByRole('button',{name:'Detail',exact:true}).first().waitFor();
 if(page===2){assert.ok(detail.pages>1);const next=groupResponse(p,preview.code);await p.locator('.v118-report-detail').getByRole('button',{name:'Halaman berikutnya'}).click();detail=await (await next).json();assert.equal(detail.page,2);await p.locator('.v118-report-detail').getByRole('button',{name:'Detail',exact:true}).first().waitFor();}
 return detail;
}
async function openTransaction(p,detail){
 const item=detail.items[0],path=`/workspace/journal/${item.id}/detail`;
 await p.locator('.v118-report-detail').getByRole('row').filter({hasText:item.invoice_no}).getByRole('button',{name:'Detail',exact:true}).click();
 await ready(p,path);const action=button(p,'Kembali ke laporan');await action.waitFor();await p.waitForFunction(()=>{const el=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Kembali ke laporan');if(!el)return false;const bounds=el.getBoundingClientRect();return bounds.top>=0&&bounds.bottom<=innerHeight});assert.ok(!(await p.url()).includes('Ayu'));return path;
}
async function verifyRestored(p,preview,detail,action){
 const report=reportResponse(p,preview.code),group=groupResponse(p,preview.code);await action();await ready(p,reportPath(preview.code));
 const actual=await (await report).json(),restored=await (await group).json();
 assert.equal(actual.preview_hash,preview.preview_hash);assert.deepEqual(actual.filter,preview.filter);assert.equal(restored.group,detail.group);assert.equal(restored.page,detail.page);assert.equal(restored.limit,detail.limit);assert.deepEqual(restored.items.map(t=>t.id),detail.items.map(t=>t.id));
 await p.locator('.v118-report-detail').getByRole('row').filter({hasText:detail.items[0].invoice_no}).waitFor();
 assert.equal(await field(p,'Tampilan laporan').inputValue(),'ANALYTIC');
 if(preview.code==='CONSOLIDATED'){assert.equal(await field(p,'Cari nasabah / resi').inputValue(),'AYU DEMO');assert.equal(await field(p,'Cabang laporan').inputValue(),'JKT');assert.equal(await field(p,'Rincian konsolidasi').inputValue(),'');}
 else {assert.equal(await field(p,'Periode rekap').inputValue(),'WEEK');assert.equal(await field(p,'Jenis').inputValue(),'BNS');}
 assert.ok(await button(p,'Simpan snapshot').isEnabled());
}
async function scenario(theme,width,height){
 let p,ctx;const prefix=`${theme}-${width}`;
 const check=async(id,fn)=>{try{await fn();results.push({theme,width,height,id,status:'PASS'})}catch(e){results.push({theme,width,height,id,status:'FAIL',error:e.message});await p?.screenshot({path:join(out,`${prefix}-${id}-FAIL.png`)}).catch(()=>{});throw e}finally{save()}};
 try{
  ({p,ctx}=await login(theme,width,height));
  let preview,detail,detailPath;
  await check('filtered-back-page-2',async()=>{
   preview=await enterReport(p,'CONSOLIDATED');detail=await openGroup(p,preview,2);detailPath=await openTransaction(p,detail);
   await p.screenshot({path:join(out,`${prefix}-detail-return.png`)});
   await verifyRestored(p,preview,detail,()=>p.goBack());await p.screenshot({path:join(out,`${prefix}-restored.png`),fullPage:true});
  });
  await check('forward-and-explicit-return',async()=>{
   await p.goForward();await ready(p,detailPath);await button(p,'Kembali ke laporan').waitFor();
   await verifyRestored(p,preview,detail,()=>button(p,'Kembali ke laporan').click());
   await p.goForward();await ready(p,detailPath);await button(p,'Kembali ke laporan').waitFor();
   await verifyRestored(p,preview,detail,()=>p.goBack());
  });
  await check('refresh-direct-url-fail-closed',async()=>{
   await p.goForward();await ready(p,detailPath);await button(p,'Kembali ke laporan').waitFor();await p.reload();await ready(p,detailPath);
   assert.equal(await button(p,'Kembali ke laporan').count(),0);await button(p,'Kembali ke jurnal').waitFor();
   await p.goBack();await ready(p,reportPath('CONSOLIDATED'));assert.equal(await field(p,'Cari nasabah / resi').inputValue(),'');assert.equal(await p.getByRole('heading',{name:'Parameter hasil laporan',exact:true}).count(),0);
   await p.goto(url+detailPath);await ready(p,detailPath);assert.equal(await button(p,'Kembali ke laporan').count(),0);
  });
  await check('weekly-bucket-return',async()=>{
   preview=await enterReport(p,'SUMMARY');detail=await openGroup(p,preview);await openTransaction(p,detail);await verifyRestored(p,preview,detail,()=>button(p,'Kembali ke laporan').click());
  });
  await check('stale-fingerprint',async()=>{
   preview=await enterReport(p,'CONSOLIDATED');detail=await openGroup(p,preview);await openTransaction(p,detail);
   const id=detail.items[0].id,old=store.execute(s=>{const t=s.transactions.find(t=>t.id===id&&t.tenant==='demo'&&t.branch==='JKT');assert.ok(t&&t.customer_label==='Ayu Demo');const label=t.customer_label;t.customer_label='CP98B historical test change';return label},true);
   try{const pending=reportResponse(p,'CONSOLIDATED');await p.goBack();await ready(p,reportPath('CONSOLIDATED'));const fresh=await(await pending).json();assert.notEqual(fresh.preview_hash,preview.preview_hash);await p.getByText('Data laporan berubah. Parameter dipulihkan; buat preview ulang sebelum membuka rincian.',{exact:true}).waitFor();assert.equal(await field(p,'Cari nasabah / resi').inputValue(),'AYU DEMO');assert.equal(await p.getByRole('heading',{name:'Parameter hasil laporan',exact:true}).count(),0);assert.ok(await button(p,'Simpan snapshot').isDisabled());await p.screenshot({path:join(out,`${prefix}-stale.png`)});}finally{store.execute(s=>{s.transactions.find(t=>t.id===id).customer_label=old},true)}
  });
  await check('denied-scope-return',async()=>{
   preview=await enterReport(p,'CONSOLIDATED');detail=await openGroup(p,preview);await openTransaction(p,detail);
   // Exercise the real Manager branch guard during return; no mocked success or response.
   const pattern='**/api/v1/reports/preview/CONSOLIDATED?*';await p.route(pattern,route=>{const target=new URL(route.request().url());target.searchParams.set('branch','TGR');return route.continue({url:target.href})});
   const pending=reportResponse(p,'CONSOLIDATED');await p.goBack();await ready(p,reportPath('CONSOLIDATED'));assert.equal((await pending).status(),403);await p.unroute(pattern);
   await p.getByText('Laporan atau rincian tidak tersedia dalam hak akses aktif.',{exact:true}).waitFor();assert.equal(await field(p,'Cari nasabah / resi').inputValue(),'');assert.equal(await p.getByRole('heading',{name:'Parameter hasil laporan',exact:true}).count(),0);await p.screenshot({path:join(out,`${prefix}-denied.png`)});
  });
 }catch(e){if(!p)results.push({theme,width,height,id:'setup',status:'FAIL',error:e.message});save()}finally{await ctx?.close()}
}
try{for(const theme of (process.env.VALORA_QA_THEMES||'classic,purity,aura').split(','))for(const [width,height] of [[1366,900],[390,844]])await scenario(theme,width,height)}finally{await browser.close();save()}
console.log(JSON.stringify({total:results.length,pass:results.filter(r=>r.status==='PASS').length,fail:results.filter(r=>r.status==='FAIL'),errors},null,2));
if(results.some(r=>r.status==='FAIL')||errors.length)process.exitCode=1;
