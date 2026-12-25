import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);checks=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':900},reduced_motion='reduce')
 for theme,pre in [('purity','pu'),('aura','au')]:
  def open_(name):page.set_content((root/'previews'/f'{name}-{theme}.html').read_text())
  def check(name,result):checks.append({'theme':theme,'check':name,'pass':bool(result)})
  open_('rates'); cards=page.locator('.pu-rate-grid article' if pre=='pu' else '.au-rate-list article');check('only five active rate rows',cards.count()==5);check('first currency buy and sell shown',all(s in cards.first.inner_text() for s in ['USD','Rp12.000','Rp12.150']));check('action buttons fit on one row',page.locator(f'.v9960-rate-workspace td .{pre}-actions').first.evaluate("e=>{let a=[...e.querySelectorAll('button')];return a.length===2&&Math.abs(a[0].getBoundingClientRect().top-a[1].getBoundingClientRect().top)<2}"));check('rate table row below 85px',page.locator('.v9960-rate-workspace tbody tr').first.bounding_box()['height']<=85)
  open_('cash-chain'); el=page.locator(f'.{pre}-chain-'+('grid' if pre=='pu' else 'index'));check('chain status counts',el.locator('[data-chain-status]').count()==4);check('one mismatch visible',el.locator('[data-attention=true]').count()==1)
  open_('kyc');check('three independent profile sections',page.locator(f'.{pre}-profile-group').count()==3);check('profile inner surface neutral',page.locator(f'.{pre}-profile-group .v4-profile-grid').first.evaluate("e=>getComputedStyle(e).backgroundColor")=='rgba(0, 0, 0, 0)');check('profile value shown', 'DEMO-C01' in page.locator(f'.{pre}-profile-group').first.inner_text())
  open_('operational-controls');nav=page.locator(f'.{pre}-operation-nav');check('five inventory navigation controls',nav.locator('button').count()==5);check('one active inventory control',nav.locator('button[aria-pressed=true]').count()==1);check('risk levels preserved',page.locator(f'.{pre}-risk-mark').count()==4);check('risk labels visible',all(s in page.locator('main').inner_text() for s in ['High','Medium','Low','Belum dinilai']));nav.locator('button').first.focus();check('keyboard focus visible',nav.locator('button').first.evaluate("e=>getComputedStyle(e).outlineStyle!='none'"))
  open_('accounting');ledger=page.locator(f'.{pre}-ledger-overview');text=ledger.inner_text();check('ledger scope and locked HPP shown',all(s in text for s in ['debit','kredit','Dikunci','Rp10.000.000']));check('same debit and credit values',text.count('Rp10.000.000')==2)
 b.close()
(root/'details.json').write_text(json.dumps(checks,indent=2));print(f"{sum(x['pass'] for x in checks)}/{len(checks)} detail checks");print(*[x for x in checks if not x['pass']],sep='\n');sys.exit(not all(x['pass'] for x in checks))
