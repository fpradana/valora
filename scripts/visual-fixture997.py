"""Static Chromium fixture for actual CSS. Not the React/Next application or E2E."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
arg=argparse.ArgumentParser();arg.add_argument('--out',default='fixture997');args=arg.parse_args();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
css=(Path(__file__).resolve().parents[1]/'public/valora.css').read_text()
cols=['Resi','Tanggal bisnis','Cabang','Loket','Nasabah','Valuta','Pecahan','Grade','Lembar','Kurs','Subtotal IDR','Pembayaran','Serah fisik','Operator']
head=''.join('<th class="v17-sortable"><button type="button" class="v17-sort-button v9-sort"><span class="v17-sort-label">'+x+'</span><span class="v17-sort-indicator">↕</span></button></th>' for x in cols)
row=['DEMO-2026-0001','06/12/2026','JKT','L01','Nasabah sintetis','USD','100','A','2','Rp16.250','Rp3.250.000','Terverifikasi','Tercatat','teller-01']
rows=''.join('<tr>'+''.join('<td>'+x+'</td>' for x in row)+'</tr>' for _ in range(3))
html='''<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>'''+css+'''</style><body><main class="main v2-main"><section class="panel"><div class="panel-head v2-panel-head"><div><h2>Impor transaksi</h2><p>CSV UTF-8 atau XLSX · 1–500 baris · 1 MB</p></div><div class="v997-template-actions"><button class="btn secondary">Template CSV</button><a class="btn secondary" href="#">Template XLSX</a></div></div><div class="v5-upload v7-upload"><div class="v993-upload-field"><label class="v7-dropzone"><strong>Pilih file CSV atau XLSX</strong><small>Maksimal 1 MB</small><input type="file"></label></div><div class="v11-upload-actions"><div class="v993-check-field"><label class="v993-check"><input type="checkbox"><span>Saya hanya memakai data sintetis.</span></label></div><button class="btn">Preview import</button></div></div></section><section class="panel"><div class="panel-head v2-panel-head"><h2>Preview laporan</h2></div><div class="toolbar v8-report-toolbar v81-report-filter"><label class="field v993-invalid"><span>Pecahan laporan</span><input aria-invalid="true" value="0" aria-describedby="face-error"><small id="face-error" class="v993-field-error">Masukkan pecahan bilangan bulat positif (maksimal 9 digit).</small></label><label class="field"><span>Valuta laporan</span><input value="USD"></label><button class="btn" disabled>Preview laporan</button></div><div class="v7-table"><p id="scroll-hint" class="v997-scroll-hint">Geser tabel untuk melihat kolom lainnya.</p><div id="wide" class="table-wrap" tabindex="0" role="region" aria-describedby="scroll-hint"><table><thead><tr>'''+head+'''</tr></thead><tbody>'''+rows+'''</tbody></table></div><div class="v7-pagination"><span role="status">1–12 dari 34 data</span><div><label>Baris <select aria-label="Baris per halaman"><option>12</option><option>25</option></select></label><button disabled>‹</button><span>1 / 3</span><button>›</button></div></div></div></section></main></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,375,768,1366,1680]:
  page=browser.new_page(viewport={'width':width,'height':900});page.set_content(html)
  page.locator('#wide').focus();page.keyboard.press('ArrowRight');page.wait_for_timeout(200)
  stats=page.evaluate('''()=>({documentOverflow:document.documentElement.scrollWidth-innerWidth,tableOverflow:document.querySelector('#wide').scrollWidth-document.querySelector('#wide').clientWidth,scrollLeft:document.querySelector('#wide').scrollLeft,templateHeights:[...document.querySelectorAll('.v997-template-actions>.btn')].map(e=>e.getBoundingClientRect().height),paginationHeights:[...document.querySelectorAll('.v7-pagination button,.v7-pagination select')].map(e=>e.getBoundingClientRect().height)})''')
  assert stats['documentOverflow']<=2,stats
  if stats['tableOverflow']>2:assert stats['scrollLeft']>0,stats
  assert min(stats['templateHeights']+stats['paginationHeights'])>=44,stats
  if width in [375,1366]:page.screenshot(path=str(out/f'interaction-{width}.png'),full_page=True)
  print(width,'PASS',stats);page.close()
 browser.close()
