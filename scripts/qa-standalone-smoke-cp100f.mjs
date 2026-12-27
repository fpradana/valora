// Standalone loopback smoke using actual browser downloads and wire responses.
import {chromium} from '@playwright/test';
import {readSheet} from 'read-excel-file/node';
import {parseCSV} from '../src/import-format.mjs';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

const url=process.env.VALORA_QA_URL,out=process.env.VALORA_QA_OUT,password=process.env.VALORA_DEMO_PASSWORD;
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url||'')||!out||!password)throw Error('Isolated synthetic loopback QA only');
mkdirSync(out,{recursive:true});
const checks=[],errors=[],browser=await chromium.launch({headless:true});
const check=async(name,fn)=>{try{const detail=await fn();checks.push({name,status:'PASS',detail});}catch(e){checks.push({name,status:'FAIL',error:e.message});throw e;}finally{writeFileSync(join(out,'standalone-smoke.json'),JSON.stringify({checks,errors},null,2));}};
const watch=(p,predicate)=>{const response=p.waitForResponse(predicate);response.catch(()=>{});return response};
const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:'reduce'});
await ctx.addInitScript(()=>localStorage.setItem('valora.appearance.v1:demo:manager-01','purity'));
const p=await ctx.newPage(),assets=[];p.setDefaultTimeout(20000);
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('/_next/static/'))assets.push({url:r.url(),status:r.status()})});
const button=name=>p.getByRole('button',{name,exact:true});
try{
 await check('Health and security headers',async()=>{
  const res=await ctx.request.get(url+'/api/v1/health');assert.equal(res.status(),200);const h=await res.json();assert.equal(h.storage,'json-single-process');assert.equal(h.mode,'SIMULATION_ONLY');
  const headers=res.headers();assert.equal(headers['x-content-type-options'],'nosniff');assert.equal(headers['x-frame-options'],'DENY');assert.equal(headers['referrer-policy'],'no-referrer');assert.equal(headers['permissions-policy'],'camera=(), microphone=(), geolocation=()');assert.equal(headers['x-powered-by'],undefined);
  assert.equal((await ctx.request.get(url+'/api/v1/me')).status(),401);return h;
 });
 await check('Manager login, mobile layout, assets and fonts',async()=>{
  await p.goto(url);await p.getByLabel('Username',{exact:true}).fill('manager-01');await p.getByLabel('Kata sandi',{exact:true}).fill(password);await button('Masuk').click();await p.locator('main[aria-busy="false"]').waitFor();
  const me=await(await ctx.request.get(url+'/api/v1/me')).json();assert.equal(me.user.role,'Manager');assert.equal(me.user.branch,'JKT');
  assert.equal(await p.locator('html').getAttribute('data-valora-theme'),'purity');await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>[...document.fonts].some(f=>f.status==='loaded'));const rendered=await p.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth,fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)}));
  assert.ok(rendered.document<=rendered.width+2);assert.ok(rendered.fonts.length);assert.ok(assets.some(a=>/\.woff2(?:\?|$)/.test(a.url)&&a.status===200));assert.ok(assets.some(a=>/\.js(?:\?|$)/.test(a.url)&&a.status===200));assert.ok(assets.some(a=>/\.css(?:\?|$)/.test(a.url)&&a.status===200));
  const pub=await ctx.request.get(url+'/valora-bundle-classic.css');assert.equal(pub.status(),200);assert.ok((await pub.body()).length>1000);await p.screenshot({path:join(out,'mobile-dashboard.png')});return rendered;
 });
 await check('Session refresh and branch/report authorization',async()=>{
  await p.reload();await p.locator('main[aria-busy="false"]').waitFor();assert.equal((await ctx.request.get(url+'/api/v1/me')).status(),200);
  assert.equal((await ctx.request.get(url+'/api/v1/reports/preview/CONSOLIDATED?view=ANALYTIC&branch=TGR')).status(),403);
  assert.equal((await ctx.request.get(url+'/api/v1/reports/preview/TKM?view=ANALYTIC')).status(),403);
 });
 let snapshot;
 await check('Generate filtered report and save immutable snapshot',async()=>{
  await p.goto(url+'/workspace/reports/ALL');await p.locator('main[aria-busy="false"]').waitFor();await p.getByLabel('Cari nasabah / resi',{exact:true}).fill('Ayu Demo');
  const pending=watch(p,r=>r.url().includes('/api/v1/reports/preview/ALL?'));await button('Preview laporan').click();const preview=await(await pending).json();assert.ok(preview.rows.length);assert.equal(preview.columns.length,19);
  const save=watch(p,r=>r.url().endsWith('/api/v1/reports/snapshots')&&r.request().method()==='POST');await button('Simpan snapshot').click();const response=await save;assert.equal(response.status(),200);snapshot=await response.json();assert.equal(snapshot.preview_hash,preview.preview_hash);assert.deepEqual(snapshot.rows,preview.rows);
  await button('Unduh CSV internal').waitFor();await p.screenshot({path:join(out,'mobile-report.png'),fullPage:true});return {rows:snapshot.rows.length,columns:snapshot.columns.length};
 });
 const expected=[snapshot.columns,...snapshot.rows].map(row=>row.map(String));
 for(const type of ['CSV','XLSX','PDF'])await check(`Actual ${type} export`,async()=>{
  const event=p.waitForEvent('download');await button(`Unduh ${type} internal`).click();const download=await event,path=join(out,`ALL.${type.toLowerCase()}`);await download.saveAs(path);const content=readFileSync(path);
  if(type==='CSV'){assert.equal(content.subarray(0,3).toString('hex'),'efbbbf');assert.deepEqual(parseCSV(content.toString('utf8')),expected);}
  if(type==='XLSX'){assert.ok(content.includes(Buffer.from('sheet name="Transaksi"')));assert.deepEqual((await readSheet(content)).map(row=>row.map(String)),expected);}
  if(type==='PDF'){assert.ok(content.toString().startsWith('%PDF-1.4'));assert.ok(content.includes(Buffer.from('MediaBox [0 0 1684 1190]')));assert.ok(content.includes(Buffer.from('Nama/resi: AYU DEMO')));const rendered=spawnSync('pdftoppm',['-f','1','-l','1','-scale-to','1700','-png',path,join(out,'ALL-render')],{encoding:'utf8'});assert.equal(rendered.status,0,rendered.stderr);assert.ok(readdirPng(out));}
  return {bytes:content.length};
 });
 function readdirPng(dir){return existsSync(join(dir,'ALL-render-1.png'))||existsSync(join(dir,'ALL-render-01.png'))}
}catch(e){console.error(e.message);process.exitCode=1;}finally{await ctx.close();await browser.close();writeFileSync(join(out,'standalone-smoke.json'),JSON.stringify({checks,errors,assets},null,2));if(errors.length)process.exitCode=1;console.log(JSON.stringify({pass:checks.filter(c=>c.status==='PASS').length,total:checks.length,errors:errors.length}));}
