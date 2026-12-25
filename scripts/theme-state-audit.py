"""Measure theme geometry across real source-derived fixture states (not Next runtime)."""
import json,re,argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--out',required=True);p.add_argument('--only');args=p.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[1]
css='\n'.join((root/'public'/f).read_text() for f in ['valora.css','valora-ux.css','valora-ui.css','valora-themes.css','valora-theme-layouts.css','valora-purity.css','valora-aura.css'])
fixtures={'dashboard9975':[None],'customer9976':['directory','advanced','kyc','individual','identity','history'],'journal9941':['journal','archive','review','detail'],'wizard9975':[(i,v) for i in range(5) for v in [True,False]],'admin9944':['accounts','org','master','config','invoice','documents','legal'],'compliance9945':['screenings','watchlist','cases','rules','kyc'],'report9946':['idle','preview','snapshot','underlying','search','collapsed'],'operational9943':['stock-position','stock-opening','stock-count','stock-transfer','stock-history','cash-position','cash-movements','cash-shifts','cash-reconciliation','cash-pending']}
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for f,modes in fixtures.items():
  if args.only and f!=args.only:continue
  html=re.sub(r'<link[^>]+valora\.css[^>]*>',lambda _: '<style>'+css+'</style>',(root/'scripts/fixtures'/f'{f}.html').read_text())
  for w in [375,1024,1366,1600]:
   page=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');page.set_content(html)
   for mode in modes:
    if isinstance(mode,tuple):page.evaluate('([s,v])=>renderStep(s,v)',list(mode))
    elif mode is not None:page.evaluate('m=>render(m)',mode)
    def stats():return page.evaluate('''()=>{const visible=e=>e.getClientRects().length&&e.clientWidth>0;const box=e=>{if(!e)return null;const s=getComputedStyle(e);return {padding:s.padding,gap:s.gap,margin:s.margin,radius:s.borderRadius,height:Math.round(e.getBoundingClientRect().height)}};return {overflow:document.documentElement.scrollWidth>innerWidth+2,panels:[...document.querySelectorAll('.panel,.metric')].filter(e=>visible(e)&&e.scrollWidth>e.clientWidth+2).length,main:box(document.querySelector('.v2-main')),panel:box(document.querySelector('.panel')),heading:box(document.querySelector('.heading')),toolbar:box(document.querySelector('.toolbar')),field:box(document.querySelector('.field')),tableCell:box(document.querySelector('td')),metric:box(document.querySelector('.metric'))}}''')
    page.evaluate('document.documentElement.dataset.valoraTheme="classic"');base=stats()
    for theme in ['classic','purity','aura']:
     page.evaluate('(t)=>document.documentElement.dataset.valoraTheme=t',theme);s=stats();ok=(not s['overflow'] or base['overflow']) and s['panels']<=base['panels'];rows.append({'fixture':f,'state':mode,'width':w,'theme':theme,'pass':ok,'baseline':base,'measured':s})
     if w==1366 and (theme!='classic' or mode is None):
      slug=str(mode).replace(' ','').replace('(','').replace(')','').replace(',','-')
      page.screenshot(path=str(out/f'{f}-{slug}-{theme}-{w}.png'),full_page=True,animations='disabled')
   page.close()
  print(f,len(modes),'states',sum(not r['pass'] for r in rows if r['fixture']==f),'new overflow regressions',flush=True)
 b.close()
(out/'summary.json').write_text(json.dumps(rows,indent=2));print(sum(r['pass'] for r in rows),'/',len(rows),'PASS',flush=True)
for r in rows:
 if not r['pass']: print('FAIL',r['fixture'],r['state'],r['width'],r['theme'],r['baseline']['overflow'],r['baseline']['panels'],r['measured']['overflow'],r['measured']['panels'])
raise SystemExit(not all(r['pass'] for r in rows))
