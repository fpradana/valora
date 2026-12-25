"""Real stylesheet + representative HTML; not an application/React test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9939');args=p.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
html=(root/'scripts/fixtures/dashboard9939.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(375,812),(600,850),(768,900),(900,650),(1366,650),(1366,900),(1680,1000)]:
  page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');page.set_content(html)
  stats=page.evaluate('''()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(),c=s=>getComputedStyle(q(s));return {overflow:document.documentElement.scrollWidth>innerWidth+2,metricOverflow:[...document.querySelectorAll('.metric')].some(e=>e.scrollWidth>e.clientWidth+2),cardOverflow:[...document.querySelectorAll('.exchange-card')].some(e=>e.scrollWidth>e.clientWidth+2),cardBg:c('.exchange-card').backgroundColor,cardGradient:c('.exchange-card').backgroundImage,header:r('.topbar').height,sidebar:c('.sidebar').display,helpBottom:r('.v2-side-help').bottom,accountBottom:r('.account').bottom,menuHeight:r('.nav').height}}''')
  assert not stats['overflow'] and not stats['metricOverflow'] and not stats['cardOverflow'],(width,stats)
  assert stats['cardBg']=='rgb(255, 255, 255)' and stats['cardGradient']=='none' and stats['header']==60,(width,stats)
  if width in (375,1366) and height in (812,900):page.screenshot(path=str(out/f'dashboard-{width}.png'),full_page=True)
  if width<=1100:
   page.locator('.sidebar').evaluate("e=>e.classList.add('v2-mobile-open')")
   assert page.locator('.sidebar').is_visible() and page.locator('.v83-nav-close').is_visible() and page.locator('.topbar button.avatar').is_visible()
   assert page.locator('.nav button').first.evaluate('e=>e.getBoundingClientRect().height>=44')
   if width==375:page.screenshot(path=str(out/'navigation-375.png'))
  elif width>=1101:
   assert stats['accountBottom']<=height and stats['helpBottom']<=height and stats['menuHeight']>100,(width,stats)
   page.locator('.app-shell').evaluate("e=>e.classList.add('v9-collapsed')")
   assert page.locator('.v2-side-help').is_visible() and not page.locator('.v6-menu-search').is_visible()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   if height==900:page.screenshot(path=str(out/'navigation-collapsed-1366.png'))
  page.close();print(width,height,'PASS',stats)
 for width in (375,1366):
  page=b.new_page(viewport={'width':width,'height':900});page.set_content(html)
  page.locator('.v7-primary .panel').evaluate("""e=>{e.innerHTML='<div class="panel-head v2-panel-head"><div><h2>Antrean kepatuhan</h2><p>Review manual · bukan keputusan AML resmi</p></div></div><div class="v7-queue">'+[['Transaksi menunggu',10],['Pengkinian KYC',5],['Case AML terbuka',2]].map(([l,v])=>`<button class="v7-queue-item"><span>${l}</span><strong>${v}</strong><span class="v9939-queue-arrow">→</span></button>`).join('')+'</div>'}""")
  assert page.locator('.v7-queue-item').count()==3
  assert page.locator('.v7-queue-item').first.evaluate("e=>getComputedStyle(e).backgroundImage==='none' && e.getBoundingClientRect().height>=48")
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
  assert page.locator('.v7-queue-item').evaluate_all("es=>es.every(e=>e.scrollWidth<=e.clientWidth+2)")
  page.screenshot(path=str(out/f'queue-{width}.png'),full_page=False);page.close();print('Queue',width,'PASS')
 b.close()
