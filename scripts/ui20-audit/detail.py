import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);checks=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':900})
 for t in ['purity','aura']:
  page.set_content((root/'previews'/f'teller-{t}-expanded.html').read_text())
  vals=page.evaluate('''()=>{const sidebar=document.querySelector('aside'),search=sidebar.querySelector('.v6-menu-search'),input=search.querySelector('input'),groups=sidebar.querySelectorAll('.nav section'),active=sidebar.querySelector('.nav button.active'),account=sidebar.querySelector('.account'),nav=sidebar.querySelector('.nav'),s=getComputedStyle(active),a=account.getBoundingClientRect(),n=nav.getBoundingClientRect();return {searchHeight:search.getBoundingClientRect().height,inputHeight:input.getBoundingClientRect().height,inputWidth:input.getBoundingClientRect().width,groupGap:groups[1].getBoundingClientRect().top-groups[0].getBoundingClientRect().bottom,activeColor:s.color,activeBackground:s.backgroundColor,accountAbove:a.bottom<n.top,accountBelow:a.top>n.bottom}}''')
  for name,ok in [('search height',abs(vals['searchHeight']-(40 if t=='purity' else 38))<=1),('input width',vals['inputWidth']>=100),('group spacing',vals['groupGap']>=12),('account composition',vals['accountBelow'] if t=='purity' else vals['accountAbove']),('active contrast',vals['activeColor']!=vals['activeBackground'])]: checks.append({'theme':t,'check':name,'pass':ok,'measurements':vals})
  page.set_content((root/'previews'/f'selector-{t}.html').read_text());page.evaluate("document.querySelector('dialog').showModal()")
  vals=page.evaluate('''()=>{const cards=[...document.querySelectorAll('.theme-choice')],radios=cards.map(x=>x.querySelector('input')),images=cards.map(x=>x.querySelector('img'));return {cards:cards.length,checked:radios.filter(x=>x.checked).length,visible:cards.every(x=>x.getBoundingClientRect().height>0),loaded:images.every(x=>x.complete&&x.naturalWidth>0),firstY:cards[0].getBoundingClientRect().top,secondY:cards[1].getBoundingClientRect().top}}''')
  for name,ok in [('all cards visible',vals['cards']==3 and vals['visible']),('one selected',vals['checked']==1),('preview images loaded',vals['loaded']),('dedicated composition',abs(vals['firstY']-vals['secondY'])<2 if t=='purity' else vals['secondY']-vals['firstY']>80)]: checks.append({'theme':t,'check':name,'pass':ok,'measurements':vals})
 b.close()
(root/'screens'/'detail.json').write_text(json.dumps(checks,indent=2));print(sum(c['pass'] for c in checks),'/',len(checks));print(*[c for c in checks if not c['pass']],sep='\n')
