// CP108 evidence harness: theme x viewport x role matrix against a loopback
// synthetic server. Measures overflow, computed text contrast (WCAG luminance),
// sub-12px text, touch-target size, focus visibility; saves separate labelled
// screenshots. Evidence only — scoring stays a human/rubric judgment.
import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const url=process.env.VALORA_CP108_URL||'http://127.0.0.1:3100';
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))throw Error('Loopback sandbox only');
const out=process.env.VALORA_CP108_OUT||join('QA_CP108',new Date().toISOString().replace(/[:.]/g,'-'));
mkdirSync(out,{recursive:true});
const themes=(process.env.VALORA_CP108_THEMES||'classic,purity,aura').split(',');
const viewports=[375,768,1024,1366,1600];
const roles=[['teller-01','maker'],['manager-01','checker'],['admin-01','admin'],['owner-01','restricted']];
const screens=[['Ringkasan','dashboard'],['Jurnal transaksi','journal'],['Inventaris','stock'],['Pusat bantuan','help']];
const results=[],errors=[];
const browser=await chromium.launch({headless:true,
 ...(process.env.VALORA_CP108_CHROMIUM?{executablePath:process.env.VALORA_CP108_CHROMIUM}:{})});
const waitReady=async p=>{await p.locator('main[aria-busy="false"]').waitFor({timeout:25000});await p.evaluate(()=>document.fonts.ready);};
for(const [user,role] of roles){
 for(const theme of themes){
  for(const width of viewports){
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   const p=await ctx.newPage();
   p.on('pageerror',e=>errors.push({user,theme,width,error:e.message}));
   try{
    await p.goto(url);
    await p.evaluate(([u,t])=>{
      localStorage.setItem('valora.appearance.entry.v1',t);
      localStorage.setItem('valora.appearance.v1:demo:'+u,t);
    },[user,theme]);
    await p.reload();
    await p.getByLabel('Username',{exact:true}).fill(user);
    await p.getByLabel('Kata sandi',{exact:true}).fill(process.env.VALORA_CP108_PASSWORD||'ValoraDemo!2026');
    await p.getByRole('button',{name:'Masuk',exact:true}).click();
    await waitReady(p);
    for(const [menu,screen] of screens){
     const item=p.locator('aside').getByRole('button',{name:new RegExp('^'+menu+'(?:$|\\s)')}).first();
     if(!await item.count()||!await item.isVisible()){
      const toggle=p.locator('button[aria-label="Navigasi"]').first();
      if(await toggle.count()&&await toggle.isVisible()){await toggle.click();await p.waitForTimeout(350);}
     }
     if(!await item.count()||!await item.isVisible()){results.push({user,role,theme,width,screen,status:'NOT_VISIBLE'});continue;}
     await item.click();await waitReady(p);
     const m=await p.evaluate(()=>{
      const lum=([r,g,b])=>{const f=c=>{c/=255;return c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4};
        return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);};
      const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;
        const parts=m[1].split(',').map(Number);return parts.length===4&&parts[3]===0?null:parts.slice(0,3);};
      const bgOf=el=>{let n=el;while(n){const cs=getComputedStyle(n);
        if(cs.backgroundImage&&cs.backgroundImage!=='none')return null; // gradient/image: manual review
        const bg=parse(cs.backgroundColor);
        if(bg)return bg;n=n.parentElement;}return [255,255,255];};
      let sub12=0,contrastFails=[],smallTargets=0,textEls=0;const sub12Sample=[];const smallSample=[];
      for(const el of document.querySelectorAll('main *')){
       if(!el.getClientRects().length)continue;
       const cs=getComputedStyle(el);
       const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
       if(own&&cs.visibility!=='hidden'&&cs.display!=='none'){
        textEls++;
        const fs=parseFloat(cs.fontSize);
        if(fs<12){sub12++;if(sub12Sample.length<40)sub12Sample.push(el.tagName+'.'+(el.className||'')+' '+fs);}
        const fg=parse(cs.color);
        const bg=bgOf(el);if(fg&&bg){const ratio=(Math.max(lum(fg),lum(bg))+0.05)/(Math.min(lum(fg),lum(bg))+0.05);
         const need=fs>=24||(fs>=18.66&&parseInt(cs.fontWeight)>=700)?3:4.5;
         if(ratio<need&&contrastFails.length<8)contrastFails.push(
          {text:el.textContent.trim().slice(0,40),ratio:+ratio.toFixed(2),need,fontSize:fs});}
       }
       if(el.matches('button,a,input,select,textarea,[role="button"]')){
        const r=el.getBoundingClientRect();
        if(r.width>0&&r.height>0&&r.height<40&&innerWidth<=768)smallTargets++;if(smallSample.length<20)smallSample.push(el.tagName+'.'+(el.className||'')+' '+Math.round(r.height)+' '+(el.textContent||'').trim().slice(0,20));
       }
      }
      return {overflow:document.documentElement.scrollWidth-innerWidth,
       theme:document.documentElement.dataset.valoraTheme,
       sub12,sub12Sample,smallSample,textEls,contrastFails,smallTargets,
       heading:document.querySelector('main h1')?.textContent||''};
     });
     await p.screenshot({path:join(out,`${theme}-${width}-${role}-${screen}.png`)});
     results.push({user,role,theme,width,screen,
      status:(m.overflow<=2&&m.contrastFails.length===0)?'PASS':'FAIL',...m});
    }
    // Focus visibility: tab from body, first focused element must show outline/shadow.
    await p.keyboard.press('Tab');await p.keyboard.press('Tab');
    const focus=await p.evaluate(()=>{const el=document.activeElement;
      if(!el||el===document.body)return {focused:false};
      const cs=getComputedStyle(el);
      return {focused:true,tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,40),
       outline:cs.outlineStyle+' '+cs.outlineWidth,shadow:cs.boxShadow!=='none'};});
    results.push({user,role,theme,width,screen:'focus-tab',status:focus.focused&&(focus.shadow||!focus.outline.startsWith('none'))?'PASS':'FAIL',focus});
   }catch(e){results.push({user,role,theme,width,status:'FAIL',error:e.message.slice(0,300)});}
   await ctx.close();
  }
 }
}
await browser.close();
const summary={};
for(const t of themes){const r=results.filter(x=>x.theme===t);
 summary[t]={cells:r.length,pass:r.filter(x=>x.status==='PASS').length,
  fail:r.filter(x=>x.status==='FAIL').length,notVisible:r.filter(x=>x.status==='NOT_VISIBLE').length,
  maxOverflow:Math.max(0,...r.map(x=>x.overflow||0)),
  contrastFailCells:r.filter(x=>x.contrastFails?.length).length,
  sub12Total:r.reduce((a,x)=>a+(x.sub12||0),0),
  smallTargetsTotal:r.reduce((a,x)=>a+(x.smallTargets||0),0)};}
writeFileSync(join(out,'results.json'),JSON.stringify({url,summary,results,errors},null,2));
console.log('CP108 evidence:',out);console.log(JSON.stringify(summary,null,2));
console.log('page errors:',errors.length);
if(errors.length||results.some(x=>x.status==='FAIL'))process.exitCode=1;
