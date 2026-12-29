// CP108 state captures: empty dashboard, restricted role, help/manual +
// notifications, import simulation entry — per theme, desktop + mobile.
// Loopback synthetic only. Evidence only.
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';import {join} from 'node:path';
const url=process.env.VALORA_CP108_URL||'http://127.0.0.1:3100';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error('Loopback sandbox only');
const out=join('QA_CP108_STATES',new Date().toISOString().replace(/[:.]/g,'-'));
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.VALORA_CP108_CHROMIUM?{executablePath:process.env.VALORA_CP108_CHROMIUM}:{})});
const ready=async p=>{await p.locator('main[aria-busy="false"]').waitFor({timeout:25000});};
for(const theme of ['classic','purity','aura'])for(const width of [1366,375])for(const [user,tag] of [['teller-01','maker'],['owner-01','restricted']]){
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 const p=await ctx.newPage();
 await p.goto(url);
 await p.evaluate(([u,t])=>{localStorage.setItem('valora.appearance.entry.v1',t);localStorage.setItem('valora.appearance.v1:demo:'+u,t);},[user,theme]);
 await p.reload();
 await p.getByLabel('Username',{exact:true}).fill(user);
 await p.getByLabel('Kata sandi',{exact:true}).fill(process.env.VALORA_CP108_PASSWORD||'ValoraDemo!2026');
 await p.getByRole('button',{name:'Masuk',exact:true}).click();await ready(p);
 await p.screenshot({path:join(out,`${theme}-${width}-${tag}-dashboard-empty.png`)});
 // keyboard: tab through first 12 focusables, record visible focus
 let focusOk=0;for(let i=0;i<12;i++){await p.keyboard.press('Tab');const ok=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return false;const cs=getComputedStyle(e);return cs.outlineStyle!=='none'||cs.boxShadow!=='none';});if(ok)focusOk++;}
 await p.screenshot({path:join(out,`${theme}-${width}-${tag}-keyboard-focus.png`)});
 const help=p.locator('aside').getByRole('button',{name:/^Pusat bantuan/}).first();
 if(!await help.count()||!await help.isVisible()){const t=p.locator('button[aria-label="Navigasi"]').first();if(await t.count()&&await t.isVisible()){await t.click();await p.waitForTimeout(350);}}
 if(await help.count()&&await help.isVisible()){await help.click();await ready(p);await p.screenshot({path:join(out,`${theme}-${width}-${tag}-help-manual.png`)});}
 console.log(theme,width,tag,'focusVisible',focusOk+'/12');
 await ctx.close();
}
await browser.close();console.log('states:',out);
