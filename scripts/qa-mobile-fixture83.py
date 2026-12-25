"""Optional isolated Chromium component check. Needs Python playwright + Chromium, not Next.js."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':812})
    fixture=(root/'scripts/fixtures/mobile-navigation83.html').read_text(encoding='utf-8')
    css=(root/'public/valora.css').read_text(encoding='utf-8')
    module=(root/'src/workspace-access83.mjs').read_text(encoding='utf-8').replace('export const ','const ').replace('export function ','function ')
    fixture=fixture.replace('<link rel="stylesheet" href="../../public/valora.css">','<style>'+css+'</style>').replace("import {activateMobileNavigation} from '../../src/workspace-access83.mjs';",module)
    page.set_content(fixture)
    expect(page.locator('html')).to_have_attribute('data-ready','true')
    trigger=page.get_by_role('button',name='Navigasi',exact=True)
    close=page.get_by_role('button',name='Tutup navigasi')
    drawer=page.locator('aside')
    for width in [375,768,900]:
        page.set_viewport_size({'width':width,'height':812})
        trigger.click();expect(close).to_be_focused();expect(drawer).to_have_attribute('aria-modal','true')
        assert page.locator('.workspace').evaluate('(el)=>el.inert')
        assert page.evaluate('document.body.style.overflow')=='hidden'
        assert drawer.bounding_box()['width'] <= width-48+1
        assert close.bounding_box()['height']>=44
        page.keyboard.press('Shift+Tab');expect(page.locator('#last')).to_be_focused()
        page.keyboard.press('Tab');expect(close).to_be_focused()
        page.keyboard.press('Escape');expect(drawer).to_be_hidden();expect(trigger).to_be_focused()
        assert not page.locator('.workspace').evaluate('(el)=>el.inert')
        assert page.evaluate('document.body.style.overflow')==''
        print(f'PASS width {width}: initial focus, trap, Escape, inert, scroll restoration, target size')
    trigger.click();page.locator('.v83-nav-backdrop').click(position={'x':890,'y':450});expect(drawer).to_be_hidden();expect(trigger).to_be_focused();print('PASS backdrop dismissal')
    trigger.click();page.get_by_role('button',name='Ringkasan',exact=True).click();expect(drawer).to_be_hidden();expect(trigger).to_be_focused();print('PASS navigation dismissal')
    trigger.click();page.set_viewport_size({'width':1366,'height':812});expect(drawer).to_be_visible();expect(trigger).to_be_hidden();expect(drawer).not_to_have_attribute('aria-modal','true');assert not page.locator('.workspace').evaluate('(el)=>el.inert');print('PASS resize to desktop releases interaction lock')
    browser.close()
