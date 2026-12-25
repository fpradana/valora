"""Representative HTML/CSS browser fixtures; not a full Next.js acceptance run."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9978');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1];html=(root/'scripts/fixtures/analytics9978.html').read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+(root/'public/valora.css').read_text()+'</style>')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(375,812),(600,850),(768,900),(900,650),(1366,900),(1680,1000)]:
  page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');page.set_content(html)
  for mode in ['idle','preview','snapshot','underlying','search','collapsed','monitor','zero','long']:
   page.evaluate('m=>["monitor","zero","long"].includes(m)?renderMonitoring(m):render(m)',mode)
   stats=page.evaluate('''()=>{const r=e=>e.getBoundingClientRect(),fit=e=>e.scrollWidth<=e.clientWidth+2,visible=e=>r(e).width>0&&r(e).height>0;return {document:fit(document.documentElement),panels:[...document.querySelectorAll('main .panel')].every(fit),controls:[...document.querySelectorAll('main input,main select,main .btn,main .v5-report-card')].filter(visible).every(e=>r(e).height>=44),select:[...document.querySelectorAll('main select')].filter(visible).every(e=>parseFloat(getComputedStyle(e).paddingRight)>=36),metrics:[...document.querySelectorAll('main .v15-report-metric strong,main .v9978-monitor-band .metric strong')].every(fit),parameters:[...document.querySelectorAll('.v9978-applied,.v9978-applied dd')].every(fit),charts:[...document.querySelectorAll('.v78-trend-scroll')].every(e=>e.tabIndex===0&&e.clientWidth>0)}}''')
   if mode in ['monitor','zero','long']:
    bars=page.locator('.v9978-count-plot .v78-trend-bar'); h=[bars.nth(i).bounding_box()['height'] for i in range(3)]; stats['count_proportions']=h==([0,0,0] if mode=='zero' else [120,60,0]);
    stacks=page.locator('.v98-trend-stack'); h2=stacks.first.evaluate('(e)=>[...e.children].reduce((a,x)=>a+x.getBoundingClientRect().height,0)');stats['nominal_peak']=h2==(0 if mode=='zero' else 120)
    stats['day_count']=bars.count()==(366 if mode=='long' else 7)
    if mode=='long':stats['local_scroll']=page.locator('.v78-trend-scroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
    page.locator('.v78-trend-scroll').first.focus();stats['focus']=page.locator('.v78-trend-scroll').first.evaluate('(e)=>document.activeElement===e')
   print(width,height,mode,'PASS' if all(stats.values()) else 'FAIL',stats,flush=True)
   assert all(stats.values()),(width,mode,stats)
   if width in (375,1366) and mode in ('preview','snapshot','monitor','zero'):
    page.evaluate('()=>{document.activeElement?.blur();window.scrollTo(0,0)}');page.screenshot(path=str(out/f'{mode}-{width}.png'),full_page=True)
  page.close()
 b.close()
