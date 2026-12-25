import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(sys.argv[1]);out=root/'screens';out.mkdir(exist_ok=True);results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce')
 for f in sorted((root/'previews').glob('*.html')):
  for w in [375,1024,1366,1600]:
   page.set_viewport_size({'width':w,'height':900});page.set_content(f.read_text());r=page.evaluate('''()=>{const visible=e=>e.getClientRects().length&&e.clientWidth>0;const panels=[...document.querySelectorAll('main .panel,main .field,main .metric,main .pu-launch-card,main .au-launch-card,main .v5-report-card,main .v25-admin-tabs button,main .v9946-report-stage,main .v15-report-metric,main .pu-operation-nav button,main .au-operation-nav button,main .pu-chain-tile,main .au-chain-index>div,main .pu-rate-grid article,main .au-rate-list article,main .au-profile-group,main .pu-profile-group,main .pu-ledger-amount,main .au-ledger-amount')].filter(visible).filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]);return {pageOverflow:document.documentElement.scrollWidth>innerWidth+2,panels,inputs:[...document.querySelectorAll('main input,main select')].filter(visible).length}}''');results.append({'file':f.stem,'width':w,'pass':not r['pageOverflow'] and not r['panels'],**r});
   if w==1366:page.screenshot(path=str(out/(f.stem+'.png')),full_page=True,animations='disabled')
 page.close();b.close()
(out/'geometry.json').write_text(json.dumps(results,indent=2));print(sum(r['pass'] for r in results),'/',len(results));print(*[(r['file'],r['width'],r['pageOverflow'],r['panels']) for r in results if not r['pass']],sep='\n')
