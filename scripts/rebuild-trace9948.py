from pathlib import Path
import csv,json,re,hashlib,subprocess,collections,argparse
from docx import Document
parser=argparse.ArgumentParser(description='Reindex manual and PRD trace against original files (requires python-docx and pdftotext). Not formal UAT.'); parser.add_argument('--manual',required=True,type=Path); parser.add_argument('--prd',required=True,type=Path); args=parser.parse_args(); root=Path(__file__).resolve().parent.parent; docs=root/'docs'; pdf=args.manual.resolve(); prd=args.prd.resolve(); m=json.loads((root/'scripts/fixtures/acceptance97.json').read_text()); sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest(); assert sha(pdf)==m['manual_sha256']; pages=subprocess.check_output(['pdftotext','-layout',str(pdf),'-']).decode().split('\f'); assert len(pages)-1==211
norm=lambda s:re.sub(r'\s+','',s).casefold().replace('..','.')
# Domain-level trace (candidate source and tests, not acceptance proof). FR order matches original modules.
fr=[
('auth.mjs api.mjs request-security.mjs','workspace-editors.jsx valora.jsx','auth-http security94 security95','Recovery/MFA dan kebijakan sesi produksi belum disahkan.'),
('operations.mjs auth.mjs','product10.jsx','admin23 operations','Role VALORA bukan salinan persis role SINTA; recovery Admin resmi terbuka.'),
('admin-preflight9913.mjs admin-history82.mjs admin-read9944.mjs operations.mjs','product10.jsx','company28 admin-history9913 admin-read9944','Peta, verifikasi legalitas/rekening asli dan kebijakan belum selesai.'),
('customer16.mjs related-parties9914.mjs customer-history88.mjs compliance.mjs','customer-workspace.jsx customer-import.jsx','customer16 customer60 related-parties9914','Identitas, BO/PEP dan dokumen nyata belum; merge menggunakan arsip sumber.'),
('rate-history71.mjs operations.mjs','operations18.jsx valora.jsx','backlog71 operations','Sumber kurs resmi, toleransi dan kewenangan deviasi belum disahkan.'),
('stock-history54.mjs operations18.mjs domain.mjs','operations18.jsx valora.jsx','stock-history54 operations18','Kontrol stok awal berbeda; reset bebas tidak diizinkan.'),
('invoice-number98.mjs invoice-template-history80.mjs product10.mjs','product10.jsx','backlog80 functional98','Counter/pola resmi dan integrasi regulator diblokir.'),
('product10.mjs relational-shadow79.mjs','product10.jsx','backlog79 product10','Katalog simulasi; aturan dokumen wajib resmi belum disahkan.'),
('finance.mjs cash-history72.mjs cash-review74.mjs','finance.jsx valora.jsx','finance cash-review74' ,'Kontrol saldo melalui mutasi, bukan overwrite; aturan akuntansi produksi terbuka.'),
('compliance.mjs compliance-context9912.mjs','compliance.jsx','compliance compliance-context9912','Watchlist sintetis; sumber resmi dan match nyata belum.'),
('domain.mjs draft-payment52.mjs representative74.mjs','exchange-wizard.jsx','domain draft-payment52 wizard-read9934','Ketentuan perwakilan/TKM resmi dan handover perlu sign-off.'),
('domain.mjs compliance.mjs underlying9911.mjs','exchange-wizard.jsx underlying.jsx','underlying9911 domain','Threshold resmi, tipe file asli, dan timing handover/review diblokir.'),
('domain.mjs draft-payment52.mjs invoice-detail72.mjs','exchange-wizard.jsx transaction-workspace.jsx','domain draft-payment52 invoice-pdf','Grade dan review produksi belum disahkan; share resmi belum teruji.'),
('import-format.mjs import-security95.mjs domain.mjs','operations.jsx','import-read995 security95 domain','Grup sintetis; format resmi, nasabah baru, pengecualian produksi belum disahkan.'),
('review-directory66.mjs review-context9910.mjs customer-context9933.mjs','journal-worklist.jsx transaction-workspace.jsx','review66 review-context9910 customer-context9933','Edit terbatas metadata; dokumen nyata, approval resmi dan UAT belum.'),
('domain.mjs','journal-worklist.jsx transaction-workspace.jsx','archive27 archive-search55','Arsip dan reversal berbeda dari hapus permanen.'),
('journal-page.mjs workspace-query9916.mjs','journal-worklist.jsx transaction-workspace.jsx','journal-page transaction-navigation9937','Filter privat tidak masuk URL; ekspor resmi dan UAT belum.'),
('report15.mjs report-detail.mjs','operations.jsx','report15 backlog71','Definisi/format resmi belum disahkan; internal saja.'),
('report15.mjs report-detail.mjs','operations.jsx','report-gap999 report15','Agregasi/detail internal; field-by-field resmi belum.'),
('report-bucket78.mjs report-drilldown53.mjs','operations.jsx','backlog78 report-drilldown53','Rekonsiliasi internal; field/format resmi belum.'),
('report15.mjs compliance.mjs','operations.jsx','report15','Flag/threshold resmi dan ekspor resmi diblokir.'),
('report15.mjs compliance.mjs','operations.jsx','report15','LTKT resmi dan pengiriman diblokir.'),
('report15.mjs compliance.mjs','operations.jsx','report15','LTKM/goAML resmi dan pengiriman diblokir.'),
('report15.mjs rate-history71.mjs','operations.jsx','backlog84 report15','JISDOR/sumber kurs resmi belum.'),
('underlying9911.mjs report-detail.mjs editor-ux9947.mjs','underlying.jsx operations.jsx','underlying9911 editor-ux9947','TXT sintetis saja; PDF/JPG/PNG asli, vault dan ekspor resmi diblokir.'),
('report-drilldown53.mjs report15.mjs','operations.jsx','backlog71 report-drilldown53','Leg dan transaksi unik internal; format resmi belum.'),
('report15.mjs','operations.jsx','report15','SIPESAT resmi, PII dan format regulator diblokir.'),
('report-detail.mjs report-drilldown53.mjs','operations.jsx','backlog87 report-drilldown53','Grade grouping resmi dan field ekspor belum.'),
('report15.mjs','operations.jsx','report15','LKU resmi, input/koreksi bulanan dan rumus resmi belum disahkan.'),
('dashboard-analytics51.mjs dashboard-role.mjs','workspace-dashboard.jsx','analytics51','KPI simulasi; seluruh role dan aktivitas UI aktual perlu QA.'),
('branch-history71.mjs sql-monitor77.mjs monitoring-period89.mjs monitor-read9948.mjs','operations18.jsx','monitoring-period89 backlog71 monitor-read9948','Tren nominal dan jumlah internal; indikator threshold/TKT/patuh dan field status resmi diblokir.')]
dg=[
('report15.mjs compliance.mjs','operations.jsx compliance.jsx','report15 compliance','goAML/XML/ack resmi belum; tidak klaim kesiapan.'),
('product10.mjs','product10.jsx','product10','ID pusat dan warisan resmi belum disahkan.'),
('operations.mjs product10.mjs','product10.jsx','operations22 product10','Master grade dan snapshot simulasi; kebijakan produksi terbuka.'),
('customer16.mjs compliance.mjs','customer-workspace.jsx','archive-search55 customer16','Retensi, legal hold, dan identitas asli belum.'),
('draft-payment52.mjs domain.mjs','exchange-wizard.jsx transaction-workspace.jsx','draft-payment52 domain','Kebijakan metode, refund, verifikasi bank produksi terbuka.'),
('import-format.mjs import-security95.mjs','operations.jsx','security95 import-read995','Format internal; proses CIF/exception resmi belum.'),
('report15.mjs stock-history54.mjs','operations.jsx','backlog84 stock-history54','Snapshot stok internal; format resmi belum.'),
('rate-history71.mjs operations.mjs','valora.jsx','backlog71 operations','Deviasi legal dan toleransi produksi belum disahkan.'),
('workspace-registry9919.mjs workspace-access83.mjs','valora.jsx','workspace-registry9919 workspace83','Manual kontekstual lengkap dan helpdesk belum diverifikasi.'),
('stock-history54.mjs operations18.mjs','operations18.jsx valora.jsx','stock-history54 operations18','Rincian seluruh pecahan dan reset sesuai aturan resmi belum.'),
('finance.mjs cash-history72.mjs cash-review74.mjs','finance.jsx','finance backlog74','Koreksi akuntansi dan status penyelesaian resmi belum.'),
('domain.mjs import-format.mjs','operations.jsx','domain import-read995','Stok minus dilarang; kontrol grup alternatif, policy resmi terbuka.'),
('form-validation993.mjs customer-context9933.mjs representative74.mjs','exchange-wizard.jsx','wizard-read9934 form-validation993','Freshness 6 bulan bukan klaim hukum; seluruh field kondisional belum UAT.'),
('workspace-query9916.mjs customer-navigation9936.mjs transaction-navigation9937.mjs','journal-worklist.jsx valora.jsx','workspace-query9916 transaction-navigation9937','Native router, seluruh filter dan keyboard aktual masih parsial.'),
('auth.mjs workspace-access83.mjs','valora.jsx','auth-http workspace83','Uji runtime lintas role/cabang dan security independen belum.'),
('report15.mjs report-detail.mjs report-drilldown53.mjs','operations.jsx','backlog71 report-gap999','14 kode internal, definisi dan ekspor regulator belum disahkan.')]
assert len(fr)==31 and len(dg)==16
# Extract exact requirement identifier/headings from original PRD, not reconstructed titles.
d=Document(prd); titles={}
for p in d.paragraphs:
 a=re.match(r'^(FR-\d\d)\s+(.+)$',p.text)
 if a:titles[a[1]]=a[2].strip()
for t in d.tables:
 for r in t.rows:
  c=[x.text.strip() for x in r.cells];a=re.match(r'^(FR-\d\d|DG-\d\d)\b',c[0]);
  if a:titles[a[1]]=c[1].split('\n')[0]
assert len(titles)==47,len(titles)
# Preserve explicit provenance and do not treat source paths as test evidence.
def refs_for(x):
 s,u,t,g=x; paths=['src/'+v for v in s.split()]+['app/components/'+v for v in u.split()]; tests=['tests/'+v+'.test.mjs' for v in t.split()]; return paths,[p for p in tests if (root/p).exists()],g
rows=[]
for i,x in enumerate(fr,1):
 k=f'FR-{i:02}'; p,t,g=refs_for(x); assert all((root/v).is_file() for v in p),(k,p); r=[r for r in m['manual_pages'] if r['id'].startswith(f'{i:02}-')]; rows.append(dict(requirement=k,prd_title=titles[k],manual_pages=';'.join(str(v['page']) for v in r),source_candidates='; '.join(p),test_file_candidates='; '.join(t),remaining_gap=g,assessment='DOMAIN_TRACE_ONLY' if i!=31 else 'TARGETED_MONITOR_VALIDATION',formal_uat='NOT_RUN'))
for i,x in enumerate(dg,1):
 k=f'DG-{i:02}';p,t,g=refs_for(x); assert all((root/v).is_file() for v in p),(k,p); rows.append(dict(requirement=k,prd_title=titles[k],manual_pages='',source_candidates='; '.join(p),test_file_candidates='; '.join(t),remaining_gap=g,assessment='DOMAIN_TRACE_ONLY',formal_uat='NOT_RUN'))
def write(path,rs):
 with path.open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rs[0]));w.writeheader();w.writerows(rs)
write(docs/'PRD_TRACE_DEV_0.99.48.csv',rows)
manual=[]
for r in m['manual_pages']:
 assert norm(r['title']) in norm(pages[r['page']-1]);frid='FR-'+r['id'][:2]; a=next(x for x in rows if x['requirement']==frid); manual.append(dict(id=r['id'],page=r['page'],module=r['module'],title=r['title'],requirement=frid,baseline_status=r['status'],manual_title_check='MATCH',source_candidates=a['source_candidates'],test_file_candidates=a['test_file_candidates'],current_review='TARGETED_MONITOR_VALIDATION' if 204<=r['page']<=209 else 'TITLE_AND_DOMAIN_TRACE_ONLY',gap=a['remaining_gap'],formal_uat='NOT_RUN'))
write(docs/'SINTA_TRACE_DEV_0.99.48.csv',manual)
print('manual sha',sha(pdf),'PRD sha',sha(prd));print('188 titles matched,',len(rows),'requirements mapped, historical categories',dict(collections.Counter(x['baseline_status'] for x in manual)))
