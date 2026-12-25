"""Optional visual CSS regression fixture: requires Python Playwright/Chromium, not Next.js."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
css=(root/'public/valora.css').read_text(encoding='utf-8')
fixture=(root/'scripts/fixtures/workspace85.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+css+'</style>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=None
    for width in [375,768,900,1366,1680]:
        page=b.new_page();page.set_viewport_size({'width':width,'height':900});page.set_content(fixture);page.wait_for_selector("#review > .v11-filter-actions")
        result=page.evaluate('''()=>{
          const groups=['cif','report','review'].map(id=>{const el=document.getElementById(id), fields=[...el.querySelectorAll('.field')], boxes=fields.map(f=>f.getBoundingClientRect()), a=el.lastElementChild.getBoundingClientRect();return {id,display:getComputedStyle(el).display,cols:new Set(boxes.map(b=>Math.round(b.left))).size,minWidth:Math.min(...boxes.map(b=>b.width)),minHeight:Math.min(...fields.map(f=>f.lastElementChild.getBoundingClientRect().height)),actionsBelow:a.top>=Math.max(...boxes.map(b=>b.bottom))-1,actionsFull:Math.abs(a.width-(el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)-parseFloat(getComputedStyle(el).paddingRight)))<2,overflow:el.scrollWidth>el.clientWidth+1}});
          const cards=[...document.querySelectorAll('.v5-report-card')];return {groups,overflow:document.documentElement.scrollWidth>innerWidth+1,icons:cards.every(c=>Math.abs(c.firstElementChild.getBoundingClientRect().top-c.getBoundingClientRect().top-15)<2),cardOverflow:cards.some(c=>c.scrollWidth>c.clientWidth+1)}; }''')
        assert not result['overflow'] and result['icons'] and not result['cardOverflow'],(width,result)
        for g in result['groups']:
            assert g['display']=='grid' and g['minHeight']>=44 and g['actionsBelow'] and g['actionsFull'] and not g['overflow'],(width,g)
            assert g['cols']==1 if width==375 else g['minWidth']>=219,(width,g)
        print(f"PASS {width}px: "+', '.join(f"{g['id']} {g['cols']} cols / {g['minWidth']:.0f}px" for g in result['groups'])+'; action row, icons, overflow and 44px controls')
        if os.environ.get('VALORA_FIXTURE_SCREENSHOT_DIR'):
            dest=Path(os.environ['VALORA_FIXTURE_SCREENSHOT_DIR']);dest.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(dest/f'workspace85-{width}.png'),full_page=True)
        page.close()
    b.close()
