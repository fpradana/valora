from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);out=root/'screens';out.mkdir(exist_ok=True);results=[];detail=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce')
 for f in sorted((root/'previews').glob('*.html')):
  for w in [375,768,1024,1366]:
   page.set_viewport_size({'width':w,'height':900});page.set_content(f.read_text());r=page.evaluate('''()=>{const sels='.entry-root,.pu-entry,.au-entry,.pu-entry-main,.pu-entry-form,.au-entry-form,.v2-login,.field,.pu-entry-hero,.au-entry-editorial,.pu-boot,.au-boot,.pu-directory-loading,.au-directory-loading';const overflow=[...document.querySelectorAll(sels)].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]);const form=[...document.querySelectorAll('form input')].filter(e=>e.getClientRects().length).map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}));return {overflow,pageOverflow:document.documentElement.scrollWidth>innerWidth+2,form}}''');ok=not r['pageOverflow'] and not r['overflow'] and all(x['width']>=100 and x['height']>=30 for x in r['form']);results.append({'file':f.stem,'width':w,'pass':ok,**r})
   if w==1366 or (w==375 and f.stem.startswith('login-') and 'error' not in f.stem and 'busy' not in f.stem):page.screenshot(path=str(out/(f.stem+('-375' if w==375 else '')+'.png')),full_page=True,animations='disabled')
  r=page.evaluate('''()=>{const choice=[...document.querySelectorAll('.entry-choice button')], busy=document.querySelector('form button[type=submit]')?.disabled||false;return {choice:choice.length,selected:choice.filter(x=>x.getAttribute('aria-pressed')==='true').length,disabled:choice.filter(x=>x.disabled).length,form:!!document.querySelector('form'),busy,fieldError:!!document.querySelector('input[aria-invalid=true]'),status:!!document.querySelector('[role=status]'),skeleton:!!document.querySelector('.pu-loading-rows,.au-loading-rows'),motion:[...document.querySelectorAll('.pu-boot-progress,.pu-loading-tile,.au-boot-orb,.au-boot-progress i,.au-loading-orb')].map(e=>getComputedStyle(e).animationName),text:document.body.innerText.includes('Daftar sebelumnya belum berubah.')}}''');checks=[]
  if r['form']:checks+=[r['choice']==3,r['selected']==1,r['disabled']==(3 if r['busy'] else 0)]
  if f.stem.startswith('mfa-error'):checks+=[r['fieldError']]
  if f.stem.startswith('boot-'):checks+=[r['status']]
  if f.stem.startswith('loading-existing'):checks+=[r['status'],r['text'],not r['skeleton']]
  if f.stem.startswith('loading-empty'):checks+=[r['status'],not r['text'],r['skeleton']==(not f.stem.endswith('classic'))]
  if r['motion']:checks+=[all(x=='none' for x in r['motion'])]
  if checks:detail.append({'file':f.stem,'checks':checks,'pass':all(checks),**r})
 b.close()
(root/'geometry.json').write_text(json.dumps(results,indent=2));(root/'detail.json').write_text(json.dumps(detail,indent=2));print('Geometry',sum(x['pass'] for x in results),'/',len(results));print('Detail',sum(sum(x['checks']) for x in detail),'/',sum(len(x['checks']) for x in detail));print('FAIL',[(x['file'],x['width'],x['overflow'],x['pageOverflow']) for x in results if not x['pass']],[(x['file'],x['checks']) for x in detail if not x['pass']]);sys.exit(int(not all(x['pass'] for x in results+detail)))
