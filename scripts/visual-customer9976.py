"""Representative customer markup with actual stylesheet, not full Next.js QA."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9942');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1];html=(root/'scripts/fixtures/customer9976.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(375,812),(600,850),(768,900),(900,650),(1366,900),(1680,1000)]:
  page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');page.set_content(html)
  for mode in ['directory','advanced','kyc','individual','identity','history']:
   page.evaluate('m=>render(m)',mode)
   stats=page.evaluate('''()=>{const r=e=>e.getBoundingClientRect(),fit=e=>e.scrollWidth<=e.clientWidth+2,visible=e=>r(e).width>0&&r(e).height>0;return {document:fit(document.documentElement),panels:[...document.querySelectorAll('main .panel')].every(fit),controls:[...document.querySelectorAll('main input,main select,main .btn,main .v9-customer-tabs button')].filter(visible).every(e=>r(e).height>=44),select:[...document.querySelectorAll('main select')].filter(visible).every(e=>parseFloat(getComputedStyle(e).paddingRight)>=36),actions:[...document.querySelectorAll('.v50-customer-actions,.v9942-customer-export,.v9942-customer-return,.v9-customer-tabs,.v4-profile-grid .kv')].every(fit),groups:[...document.querySelectorAll('.v9976-profile-section')].every(fit),bands:[...document.querySelectorAll('.v9976-customer-band')].every(e=>fit(e)&&[...e.querySelectorAll('.metric')].every(fit)),advanced:!document.querySelector('.v9942-advanced-fields')||document.querySelector('.v9942-advanced-fields').hidden===!document.querySelector('.v9942-advanced-fields input').getBoundingClientRect().width}}''')
   assert all(stats.values()),(width,mode,stats)
   if width in (375,1366):page.screenshot(path=str(out/f'{mode}-{width}.png'),full_page=True)
   print(width,height,mode,'PASS',stats)
  page.close()
 b.close()
