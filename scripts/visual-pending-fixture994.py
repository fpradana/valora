"""Optional static Chromium layout regression; not a React/Next.js E2E test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
css=(Path(__file__).resolve().parents[1]/'public/valora.css').read_text(encoding='utf-8')
html='<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body><div class="app-shell v2-shell"><div class="workspace"><header class="topbar"><div class="crumb"><strong>Import transaksi</strong></div><div class="top-right"><span class="demo-label">SIMULASI · BUKAN PRODUKSI</span><button class="avatar">T</button></div></header><main class="main v2-main" aria-busy="false"><h1>Import transaksi</h1></main></div></div></body></html>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for w in [375,768,900,1366,1680]:
        page=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');page.set_content(html)
        script='''()=>({scroll:document.documentElement.scrollWidth,header:document.querySelector('.topbar').getBoundingClientRect().width,avatar:document.querySelector('.avatar').getBoundingClientRect().x,crumb:document.querySelector('.crumb').getBoundingClientRect().width})'''
        before=page.evaluate(script)
        page.locator('.top-right').evaluate('el=>el.insertAdjacentHTML("afterbegin",\'<span class="v994-workspace-pending" role="status"><span class="v993-sr-only">Memproses…</span></span>\')')
        after=page.evaluate(script)
        assert before==after,(w,before,after)
        assert page.locator('.v994-workspace-pending').evaluate('el=>el.getBoundingClientRect().height===2')
        print(f'PASS {w}px: no added horizontal width or avatar/breadcrumb layout shift; 2px pending overlay')
        page.close()
    b.close()
