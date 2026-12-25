"""Representative fixture audit, not live React/Next E2E."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,json,re
p=argparse.ArgumentParser();p.add_argument('--out',required=True);args=p.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True);root=Path(__file__).resolve().parents[1]
css='\n'.join((root/'public'/f).read_text() for f in ['valora.css','valora-ux.css','valora-ui.css','valora-themes.css','valora-theme-layouts.css','valora-purity.css','valora-aura.css']);res=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for f in ['dashboard9975','customer9976','journal9941','wizard9975','admin9944','compliance9945','report9946','operational9943']:
  html=(root/'scripts/fixtures'/f'{f}.html').read_text();html=re.sub(r'<link[^>]+valora\.css[^>]*>',lambda m:'<style>'+css+'</style>',html)
  for w in [375,1366,1600]:
   page=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');page.set_content(html)
   page.evaluate('''()=>{const el=document.querySelector('.top-right');if(el){const btn=document.createElement('button');btn.type='button';btn.className='theme-settings-trigger icon-btn';btn.setAttribute('aria-label','Pengaturan tampilan');btn.innerHTML='⚙ <span>Tampilan</span>';el.prepend(btn)}}''')
   def stats():return page.evaluate('''()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,panels:[...document.querySelectorAll('.panel,.metric')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+2).length,trigger:(()=>{const e=document.querySelector('.theme-settings-trigger');return !!e&&e.scrollWidth>e.clientWidth+2})(),sidebar:getComputedStyle(document.querySelector('.sidebar')||document.body).backgroundColor,accent:getComputedStyle(document.documentElement).getPropertyValue('--green').trim()})''')
   baseline=stats()
   for theme in ['classic','purity','aura']:
    page.evaluate('(v)=>document.documentElement.dataset.valoraTheme=v',theme);s=stats();ok=(not s['overflow'] or baseline['overflow']) and s['panels']<=baseline['panels'] and not s['trigger'];res.append({'fixture':f,'width':w,'theme':theme,'pass':ok,'baseline':baseline,'measured':s});print(f,w,theme,'PASS' if ok else 'FAIL',s,flush=True)
    if f in ['dashboard9975','customer9976','wizard9975'] and w in (1366,1600):page.screenshot(path=str(out/f'{f}-{theme}-{w}.png'),full_page=False)
   page.close()
 b.close()
(out/'summary.json').write_text(json.dumps(res,indent=2));print(sum(r['pass'] for r in res),'/',len(res),'PASS');raise SystemExit(not all(r['pass'] for r in res))
