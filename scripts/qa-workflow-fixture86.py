"""CSS/HTML component fixture, not Next.js application QA."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
css=(root/'public/valora.css').read_text(encoding='utf-8')
fixture=(root/'scripts/fixtures/workflow86.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+css+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
 for width in [375,768,900,1366,1680]:
  page=b.new_page(viewport={'width':width,'height':768});page.set_content(fixture)
  result=page.evaluate('''()=>{const box=e=>e.getBoundingClientRect(), overflow=e=>e.scrollWidth>e.clientWidth+1;const steps=[...document.querySelectorAll('.step')], metrics=[...document.querySelectorAll('.metric')];return {page:document.documentElement.scrollWidth>innerWidth+1,steps:steps.every(e=>!overflow(e)),stepCols:new Set(steps.map(e=>Math.round(box(e).left))).size,metrics:metrics.every(e=>{const t=e.querySelector('strong');return !overflow(t)&&box(t).right<=box(e).right&&box(t).left>=box(e).left}),metricCols:new Set(metrics.map(e=>Math.round(box(e).left))).size,editor:[...document.querySelectorAll('.v2-editor-row')].every(e=>!overflow(e)),targets:[...document.querySelectorAll('.v9-period button,.v2-editor-row input,.v2-editor-row select,.v2-editor-row button,.v2-wizard-actions button')].every(e=>box(e).height>=44),summary:!overflow(document.querySelector('.total'))};}''')
  assert not result['page'] and all(result[k] for k in ['steps','metrics','editor','targets','summary']), (width,result)
  assert result['stepCols']==(2 if width<=600 else 5),(width,result)
  assert result['metricCols']==(1 if width<=600 else 2 if width<=1150 else 4),(width,result)
  page.locator('#open').click()
  dialog=page.locator('#dialog'); assert dialog.is_visible()
  head=dialog.locator('.v86-dialog-head'); footer=dialog.locator('form > .actions')
  result2=page.evaluate('''()=>{const h=document.querySelector('.v86-dialog-head').getBoundingClientRect(),d=document.querySelector('#dialog').getBoundingClientRect(), f=document.querySelector('#form>.actions').getBoundingClientRect();const buttons=[...document.querySelectorAll('#dialog th button')];return {contained:d.left>=0&&d.right<=innerWidth&&d.top>=0&&d.bottom<=innerHeight,header:h.top>=d.top&&h.bottom<=d.bottom,footer:f.top>=d.top&&f.bottom<=d.bottom+1,sort:buttons.every(b=>{let a=b.getBoundingClientRect(),c=b.parentElement.getBoundingClientRect();return a.height>=44&&Math.abs(a.width-c.width)<2&&Math.abs(a.height-c.height)<2})};}''')
  assert all(result2.values()),(width,result2)
  # Native focus scrolling with sticky header/footer. Scroll target into the safe area as browser does on tab navigation.
  page.locator('#field16').focus();page.locator('#field16').evaluate('(e)=>e.scrollIntoView({block:"nearest"})')
  safe=page.evaluate('''()=>{let r=document.querySelector('#field16').getBoundingClientRect(),h=document.querySelector('.v86-dialog-head').getBoundingClientRect(),f=document.querySelector('#form>.actions').getBoundingClientRect();return r.top>=h.bottom-1&&r.bottom<=f.top+1;}''')
  assert safe,(width,'field obscured')
  print(f"PASS {width}px: {result['metricCols']} KPI columns, {result['stepCols']} step columns, no horizontal overflow, 44px controls, dialog bounds/sticky actions and full-header sort, focus safe area")
  if os.environ.get('VALORA_FIXTURE_SCREENSHOT_DIR'):
   dest=Path(os.environ['VALORA_FIXTURE_SCREENSHOT_DIR']);dest.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(dest/f'modal86-{width}.png'));dialog.evaluate('(e)=>e.close()');page.screenshot(path=str(dest/f'workflow86-{width}.png'),full_page=True)
  page.close()
 b.close()
