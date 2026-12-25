import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True);results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce')
 for f in sorted(root.glob('*.html')):
  for w in [375,1024,1366,1600]:
   page.set_viewport_size({'width':w,'height':900});page.set_content(f.read_text(),wait_until='domcontentloaded');
   if f.stem.startswith(('drawer','dialog')):page.locator('dialog').evaluate('(d)=>d.showModal()')
   r=page.evaluate('''()=>{const d=document.querySelector('dialog[open]'),scope=d||document.querySelector('main');const visible=e=>e.getClientRects().length&&e.clientWidth>0;const sels='.panel,.v9940-progress,.step,.v9940-transaction-total,.v9975-wizard-footer,.field,.v2-editor-row,.v86-dialog-head';const panels=[...scope.querySelectorAll(sels)].filter(visible).filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]);const controls=[...scope.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea')].filter(visible).filter(e=>e.clientWidth<80).map(e=>[e.getAttribute('data-field-key'),e.clientWidth]);const steps=[...scope.querySelectorAll('[role=listitem]')].filter(visible);return {pageOverflow:document.documentElement.scrollWidth>innerWidth+2,panels,controls,steps:steps.length,active:scope.querySelectorAll('[aria-current=step]').length,dialog:d?{width:Math.round(d.getBoundingClientRect().width),title:!!document.getElementById(d.getAttribute('aria-labelledby'))}:null}}''');ok=not r['pageOverflow'] and not r['panels'] and not r['controls'] and (r['dialog']['title'] if r['dialog'] else r['steps']==5 and r['active']==1);results.append({'file':f.stem,'width':w,'pass':ok,**r})
   if w==1366 or (w==1600 and f.stem=='wizard-BNS-1-aura'):page.screenshot(path=str(out/(f.stem+'-'+str(w)+'.png')),full_page=True,animations='disabled')
 page.close();b.close()
(out/'geometry.json').write_text(json.dumps(results,indent=2));print(sum(r['pass'] for r in results),'/',len(results));print(*[(r['file'],r['width'],r['panels'],r['controls'],r['pageOverflow']) for r in results if not r['pass']],sep='\n')
