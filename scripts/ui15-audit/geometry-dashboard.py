import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(sys.argv[1])/'previews';out=Path(sys.argv[1])/'screens';out.mkdir(exist_ok=True);results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(reduced_motion='reduce')
 for f in sorted(p.glob('*.html')):
  for w in [375,1024,1366,1600]:
   page.set_viewport_size({'width':w,'height':900});page.set_content(f.read_text());s=page.evaluate('''()=>{const vis=e=>e.getClientRects().length&&e.clientWidth>0;let r=[...document.querySelectorAll('.pd-metric,.ad-metric,.ad-focus,.pd-exchange-button,.ad-exchange-options button,.pd-status,.ad-market,.ad-status,.panel')].filter(vis).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]);let metrics=[...document.querySelectorAll('.pd-metric,.ad-metric,.ad-focus')].map(e=>({class:e.className,padding:getComputedStyle(e).padding,height:Math.round(e.getBoundingClientRect().height),width:Math.round(e.getBoundingClientRect().width)}));return {overflow:document.documentElement.scrollWidth>innerWidth+2,panels:r,metrics,mainWidth:document.querySelector('main').clientWidth,layout:document.querySelector('[data-dashboard-layout]')?.dataset.dashboardLayout||'classic'}}'''); results.append({'file':f.stem,'width':w,'pass':not s['overflow'] and not s['panels'],**s})
   if 'rich' in f.stem and w==1366:page.screenshot(path=str(out/(f.stem+'.png')),animations='disabled')
   if 'teller-rich' in f.stem and w in [375,1600]:page.screenshot(path=str(out/(f.stem+f'-{w}.png')),full_page=True,animations='disabled')
 page.close();b.close()
(out/'geometry.json').write_text(json.dumps(results,indent=2));print(sum(r['pass'] for r in results),'/',len(results));print(*[(r['file'],r['width'],r['overflow'],r['panels']) for r in results if not r['pass']],sep='\n')
