"""Representative fixtures with real stylesheet; not a Next.js browser test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os
p=argparse.ArgumentParser();p.add_argument('--out',default='fixture9979');args=p.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
css=(root/'public/valora.css').read_text()
fixtures={
 'admin':('admin9944.html',['accounts','org','master','config','invoice','documents','legal']),
 'compliance':('compliance9945.html',['screenings','watchlist','cases','rules','kyc'])
}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(375,812),(600,850),(768,900),(900,650),(1366,900),(1680,1000)]:
  for group,(file,modes) in fixtures.items():
   html=(root/'scripts/fixtures'/file).read_text().replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+css+'</style>')
   html=html.replace("'v9944-admin-metrics'","'v9944-admin-metrics v9979-governance-band'").replace("'v9945-compliance-metrics'","'v9945-compliance-metrics v9979-governance-band'")
   page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');page.set_content(html)
   for mode in modes:
    page.evaluate('m=>render(m)',mode)
    if group=='admin' and mode in ['accounts','org','master','documents']:
     page.evaluate('''m=>{const el=document.querySelector('.v9944-admin-filter');const section=document.createElement('section');section.className='v9979-filter-section';el.before(section);section.append(el);const p=document.createElement('p');p.className='v9979-filter-context';p.setAttribute('role','status');p.textContent=({accounts:'2 dari 7 pengguna',org:'1 dari 2 cabang · 1 dari 3 loket',master:'1 dari 8 pecahan / grade',documents:'2 dari 2 jenis dokumen'})[m];section.append(p)}''',mode)
    stats=page.evaluate('''()=>{const r=e=>e.getBoundingClientRect(),fit=e=>e.scrollWidth<=e.clientWidth+2,visible=e=>r(e).width>0&&r(e).height>0;return {document:fit(document.documentElement),panels:[...document.querySelectorAll('main .panel')].every(fit),controls:[...document.querySelectorAll('main input:not([type=checkbox]),main select,main .btn,main .v25-admin-tabs button,main .v9945-compliance-tabs button')].filter(visible).every(e=>r(e).height>=44),select:[...document.querySelectorAll('main select')].filter(visible).every(e=>parseFloat(getComputedStyle(e).paddingRight)>=36),metrics:[...document.querySelectorAll('main .metric strong')].every(fit),band:document.querySelectorAll('.v9979-governance-band').length===1,icons:[...document.querySelectorAll('.v9979-governance-band .iconbox')].every(e=>getComputedStyle(e).display==='none'),context:[...document.querySelectorAll('.v9979-filter-context')].every(fit)}}''')
    assert all(stats.values()),(width,mode,stats)
    if width in (375,1366):page.screenshot(path=str(out/f'{mode}-{width}.png'),full_page=True)
    print(width,height,mode,'PASS',stats,flush=True)
   # audit-specific fixture uses the real audit toolbar/context classes.
   if group=='admin':
    page.evaluate('''()=>{document.querySelector('#main').innerHTML='<div class="heading"><h1>Jejak audit</h1></div><section class="panel"><div class="panel-head"><h2>Event tercatat</h2></div><div class="toolbar v25-audit-toolbar"><label class="field"><span>Cari event / aktor / unit</span><input value="operator baru"></label><button class="btn secondary">Reset</button><button class="btn">Cari audit</button></div><p class="v9979-filter-context">Pencarian diterapkan: pengguna sebelumnya · 0 event · Perubahan pencarian belum diterapkan.</p></section>'}''')
    stats=page.evaluate('''()=>({document:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2,context:document.querySelector('.v9979-filter-context').scrollWidth<=document.querySelector('.v9979-filter-context').clientWidth+2,controls:[...document.querySelectorAll('main input,main button')].every(e=>e.getBoundingClientRect().height>=44)})''')
    assert all(stats.values()),(width,'audit',stats)
    if width in (375,1366):page.screenshot(path=str(out/f'audit-{width}.png'),full_page=True)
    print(width,height,'audit','PASS',stats,flush=True)
   page.close()
 b.close()
