import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);out=Path(sys.argv[2]);checks=[]
def record(name,width,ok,detail):checks.append(dict(check=name,width=width,passed=bool(ok),detail=detail))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page()
 for width in [375,1024,1366,1600]:
  page.set_viewport_size(dict(width=width,height=900))
  page.set_content((root/'wizard-BNS-1-purity.html').read_text());colors=page.evaluate('''()=>[...document.querySelectorAll('.pu-total18 .v9940-amount,.pu-total18 small,.pu-total18 .v9940-total-caption')].map(e=>getComputedStyle(e).color)''');record('Purity light foreground on dark card',width,colors==['rgb(198, 219, 232)','rgb(255, 255, 255)','rgb(209, 220, 234)'],colors)
  page.set_content((root/'wizard-BNS-1-aura.html').read_text());status=page.evaluate('''()=>[...document.querySelectorAll('.au-wizard>.au-panel:last-child .au-kv')].map(e=>({direction:getComputedStyle(e).flexDirection,height:Math.round(e.getBoundingClientRect().height)}))''');record('Aura compact status rows',width,len(status)==6 and all(x['direction']=='row' and x['height']<=80 for x in status),status)
  for theme in ['purity','aura']:
   page.set_content((root/f'dialog-{theme}.html').read_text());page.locator('dialog').evaluate('(d)=>d.showModal()');r=page.evaluate('''()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return {fieldGap:q('dialog .field').top-q('dialog .kv').bottom,buttonGap:q('dialog > .btn:last-child').top-q('dialog .field').bottom,errorDisplay:getComputedStyle(document.querySelector('dialog .v993-field-error')).display}}''');record(f'{theme} modal field & action spacing',width,r['fieldGap']>=14 and r['buttonGap']>=14 and (theme!='aura' or r['errorDisplay']=='flex'),r)
 b.close()
out.write_text(json.dumps(checks,indent=2));print(sum(c['passed'] for c in checks),'/',len(checks));print(*[c for c in checks if not c['passed']],sep='\n')
