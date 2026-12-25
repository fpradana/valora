"""Actual Chromium, representative static markup + actual CSS; not React E2E."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9974');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
html=(root/'scripts/fixtures/shared-ui9938.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in (375,600,768,900,1366,1680):
  page=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce');page.set_content(html)
  page.locator('main').evaluate('''e=>e.insertAdjacentHTML('beforeend',`<section class="panel"><div class="empty"><div class="iconbox">⌕</div><h3>Belum ada stok dalam perjalanan</h3><p>Tidak ada data untuk scope atau filter ini. Ubah filter untuk memeriksa posisi lainnya.</p></div></section>`)''')
  page.locator('#upload').focus();assert page.locator('.v7-dropzone').evaluate("e=>getComputedStyle(e).outlineStyle==='solid' && parseFloat(getComputedStyle(e).outlineWidth)>=2")
  page.locator('.table-wrap').focus();assert page.locator('.table-wrap').evaluate("e=>getComputedStyle(e).outlineStyle==='solid' && parseFloat(getComputedStyle(e).outlineWidth)>=2")
  stats=page.locator('.empty').evaluate('''e=>{let h=e.querySelector('h3').getBoundingClientRect(),p=e.querySelector('p').getBoundingClientRect(),i=e.querySelector('.iconbox').getBoundingClientRect();return {grid:getComputedStyle(e).display==='grid',left:getComputedStyle(e).textAlign==='left',aligned:Math.abs(h.left-p.left)<1&&i.right<h.left,height:e.getBoundingClientRect().height,noOverflow:document.documentElement.scrollWidth<=innerWidth+2}}''')
  assert stats['grid'] and stats['left'] and stats['aligned'] and stats['height']<150 and stats['noOverflow'],stats
  if width in (375,1366):page.screenshot(path=str(out/f'polish-{width}.png'),full_page=True)
  print(width,'PASS',stats,'upload and table keyboard focus visible');page.close()
 b.close()
