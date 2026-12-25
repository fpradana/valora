"""Representative static HTML with real application CSS. Not Next/React E2E."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9938');args=p.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
html=(root/'scripts/fixtures/shared-ui9938.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in (375,600,768,900,1366,1680):
  page=b.new_page(viewport={'width':width,'height':1000},reduced_motion='reduce');page.set_content(html)
  stats=page.evaluate('''()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(),c=s=>getComputedStyle(q(s));return {overflow:document.documentElement.scrollWidth>innerWidth+2,drop:r('.v7-dropzone').width,area:r('.v9938-upload').width,height:r('.v7-dropzone').height,checkbox:r('#consent').width,hit:r('.v993-check').height,select:r('.toolbar select').height,caret:parseFloat(c('.toolbar select').paddingRight),header:c('h1').fontFamily,table:c('th').backgroundColor,secondary:c('.v2-main .btn.secondary').backgroundColor,actions:c('.v11-upload-actions').justifyContent}}''')
  assert not stats['overflow'] and abs(stats['drop']-stats['area'])<2,stats
  assert stats['height']<152 and stats['checkbox']==18 and stats['hit']>=44 and stats['select']>=44 and stats['caret']>=40,stats
  assert 'system-ui' in stats['header'] and stats['table']=='rgb(240, 243, 241)' and stats['secondary']=='rgb(255, 255, 255)' and stats['actions']=='flex-end',stats
  if width==375:
   assert page.locator('.table-wrap').evaluate('e=>e.scrollWidth>e.clientWidth')
   assert page.locator('tbody td').first.evaluate('e=>e.getBoundingClientRect().width>=116')
  assert page.locator('tbody .badge').first.evaluate('e=>getComputedStyle(e).whiteSpace')=='nowrap'
  page.locator('#consent').focus();page.keyboard.press('Space');assert page.locator('#consent').is_checked();page.keyboard.press('Space')
  if width in (375,1366):page.screenshot(path=str(out/f'shared-ui-{width}.png'),full_page=True)
  page.locator('#upload').set_input_files({'name':'DEMO-'+('panjang-'*28)+'.csv','mimeType':'text/csv','buffer':b'x,y\n1,2'})
  assert page.locator('.v9938-upload-action').inner_text()=='Ganti file';assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  page.locator('#upload').evaluate("e=>e.setAttribute('aria-invalid','true')");assert page.locator('.v7-dropzone').evaluate("e=>getComputedStyle(e).borderTopColor")=='rgb(161, 57, 57)'
  page.locator('#upload').evaluate("e=>{e.disabled=true;e.closest('label').setAttribute('aria-disabled','true')}");assert page.locator('#upload').is_disabled()
  page.locator('.v9938-upload').evaluate("e=>{e.style.maxWidth='320px'}")
  assert page.locator('.v7-dropzone').evaluate('e=>e.scrollWidth<=e.clientWidth+2')
  print(width,'PASS',stats, 'long filename, keyboard checkbox, invalid border and disabled state')
  page.close()
 b.close()
