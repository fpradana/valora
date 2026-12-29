// Owner visual acceptance screenshots: 3 themes x desktop/mobile x screens.
// Loopback synthetic only.
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';import {join} from 'node:path';
const url=process.env.VALORA_CP108_URL||'http://127.0.0.1:3100';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error('Loopback sandbox only');
const out=process.env.VALORA_CP108_OUT||join('QA_CP108_SCREENS',new Date().toISOString().replace(/[:.]/g,'-'));
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.VALORA_CP108_CHROMIUM?{executablePath:process.env.VALORA_CP108_CHROMIUM}:{})});
const ready=async p=>{await p.locator('main').first().waitFor({timeout:25000}).catch(()=>{});await p.waitForTimeout(400);};
const screens=[['Ringkasan','dashboard'],['Transaksi valas','transaction'],['Inventaris','stock'],['Jurnal transaksi','journal'],['Laporan','reports']];
for(const theme of ['classic','purity','aura'])for(const width of [1366,375]){
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 const p=await ctx.newPage();
 await p.goto(url);
 await p.evaluate(t=>{localStorage.setItem('valora.appearance.entry.v1',t);localStorage.setItem('valora.appearance.v1:demo:teller-01',t);},theme);
 await p.reload();
 await p.getByLabel('Username',{exact:true}).fill('teller-01');
 await p.getByLabel('Kata sandi',{exact:true}).fill(process.env.VALORA_CP108_PASSWORD||'ValoraDemo!2026');
 await p.getByRole('button',{name:'Masuk',exact:true}).click();await ready(p);
 for(const [menu,name] of screens){
  const item=p.locator('aside').getByRole('button',{name:new RegExp('^'+menu)}).first();
  if(!await item.count()||!await item.isVisible()){const t=p.locator('button[aria-label="Navigasi"]').first();if(await t.count()&&await t.isVisible()){await t.click();await p.waitForTimeout(350);}}
  if(await item.count()&&await item.isVisible()){await item.click();await ready(p);}
  await p.screenshot({path:join(out,`${theme}-${width}-${name}.png`)});
 }
 console.log(theme,width,'done');await ctx.close();
}
await browser.close();console.log('screens:',out);
