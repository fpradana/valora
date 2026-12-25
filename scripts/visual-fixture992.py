from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
css=(root/'public/valora.css').read_text()
nav=''.join('<div class="side-label v6-group">'+g+'</div>'+''.join(f'<button><span>{n}</span></button>' for n in names) for g,names in [('Workspace',['Ringkasan','Jurnal transaksi']),('Operasional',['Kurs & harga','Inventaris','Kas & shift','Akuntansi','Nasabah']),('Pengawasan',['Worklist review','Review KYC','Laporan & analitik','Jejak audit','Monitoring cabang','Pengaturan'])])
html='''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'''+css+'''</style><div class="app-shell v2-shell"><aside class="sidebar"><div class="brand"><span class="brandmark">V</span><span class="brandname">VALORA</span></div><button class="v9-collapse icon-btn">Ciutkan</button><div class="side-label">WORKSPACE</div><div class="scope"><div><strong>JKT</strong><small>Data simulasi</small></div></div><div class="v6-menu-search"><input aria-label="Cari menu" placeholder="Cari menu…"></div><nav class="nav">'''+nav+'''</nav><div class="spacer"></div><button class="v2-side-help">Pusat bantuan</button><div class="account"><span class="avatar">A</span><div><strong>Admin Pusat</strong><small>admin-01</small></div><button class="icon-btn">×</button></div></aside><div class="workspace"><main class="main v2-main"><div class="panel"><section class="stack v98-invoice-number" aria-label="Pratinjau nomor nota simulasi"><h3>Pratinjau nomor nota simulasi</h3><div class="toolbar"><label class="field"><span>Jenis pratinjau nota</span><select aria-label="Jenis pratinjau nota"><option>BNB (Buy)</option></select></label><button class="btn secondary">Pratinjau nomor</button></div><div class="v992-number-result" role="status" aria-live="polite"><span>Contoh nomor berikutnya</span><strong>BNB-DEMO-000199-EXTREMELY-LONG-REFERENCE-1234567890</strong></div><div class="notice">Counter bersama per tenant. Nomor tidak dipesan.</div></section></div></main></div></div>'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox'])
 for width,height in [(375,667),(768,800),(900,768),(1366,768),(1680,900)]:
  page=browser.new_page(viewport={'width':width,'height':height});page.set_content(html)
  res=page.evaluate('''()=>{const q=s=>document.querySelector(s),b=e=>e.getBoundingClientRect();let f=q('.v98-invoice-number'),t=q('.toolbar'),s=q('select'),a=q('.toolbar button'),r=q('.v992-number-result');return {viewport:innerWidth,document:document.documentElement.scrollWidth,section:b(f).width,selectWidth:b(s).width,selectHeight:b(s).height,buttonHeight:b(a).height,columns:getComputedStyle(t).gridTemplateColumns,overflow:r.scrollWidth>r.clientWidth,navVisible:getComputedStyle(q('.sidebar')).display!=='none',navShrink:[...q('.nav').children].every(e=>getComputedStyle(e).flexShrink==='0'),searchGap:b(q('.nav')).top-b(q('.v6-menu-search')).bottom}}''')
  assert res['document']<=width+1,res
  assert res['selectHeight']>=44 and res['buttonHeight']>=44 and not res['overflow'],res
  assert len(res['columns'].split())==(1 if width<=600 else 2),res
  if res['navVisible']:assert res['navShrink'] and res['searchGap']>=7,res
  if width<=900:page.locator('.sidebar').evaluate("el=>el.classList.add('v2-mobile-open')")
  page.locator('.nav button').last.focus(); nav=page.locator('.nav').evaluate("el=>{const r=el.getBoundingClientRect(),b=el.lastElementChild.getBoundingClientRect();return {reachable:b.bottom<=r.bottom+1&&b.top>=r.top-1,scroll:el.scrollTop}}");assert nav['reachable'],nav
  print(json.dumps({**res,'navigation':nav}),'PASS');page.close()
 browser.close()
