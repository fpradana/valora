"""Static representative wizard fixture rendered with actual CSS, not a Next/React test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9940');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
html=(root/'scripts/fixtures/wizard9940.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(375,812),(600,850),(768,900),(900,650),(1366,900),(1680,1000)]:
  page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');page.set_content(html)
  for step in range(5):
   page.evaluate('s=>renderStep(s,true)',step)
   stats=page.evaluate('''()=>{const r=e=>e.getBoundingClientRect(),overflow=e=>e.scrollWidth>e.clientWidth+2;let steps=[...document.querySelectorAll('.step')];return {page:document.documentElement.scrollWidth<=innerWidth+2,stepCols:new Set(steps.map(e=>Math.round(r(e).left))).size,active:document.querySelectorAll('[aria-current="step"]').length,panels:[...document.querySelectorAll('.v86-wizard-layout>.panel')].every(e=>!overflow(e)),editors:[...document.querySelectorAll('.v2-editor-row,.v9940-picker-toolbar,.v8-representation,.v9940-transaction-total')].every(e=>!overflow(e)),controls:[...document.querySelectorAll('#editor input:not([type=checkbox]),#editor select,#editor button,.v2-wizard-actions button')].filter(e=>r(e).height>0).every(e=>r(e).height>=44),amount:!overflow(document.querySelector('.v9940-amount'))}}''')
   assert stats['stepCols']==5 and stats['active']==1 and all(stats[k] for k in ['page','panels','editors','controls','amount']),(width,step,stats)
   if step==0:
    assert page.locator('.v9940-picker-results .table-wrap').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(width,'picker action outside visible table')
   if width in (375,1366):page.screenshot(path=str(out/f'wizard-step{step+1}-{width}.png'),full_page=True)
   print(width,height,'step',step+1,'PASS',stats)
  page.evaluate("()=>{const e=document.querySelector('.v9940-amount');e.textContent='Rp9.007.199.254.740.993';e.classList.add('v9940-amount-long')}");assert page.locator('.v9940-amount').evaluate('e=>e.scrollWidth<=e.clientWidth+2&&e.getBoundingClientRect().height<=parseFloat(getComputedStyle(e).lineHeight)+2'),(width,'long amount wrapped')
  print(width,height,'long amount PASS')
  page.evaluate('()=>renderStep(0,false)');group=page.locator('[data-field-key="customer"]');group.focus();assert group.evaluate("e=>document.activeElement===e&&document.getElementById(e.getAttribute('aria-describedby')).classList.contains('v993-field-error')")
  assert page.get_by_label('Cari nama / CIF (min. 3)').get_attribute('required') is None
  page.evaluate('window.scrollTo(0,0)')
  if width in (375,1366):page.screenshot(path=str(out/f'wizard-validation-{width}.png'),full_page=True)
  print(width,height,'selection validation PASS');page.close()
 b.close()
