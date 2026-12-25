import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);out=root/'screens';out.mkdir(exist_ok=True);results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce')
 for f in sorted((root/'previews').glob('*.html')):
  widths=[375,768] if f.stem.endswith('-mobile') else [1366,1600] if f.stem.endswith('-collapsed') else [375,1024,1366,1600]
  for w in widths:
   page.set_viewport_size({'width':w,'height':900});page.set_content(f.read_text());
   if f.stem.startswith('selector-'):page.evaluate("document.querySelector('dialog').showModal()")
   r=page.evaluate('''()=>{const visible=e=>e.getClientRects().length&&e.clientWidth>0&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().right>0;const scope=[...document.querySelectorAll('.sidebar[data-shell-edition],.sidebar[data-shell-edition] .nav button,.sidebar[data-shell-edition] .account,.sidebar[data-shell-edition] .v6-menu-search,.topbar,.top-right,.theme-choice,.theme-choice-copy')].filter(visible);const bad=scope.filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]);const side=document.querySelector('.sidebar[data-shell-edition]');const active=side?.querySelector('.nav button.active');const activeStyle=active&&getComputedStyle(active);return {pageOverflow:document.documentElement.scrollWidth>innerWidth+2,bad,activeColor:activeStyle?.color,activeBackground:activeStyle?.backgroundColor,sideWidth:side?.getBoundingClientRect().width,visibleControls:scope.length}}''');results.append({'file':f.stem,'width':w,'pass':not r['pageOverflow'] and not r['bad'] and (not f.stem.startswith('selector-') or r['visibleControls']>=6),**r});
   if w==1366 or (w==375 and f.stem.endswith('-mobile')):page.screenshot(path=str(out/(f.stem+'.png')),full_page=not (f.stem.endswith('-mobile') or f.stem.startswith('selector-')),animations='disabled')
 b.close()
(out/'geometry.json').write_text(json.dumps(results,indent=2));print(sum(r['pass'] for r in results),'/',len(results));print(*[(r['file'],r['width'],r['pageOverflow'],r['bad']) for r in results if not r['pass']],sep='\n')
