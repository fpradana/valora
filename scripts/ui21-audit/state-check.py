"""Chromium CSS checks on real source snapshots; no React event loop.
Simulated attributes for disabled/series-off only; not end-to-end assertions.
"""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);out=root/'state-screens';out.mkdir(exist_ok=True);results=[]
def check(t,n,ok,details=None):results.append(dict(theme=t,check=n,passed=bool(ok),details=details))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':900},reduced_motion='reduce')
 for t,prefix in [('purity','pu'),('aura','au')]:
  page.set_content((root/'component-previews'/f'components-{t}.html').read_text());
  inp=page.locator(f'.{prefix}-field input[aria-invalid=true]').first
  check(t,'error border and background',inp.evaluate('(e)=>getComputedStyle(e).borderTopColor')==('rgb(177, 61, 76)' if t=='purity' else 'rgb(167, 78, 92)'),inp.evaluate('(e)=>getComputedStyle(e).backgroundColor'))
  sel=page.locator(f'.{prefix}-field select').first
  page.keyboard.press('Tab');sel.focus();check(t,'focus border',sel.evaluate('(e)=>getComputedStyle(e).borderTopColor')==('rgb(8, 126, 124)' if t=='purity' else 'rgb(118, 92, 160)'))
  check(t,'focus visible',sel.evaluate('(e)=>e.matches(":focus-visible") && parseInt(getComputedStyle(e).outlineWidth)>=2'))
  sel.evaluate('(e)=>{e.disabled=true;e.blur()}');check(t,'disabled cursor/background',sel.evaluate('(e)=>getComputedStyle(e).cursor')=='not-allowed' and sel.evaluate('(e)=>getComputedStyle(e).backgroundColor')==('rgb(238, 242, 246)' if t=='purity' else 'rgb(238, 235, 233)'))
  button=page.locator(f'.{prefix}-button:not(.secondary)').first
  button.scroll_into_view_if_needed();page.mouse.move(1,1);before=button.evaluate('(e)=>getComputedStyle(e).backgroundColor');button.hover();after=button.evaluate('(e)=>getComputedStyle(e).backgroundColor');check(t,'primary hover changes surface',before!=after,dict(before=before,after=after))
  check(t,'reduced motion',button.evaluate('(e)=>getComputedStyle(e).transitionProperty==="none" || getComputedStyle(e).transitionDuration.split(",").every(x=>parseFloat(x)<=0.0001)'))
  button.evaluate('(e)=>e.disabled=true');check(t,'button disabled cursor',button.evaluate('(e)=>getComputedStyle(e).cursor')=='not-allowed');button.evaluate('(e)=>e.disabled=false')
  page.set_content((root/'previews'/f'teller-{t}-expanded.html').read_text());
  glyphs=page.locator('[data-icon-edition]').evaluate_all('(es)=>es.map(e=>[e.dataset.iconEdition,e.querySelector("path").getAttribute("d")])');check(t,'dedicated icons present',len(glyphs)>10 and all(x[0]==t for x in glyphs),len(glyphs));
  chart=page.locator(f'.{prefix}-chart').first;readout=chart.locator(f'.{prefix}-readout21');check(t,'readout date and series',readout.count()==1 and all(x in readout.inner_text() for x in ['BNS','BNB','30/11/2026']))
  legend=chart.locator('.v10-legend button').first;legend.evaluate('(e)=>e.setAttribute("aria-pressed","false")');check(t,'series-off explicit style',legend.evaluate('(e)=>getComputedStyle(e).borderTopStyle==="dashed"' if t=='purity' else '(e)=>getComputedStyle(e).textDecorationLine.includes("line-through")'))
  day=chart.locator('svg g[role=button]').first;page.keyboard.press('Tab');day.focus();check(t,'chart focus highlight',day.evaluate('(e)=>e.matches(":focus-visible") && getComputedStyle(e.querySelector("rect")).stroke!=="none"'))
  chart.screenshot(path=str(out/f'chart-{t}.png'),animations='disabled');page.set_content((root/'previews'/f'teller-{t}-expanded.html').read_text());page.screenshot(path=str(out/f'dashboard-{t}.png'),animations='disabled')
 b.close()
(out/'checks.json').write_text(json.dumps(results,indent=2));print(sum(x['passed'] for x in results),'/',len(results));print(*[x for x in results if not x['passed']],sep='\n');sys.exit(0 if all(x['passed'] for x in results) else 1)
