// Focused CP97G report QA on the isolated rich JSON sandbox only.
import {chromium} from '@playwright/test';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {readSheet} from 'read-excel-file/node';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
const url=process.env.VALORA_QA_URL,out=process.env.VALORA_QA_OUT,password=process.env.VALORA_QA_PASSWORD;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url||'')||!out||!password)throw Error('Disposable QA configuration required');
mkdirSync(out,{recursive:true});
const results=[],errors=[],browser=await chromium.launch({headless:true});
const save=()=>writeFileSync(join(out,'results.json'),JSON.stringify({results,errors},null,2));
const label={ALL:'Seluruh transaksi',CONSOLIDATED:'Konsolidasi cabang',SUMMARY:'Rekap transaksi'};
const name='Ayu Demo',receipt=process.env.VALORA_QA_RECEIPT||'BNB-DEMO-000183';
const date=process.env.VALORA_QA_DATE||'2026-12-12';
const watch=(p,predicate)=>{const pending=p.waitForResponse(predicate);pending.catch(()=>{});return pending;};

async function login(user,theme,width,height){
 const ctx=await browser.newContext({viewport:{width:1366,height:900},acceptDownloads:true,reducedMotion:'reduce'});
 await ctx.addInitScript(({theme,user})=>localStorage.setItem('valora.appearance.v1:demo:'+user,theme),{theme,user});
 const p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push({theme,width,user,message:e.message}));
 await p.goto(url);await p.getByLabel('Username',{exact:true}).fill(user);await p.getByLabel('Kata sandi',{exact:true}).fill(password);await p.getByRole('button',{name:'Masuk',exact:true}).click();await p.locator('main[aria-busy="false"]').waitFor({timeout:40000});
 await p.locator('aside').getByRole('button',{name:'Laporan & analitik',exact:true}).click();await p.getByRole('heading',{name:'Katalog laporan',exact:true}).waitFor();await p.setViewportSize({width,height});
 assert.equal(await p.locator('html').getAttribute('data-valora-theme'),theme);return {ctx,p};
}
async function audit(theme,width,height){
 const prefix=`${theme}-${width}`,user='manager-01';let ctx,p,preview,headers;
 const check=async (id,fn)=>{try{const details=await fn();results.push({theme,width,height,user,id,status:'PASS',details});}catch(e){results.push({theme,width,height,user,id,status:'FAIL',error:e.message});try{await p?.screenshot({path:join(out,`${prefix}-${id}-FAIL.png`)})}catch{}}finally{save()}};
 const button=n=>p.getByRole('button',{name:n,exact:true});
 const field=n=>p.getByLabel(n,{exact:true});
 async function select(code){const show=button('Tampilkan katalog');if(await show.isVisible())await show.click();await p.locator('#report-catalog-list').getByRole('button',{name:new RegExp(label[code])}).click();await field('Tampilan laporan').selectOption('ANALYTIC');if(width===390)assert.equal(await p.locator('#report-catalog-list').isVisible(),false,'Mobile catalog should collapse after selecting a report');}
 async function run(code){const response=watch(p,r=>r.url().includes('/api/v1/reports/preview/'+code+'?')&&r.request().method()==='GET');await button('Preview laporan').click();const r=await response;headers=await r.request().allHeaders();assert.equal(r.status(),200);preview=await r.json();await p.getByRole('heading',{name:'Parameter hasil laporan',exact:true}).waitFor();return preview;}
 async function overflow(id){await p.evaluate(()=>document.fonts.ready);const dims=await p.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth,fields:[...document.querySelectorAll('.v81-report-filter input,.v81-report-filter select')].filter(e=>e.getClientRects().length).map(e=>({width:e.getBoundingClientRect().width,parent:e.parentElement.getBoundingClientRect().width}))}));await p.screenshot({path:join(out,`${prefix}-${id}.png`),fullPage:true});assert.ok(dims.document<=dims.width+2,JSON.stringify(dims));assert.ok(dims.fields.every(f=>f.width<=f.parent+2),JSON.stringify(dims));return dims;}
 async function saveSnapshot(){const r=watch(p,r=>r.url().endsWith('/api/v1/reports/snapshots')&&r.request().method()==='POST');await button('Simpan snapshot').click();const response=await r;assert.equal(response.status(),200);const snap=await response.json();assert.equal(snap.preview_hash,preview.preview_hash);await button('Unduh XLSX internal').waitFor();return snap;}
 async function download(type,snap,code){const d=p.waitForEvent('download');await button('Unduh '+type+' internal').click();const result=await d,path=join(out,`${prefix}-${code}.${type.toLowerCase()}`);await result.saveAs(path);const data=readFileSync(path);if(type==='XLSX'){const sheet=code==='CONSOLIDATED'?'Transaksi Konsolidasi':code==='ALL'?'Transaksi':'Internal';assert.ok(data.includes(Buffer.from('sheet name="'+sheet+'"')));const cells=await readSheet(data);assert.deepEqual(cells.map(r=>r.map(String)),[snap.columns,...snap.rows].map(r=>r.map(String)));}else{assert.ok(data.toString().startsWith('%PDF-1.4'));if(code==='SUMMARY'){assert.ok(data.includes(Buffer.from('Kelompok periode: MONTH')));assert.ok(data.includes(Buffer.from('Ekuivalen USD internal')));}else{assert.ok(data.includes(Buffer.from('Nama/resi: '+snap.filter.search)));assert.ok(data.includes(Buffer.from('MediaBox [0 0 1684 1190]')));assert.equal(snap.columns.length,19);}const pdf=spawnSync('pdftoppm',['-f','1','-l','1','-scale-to','1700','-png',path,path+'-page'],{encoding:'utf8'});assert.equal(pdf.status,0,pdf.stderr);}return {file:path,rows:snap.rows.length,columns:snap.columns.length};}
 try{({ctx,p}=await login(user,theme,width,height));
  await check('all-name-receipt',async()=>{await select('ALL');await field('Cari nasabah / resi').fill('  ayu demo  ');const r=await run('ALL');assert.ok(r.rows.length);assert.equal(r.filter.search,'AYU DEMO');assert.ok(r.rows.every(row=>row.at(-1)===name));assert.equal(r.columns.length,19);assert.match(await p.locator('.v9978-applied').innerText(),/AYU DEMO/);await overflow('all');await field('Cari nasabah / resi').fill(receipt.toLowerCase());const byReceipt=await run('ALL');assert.ok(byReceipt.rows.length);assert.ok(byReceipt.rows.every(row=>row[0]===receipt));return {nameRows:r.rows.length,receiptRows:byReceipt.rows.length};});
  await check('all-exports',async()=>{const snap=await saveSnapshot();return [await download('XLSX',snap,'ALL'),await download('PDF',snap,'ALL')];});
  await check('consolidated-aggregate-drilldown',async()=>{await select('CONSOLIDATED');await field('Cari nasabah / resi').fill('  ayu demo ');const r=await run('CONSOLIDATED');assert.ok(r.metrics.transactions>25);assert.equal(r.filter.search,'AYU DEMO');const detailResponse=watch(p,a=>a.url().includes('/reports/drilldown/CONSOLIDATED?'));await p.getByRole('button',{name:/Detail kelompok/}).first().click();const detail=await (await detailResponse).json();assert.equal(detail.total,r.metrics.transactions);assert.ok(detail.items.every(t=>t.customer_label===name));await p.getByRole('heading',{name:'Rincian kelompok laporan'}).waitFor();await overflow('consolidated-drill');const next=p.locator('.v118-report-detail').getByRole('button',{name:'Halaman berikutnya'});const nextResponse=watch(p,a=>a.url().includes('/reports/drilldown/CONSOLIDATED?')&&a.url().includes('page=2'));await next.click();const d2=await (await nextResponse).json();assert.equal(d2.page,2);assert.ok(d2.items.every(t=>t.customer_label===name));return {total:detail.total,page2:d2.items.length};});
  await check('consolidated-lines',async()=>{await field('Rincian konsolidasi').selectOption('LINES');await field('Cari nasabah / resi').fill(receipt);const r=await run('CONSOLIDATED');assert.equal(r.columns.length,19);assert.equal(r.columns.at(-1),'Nasabah (snapshot)');assert.ok(r.rows.length&&r.rows.every(row=>row[0]===receipt&&row.at(-1)===name));await overflow('consolidated-lines');return {rows:r.rows.length};});
  await check('consolidated-exports',async()=>{const snap=await saveSnapshot();return [await download('XLSX',snap,'CONSOLIDATED'),await download('PDF',snap,'CONSOLIDATED')];});
  await check('recap-buckets-usd',async()=>{await select('SUMMARY');let count;const buckets=[];for(const bucket of ['DAY','WEEK','MONTH']){await field('Periode rekap').selectOption(bucket==='DAY'?'':bucket);await field('Ekuivalen USD internal').selectOption('RECORDED');const r=await run('SUMMARY');assert.equal(r.filter.bucket||'DAY',bucket);assert.ok(r.columns.includes('Ekuivalen USD (internal)'));assert.ok(r.rows.length);assert.ok(r.rows.some(row=>row.includes('Tidak tersedia')));if(bucket==='DAY')assert.ok(r.rows.some(row=>!row.includes('Tidak tersedia')));if(count===undefined)count=r.metrics.transactions;assert.equal(r.metrics.transactions,count);const groupRequest=watch(p,a=>a.url().includes('/reports/drilldown/SUMMARY?'));await p.getByRole('button',{name:/Detail kelompok/}).first().click();const groupResponse=await groupRequest;assert.equal(groupResponse.status(),200);const group=await groupResponse.json();assert.equal(group.total,r.rows[0][1]);assert.equal(group.summary.submitted_idr,r.rows[0][4]);buckets.push({bucket,rows:r.rows.length,missing:r.rows.filter(row=>row.includes('Tidak tersedia')).length,drilldown:group.total});}await overflow('recap');return buckets;});
  await check('recap-exports',async()=>{const snap=await saveSnapshot();return [await download('XLSX',snap,'SUMMARY'),await download('PDF',snap,'SUMMARY')];});
  await check('date-direction-reset',async()=>{await field('Dari tanggal').fill(date);await field('Sampai tanggal').fill(date);await field('Jenis').selectOption('BNS');const r=await run('SUMMARY');assert.equal(r.filter.from,date);assert.equal(r.filter.direction,'BNS');assert.ok(r.metrics.transactions>0);await button('Reset filter').click();assert.equal(await field('Dari tanggal').inputValue(),'');assert.equal(await field('Jenis').inputValue(),'');assert.equal(await field('Ekuivalen USD internal').inputValue(),'');return {filtered:r.metrics.transactions};});
  await check('scope-and-stale',async()=>{await select('CONSOLIDATED');await field('Cari nasabah / resi').fill(name);const r=await run('CONSOLIDATED');const h=Object.fromEntries(Object.entries(headers).filter(([k])=>k.startsWith('x-')||k==='authorization'));const stale=await ctx.request.post(url+'/api/v1/reports/snapshots',{headers:{...h,origin:url,'Idempotency-Key':randomUUID()},data:{code:'CONSOLIDATED',filter:r.filter,preview_hash:'0'.repeat(64)}});assert.equal(stale.status(),409,await stale.text());const foreign=await ctx.request.get(url+'/api/v1/reports/preview/CONSOLIDATED?view=ANALYTIC&branch=TGR',{headers:h});assert.equal(foreign.status(),403);return {stale:stale.status(),foreign:foreign.status()};});
  await check('transaction-detail-navigation',async()=>{const response=watch(p,r=>r.url().includes('/reports/drilldown/CONSOLIDATED?'));await p.getByRole('button',{name:/Detail kelompok/}).first().click();await response;await p.locator('.v118-report-detail').getByRole('button',{name:'Detail',exact:true}).first().click();await p.waitForURL(/workspace\/.*(?:detail|transaction)/,{timeout:10000});await p.screenshot({path:join(out,`${prefix}-transaction-detail.png`),fullPage:true});return {url:p.url()};});
 }catch(e){results.push({theme,width,height,user,id:'setup',status:'FAIL',error:e.message});save()}finally{await ctx?.close()}
}
async function auditRole(theme,user){
 let ctx,p;
 const id=user==='admin-01'?'admin-cross-branch-lines':'owner-lines-denied';
 try{
  ({ctx,p}=await login(user,theme,1366,900));
  await p.locator('#report-catalog-list').getByRole('button',{name:/Konsolidasi cabang/}).click();
  await p.getByLabel('Tampilan laporan',{exact:true}).selectOption('ANALYTIC');
  if(user==='admin-01'){
   await p.getByLabel('Cabang laporan',{exact:true}).selectOption('TGR');
   await p.getByLabel('Rincian konsolidasi',{exact:true}).selectOption('LINES');
  }else assert.equal(await p.getByLabel('Rincian konsolidasi',{exact:true}).count(),0);
  const pending=watch(p,r=>r.url().includes('/reports/preview/CONSOLIDATED?'));
  await p.getByRole('button',{name:'Preview laporan',exact:true}).click();
  const response=await pending;assert.equal(response.status(),200);const report=await response.json();
  if(user==='admin-01'){
   assert.ok(report.rows.length);assert.ok(report.rows.every(r=>r[2]==='TGR'));assert.equal(report.columns.length,19);
  } else {
   const headers=Object.fromEntries(Object.entries(await response.request().allHeaders()).filter(([k])=>k.startsWith('x-')||k==='authorization'));
   const forbidden=await ctx.request.get(url+'/api/v1/reports/preview/CONSOLIDATED?view=ANALYTIC&layout=LINES',{headers});assert.equal(forbidden.status(),403);
  }
  await p.screenshot({path:join(out,`${theme}-${user}-${id}.png`),fullPage:true});
  results.push({theme,width:1366,height:900,user,id,status:'PASS'});
 }catch(e){results.push({theme,width:1366,height:900,user,id,status:'FAIL',error:e.message})}finally{await ctx?.close();save()}
}
async function auditStates(theme){
 let ctx,p;const user='manager-01',width=390,height=844;
 const record=(id,status,details)=>{results.push({theme,width,height,user,id,status,details});save()};
 try{
  ({ctx,p}=await login(user,theme,width,height));
  await p.locator('#report-catalog-list').getByRole('button',{name:/Seluruh transaksi/}).click();
  const search=p.getByLabel('Cari nasabah / resi',{exact:true}),previewButton=p.getByRole('button',{name:'Preview laporan',exact:true});
  await search.fill('   ');assert.ok(await previewButton.isDisabled());
  assert.equal(await search.getAttribute('aria-invalid'),'true');const errorIds=(await search.getAttribute('aria-describedby')).split(/\s+/);const error=p.locator('.v993-field-error').filter({hasText:'Gunakan 1–80 karakter tanpa karakter kontrol.'});await error.waitFor();assert.ok(errorIds.includes(await error.getAttribute('id')));record('invalid-filter','PASS');
  await search.fill('CP98 NO MATCH');
  let release;const wait=new Promise(resolve=>{release=resolve});
  await p.route('**/api/v1/reports/preview/ALL?*',async route=>{await wait;await route.continue()});
  const pending=watch(p,r=>r.url().includes('/reports/preview/ALL?'));
  await previewButton.click();await p.waitForFunction(()=>document.querySelector('.v81-report-filter')?.disabled===true);assert.ok(await previewButton.isDisabled());record('loading-disabled','PASS');release();
  const response=await pending;assert.equal(response.status(),200);assert.equal((await response.json()).rows.length,0);
  await p.getByText('Tidak ada baris sesuai parameter laporan.',{exact:true}).waitFor();await p.screenshot({path:join(out,`${theme}-390-empty.png`),fullPage:true});record('empty-state','PASS');
  await search.fill('Renamed Synthetic CP98');const renamed=watch(p,r=>r.url().includes('/reports/preview/ALL?'));await previewButton.click();assert.equal((await (await renamed).json()).rows.length,0);record('renamed-master-excluded','PASS');
 }catch(e){results.push({theme,width,height,user,id:'states',status:'FAIL',error:e.message});save()}finally{await ctx?.close();save()}
}
try{
 const themes=(process.env.VALORA_QA_THEMES||'classic,purity,aura').split(',');
 if(process.env.VALORA_QA_SCOPE!=='extras')for(const theme of themes)for(const [w,h] of [[1366,900],[390,844]])await audit(theme,w,h);
 if(process.env.VALORA_QA_SCOPE==='extras')for(const theme of themes){await auditRole(theme,'admin-01');await auditRole(theme,'owner-01');await auditStates(theme)}
}finally{await browser.close();save()}
console.log(JSON.stringify({total:results.length,pass:results.filter(x=>x.status==='PASS').length,fail:results.filter(x=>x.status==='FAIL').map(x=>[x.theme,x.width,x.id,x.error?.slice(0,220)]),errors},null,2));

if(results.some(r=>r.status==='FAIL')||errors.length)process.exitCode=1;
