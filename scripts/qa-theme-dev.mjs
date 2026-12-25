// Read-only DEV appearance smoke, except synthetic account login. Run only on loopback sandbox.
import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {VERSION} from '../src/version.mjs';
const url=process.env.VALORA_THEME_QA_URL||'http://127.0.0.1:3000';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error('Use only a disposable loopback sandbox');
const out=join('QA_THEME_DEV',new Date().toISOString().replace(/[:.]/g,'-'));mkdirSync(out,{recursive:true});
const users=['teller-01','manager-01','owner-01','compliance-01','admin-01'];const themes=['classic','purity','aura'];const results=[],errors=[],consoleIssues=[];
const menuNames=['Ringkasan','Transaksi valas','Jurnal transaksi','Kurs & harga','Inventaris','Kas & shift','Akuntansi','Nasabah','Worklist review','Review KYC','Kepatuhan','Laporan & analitik','Jejak audit','Monitoring cabang','Import transaksi','Pengaturan','Pusat bantuan'];
try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(`HTTP ${r.status}`)}catch(e){writeFileSync(join(out,'results.json'),JSON.stringify({version:VERSION,status:'BLOCKED',reason:'DEV server unavailable: '+e.message},null,2));console.error('Start DEV server on '+url+' before running QA.');process.exit(1)}
let browser;try{browser=await chromium.launch({headless:true})}catch(e){writeFileSync(join(out,'results.json'),JSON.stringify({version:VERSION,status:'BLOCKED',reason:e.message},null,2));throw e}
const waitReady=async p=>{await p.locator('main[aria-busy="false"]').waitFor({timeout:25000});await p.evaluate(()=>document.fonts.ready)};
const safe=(s)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
try{for(const user of users){const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push({user,error:e.message}));
 p.on('console',m=>{if(['error','warning'].includes(m.type()))consoleIssues.push({user,type:m.type(),message:m.text().slice(0,3000),url:p.url()})});
 try{await p.goto(url);await p.getByLabel('Username',{exact:true}).fill(user);await p.getByLabel('Kata sandi',{exact:true}).fill(process.env.VALORA_THEME_QA_PASSWORD||'ValoraDemo!2026');await p.getByRole('button',{name:'Masuk',exact:true}).click();await waitReady(p);
 for(const theme of themes){try{
  if(await p.locator('html').getAttribute('data-valora-theme')!==theme){const appearanceMenu=user==='admin-01'?'Pengaturan':'Pusat bantuan';const nav=p.locator('aside').getByRole('button',{name:new RegExp('^'+appearanceMenu)}).first();await nav.click();await waitReady(p);await p.getByRole('button',{name:'Pengaturan tampilan',exact:true}).click();await p.locator(`label[data-option="${theme}"]`).click();await p.waitForFunction(t=>document.documentElement.dataset.valoraTheme===t,theme);await waitReady(p);}
  await p.reload();await waitReady(p);assert.equal(await p.locator('html').getAttribute('data-valora-theme'),theme,'Preference lost on refresh');
  for(const name of menuNames){const item=p.locator('aside').getByRole('button',{name:new RegExp('^'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|\\s)')}).first();if(!await item.count()||!await item.isVisible())continue;
   try{await item.click();await waitReady(p);const info=await p.evaluate(()=>{
 const theme=document.documentElement.dataset.valoraTheme, prefix=theme==='purity'?'pu':theme==='aura'?'au':null;
 const checks=[], measure=(selector,expected,verify)=>{for(const el of document.querySelectorAll(selector)){if(!el.getClientRects().length)continue;const cs=getComputedStyle(el),r=el.getBoundingClientRect();checks.push({selector,expected,pass:verify(el,cs,r),actual:{display:cs.display,color:cs.color,background:cs.backgroundColor,width:r.width,height:r.height,gap:cs.gap,padding:cs.padding}})}};
 if(prefix){
   measure(`.${prefix}-operation-nav`,'dedicated navigation layout',(e,c)=>c.display===(prefix==='pu'?'grid':'flex'));
   measure(`.${prefix}-operation-nav button`,'styled, adequately tall tab',(e,c,r)=>r.height>=38&&c.borderRadius!=='0px');
   measure(`.${prefix}-ledger-overview`,'ledger grid',(e,c)=>c.display==='grid');
   measure(`.${prefix}-metric.hero strong`,'readable dark-surface nominal',(e,c)=>c.color==='rgb(255, 255, 255)');
   measure(`.${prefix}-metrics>p.v12-filter-hint`,'full-width journal note',(e,c,r)=>r.width>=e.parentElement.getBoundingClientRect().width*.85);
   measure(`.${prefix}-panel-heading>.v9942-customer-export`,'horizontal wrapping actions',(e,c)=>c.display==='flex'&&c.flexDirection==='row');
   measure(`.${prefix}-panel-header27 h2`,'legible panel title',(e,c,r)=>parseFloat(c.fontSize)>=16&&r.width>=20);
   measure(`.${prefix}-field25 :is(input,select):not([type=checkbox]):not([type=radio]):not([type=hidden])`,'minimum useful input size',(e,c,r)=>r.height>=36&&r.width>=76);
   measure(`.${prefix}-table-wrap td`,'readable table cell',(e,c,r)=>parseFloat(c.fontSize)>=12&&parseFloat(c.paddingTop)>=9);
   measure(`.${prefix}29-monitor-summary`,'dedicated summary grid',(e,c,r)=>c.display==='grid'&&r.width>=160);
   measure(`.${prefix}29-workload`,'dedicated workload layout',(e,c,r)=>c.display==='grid'&&parseFloat(c.rowGap)>=12&&r.width>=160);
   measure(`.${prefix}29-audit-search`,'audit search inset and layout',(e,c)=>c.display==='grid'&&parseFloat(c.paddingTop)>=14);
   measure(`.${prefix}29-audit-search input`,'usable audit search',(e,c,r)=>r.height>=36&&r.width>=76);
   measure(`.${prefix}29-guide li`,'guide row spacing',(e,c)=>c.display==='grid'&&parseFloat(c.rowGap)>=8&&parseFloat(c.paddingTop)>=10);
   measure('.theme-settings-trigger','visible theme control',(e,c,r)=>r.width>=70&&r.height>=36);
 }
 return {width:innerWidth,document:document.documentElement.scrollWidth,heading:document.querySelector('main h1')?.textContent||'',theme,view:[...document.querySelectorAll('main [data-page-edition]')].map(x=>x.dataset.pageEdition),visualChecks:checks};
});assert.ok(info.document<=info.width+2,'Document overflow');assert.equal(info.theme,theme);assert.ok(info.view.every(v=>v===theme),'Wrong page renderer');await p.screenshot({path:join(out,`${user}-${theme}-${safe(name)}.png`),fullPage:true});results.push({user,theme,menu:name,status:info.visualChecks.every(c=>c.pass)?'PASS':'FAIL',info});}
   catch(e){results.push({user,theme,menu:name,status:'FAIL',error:e.message});try{await p.screenshot({path:join(out,`${user}-${theme}-${safe(name)}-FAIL.png`),fullPage:true})}catch{}}
  }
 }catch(e){results.push({user,theme,status:'FAIL',error:e.message});}}
 }catch(e){results.push({user,status:'FAIL',error:e.message});}finally{await ctx.close()}
}}finally{await browser.close();writeFileSync(join(out,'results.json'),JSON.stringify({version:VERSION,results,errors,consoleIssues},null,2));console.log('Results:',out,'PASS',results.filter(x=>x.status==='PASS').length,'FAIL',results.filter(x=>x.status==='FAIL').length,'page errors',errors.length,'console issues',consoleIssues.length);if(!results.length||results.some(x=>x.status==='FAIL')||errors.length)process.exitCode=1;}
