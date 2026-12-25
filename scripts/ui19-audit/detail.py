import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]); checks=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':900})
 for theme,cls in [('purity','pu'),('aura','au')]:
  page.set_content((root/'previews'/f'report-preview-{theme}.html').read_text());
  result=page.evaluate('''cls=>{const card=document.querySelector('.'+cls+'-report-card19'),copy=card.querySelector('.'+cls+'-report-copy19'),metric=document.querySelector('.'+cls+'-report-metrics19 .v15-report-metric'),filter=document.querySelector('.v81-report-filter'),stage=document.querySelector('.'+cls+'-report-stage19');return {cardWidth:card.clientWidth,cardHeight:card.clientHeight,copyWidth:copy.clientWidth,metricPadding:parseInt(getComputedStyle(metric).paddingLeft),filterWidth:filter.clientWidth,minControl:Math.min(...[...filter.querySelectorAll('input,select')].map(x=>x.clientWidth)),stage:stage.dataset.stage,reportCount:document.querySelectorAll('.'+cls+'-report-card19').length}}''',cls)
  for key,ok in [('catalog cards',result['reportCount']==14),('catalog text width',result['copyWidth']>=100),('catalog height',result['cardHeight']>=60),('metric padding',result['metricPadding']>=16),('filter width',result['minControl']>=120),('stage',result['stage']=='preview')]:checks.append({'theme':theme,'check':key,'pass':ok,'measurements':result})
  page.set_content((root/'previews'/f'admin-accounts-{theme}.html').read_text());
  result=page.evaluate('''cls=>{const tabs=[...document.querySelectorAll('.'+cls+'-admin-tab19')],select=document.querySelector('.v30-action-select');return {count:tabs.length,active:tabs.filter(x=>x.getAttribute('aria-pressed')==='true').length,selectWidth:select.clientWidth,radius:parseInt(getComputedStyle(select).borderRadius),band:getComputedStyle(document.querySelector('.v9944-admin-metrics')).backgroundColor}}''',cls)
  for key,ok in [('tab count',result['count']==7),('active tab',result['active']==1),('action width',result['selectWidth']>=100),('action radius',result['radius']==(9 if theme=='purity' else 18)),('metric band neutral',result['band']=='rgba(0, 0, 0, 0)')]:checks.append({'theme':theme,'check':key,'pass':ok,'measurements':result})
 b.close()
(root/'screens'/'detail.json').write_text(json.dumps(checks,indent=2));print(sum(x['pass'] for x in checks),'/',len(checks));print(*[x for x in checks if not x['pass']],sep='\n')
