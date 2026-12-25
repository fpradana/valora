from pathlib import Path
import csv,json,re,zipfile,hashlib,collections,argparse,subprocess
parser=argparse.ArgumentParser(description='Rebuild historical acceptance trace; requires pdftotext and original evidence files. Read-only inputs; updates DEV97 audit artifacts only.')
parser.add_argument('--manual',required=True,type=Path)
parser.add_argument('--qa-zip',required=True,type=Path)
parser.add_argument('--pg-log',required=True,type=Path)
a=parser.parse_args()
root=Path(__file__).resolve().parent.parent; docs=root/'docs'
manual=a.manual.resolve()
def extract(*args):
 return subprocess.check_output(['pdftotext','-layout',*args,str(manual),'-']).decode('utf-8').split('\f')
read=lambda p:list(csv.DictReader(p.open(encoding='utf-8-sig')))
rows=read(docs/'SINTA_FEATURE_PARITY_DEV_0.96.csv'); uat=read(docs/'UAT_MATRIX_DEV_0.96.csv'); raw=extract('-x','0','-y','0','-W','360','-H','540'); full=extract()
norm=lambda s:re.sub(r'\s+','',s).casefold().replace('..','.')
log=(docs/'test-results-dev96.txt').read_text(); local=re.findall(r'^ok \d+ - (.+)$',log,re.M); assert len(local)==294
qa=a.qa_zip.resolve(); z=zipfile.ZipFile(qa)
get=lambda f:z.read(next(n for n in z.namelist() if n.endswith('\\'+f))).decode('utf-8-sig')
browser=json.loads(get('browser-results.json')); rich=json.loads(get('rich-browser-results.json')); assert all(x['status']=='PASS' for x in browser['tests']+rich['tests']) and not browser['errors'] and not rich['errors']
winunit=re.findall(r'^✔ (.+) \([^\n]*ms\)$',get('unit-tests.log'),re.M); pg=re.findall(r'^✔ (.+) \([^\n]*ms\)$',a.pg_log.read_text(encoding='utf-8-sig'),re.M)
assert (len(winunit),len(browser['tests']),len(rich['tests']),len(pg))==(272,146,7,33),(len(winunit),len(pg))
sets={'LOCAL_096':local,'WIN084_UNIT':winunit,'WIN084_BROWSER':[x['name'] for x in browser['tests']],'WIN084_RICH':[x['name'] for x in rich['tests']],'WIN084_PG':pg}
def exact(k,prefix):
 matches=[s for s in sets[k] if s.startswith(prefix)]; assert len(matches)==1,(k,prefix,matches);return {'run':k,'test':matches[0]}
# Selected page-level supporting evidence, not a claim of all steps or fields covered.
links={}
def add(pages,notes,*refs):
 refs=[exact(*x) for x in refs]
 for page in pages:
  assert page not in links,page
  links[page]=(notes,refs)
L=lambda s:('LOCAL_096',s); B=lambda s:('WIN084_BROWSER',s); P=lambda s:('WIN084_PG',s); R=lambda s:('WIN084_RICH',s)
add([5],'Login/password/session perimeter; no recovery/MFA.',L('password auth HTTP:'),L('DEV95 bounded sessions'),B('admin-01 login & dashboard'))
add([7,9,10],'Account provisioning and scope; approval role is VALORA role model, not exact SINTA groups.',L('admin account provisioning'),L('DEV08 assignment changes'),B('DEV25 admin operator password reset'))
add([8],'Password rotation and stale reset; production Admin recovery remains gated.',L('password rotation invalidates'),L('DEV23 own password change'))
add([12,13,17],'Synthetic profile, coordinates and history; no legal map verification.',L('DEV28 company main profile'),L('DEV35 coordinates'),B('DEV30 company profile persisted'))
add([14,15,16],'Synthetic bank/legal records, versioning and scope; no official verification.',L('DEV10 legal and bank metadata'),L('DEV82 admin master audit'),B('DEV10 bank metadata'),P('DEV82 administrative history'))
add([19,20,28],'Scoped CIF directory and summary; KYC history/expiry advisory only.',L('DEV16 directory legacy'),L('DEV74 approved KYC history'),B('DEV16 customer directory'))
add([21,22,26,27,94,95],'Synthetic registration/profile validation and maker-checker; legal identity lifecycle not verified.',L('KYC profile pending'),L('KYC synthetic-only'),B('KYC pending profile approved'))
add([23,24],'Compare and archive source, preserve transaction references; not identity merge.',L('CIF merge maker-checker'),L('DEV71 merge preview'))
add([25,30],'Scoped filters and export; masked data only.',L('DEV60 approved region'),L('DEV60 document status'),B('DEV34 registration date applied'))
add([29],'Synthetic CIF file import limits; template layout still requires manual inspection.',L('DEV10 customer file schema'),B('DEV10 CIF XLSX parser'))
add([32,35],'Scoped rates and currency filter; legal exchange rate reference not verified.',L('only Manager/Admin changes rates'),B('DEV06 scoped rate board'))
add([33,34],'Personal favorites; separate UI acceptance still required.',L('DEV09 favorites personal'),B('DEV09 personal currency favorite'))
add([36,37],'Scoped rate history with old/new values; official rate source locked.',L('DEV71 rate history'),L('only Manager/Admin changes rates'))
add([39,40,46],'Stock visibility and history; alternative stock controls.',L('DEV54 precise branch'),B('DEV17 scoped stock movement'))
add([41,42],'Unused zero-location opening stock only, rejects overwrite.',L('DEV11 opening preview'),B('DEV11 opening stock template'))
add([43,44,45,47],'Scoped adjustment preserves reservations; no unrestricted stock reset.',L('stock adjustment preserves reserved'),L('DEV22 master lifecycle'))
add([53],'Frozen issued template version; official invoice numbering not changed.',L('DEV08 issued invoice display'),L('DEV80 admin invoice history'))
add([56],'Synthetic document catalogue, scope and history; official category mapping unverified.',L('DEV09 catalog versioning'),B('DEV09 synthetic document catalogue admin UI'))
add([58,59,60,61],'Scoped cash history, deposit/withdrawal, variance review; no arbitrary saldo overwrite.',L('cash deposit and withdrawal'),L('DEV75 linked cash recount'),B('DEV38 cash reconciliation'))
add([63,64,65],'Synthetic watchlist and independent screening; no official screening.',L('Watchlist and screening restricted'),B('Independent screening decision'))
add([67,68,69,91,92,93],'Navigation/profile access supported; actual pre-transaction history entry still needs inspection.',L('DEV88 CIF history keeps scope'),B('teller-01 nav Penukaran valas'),B('Teller KYC profile detail'))
add([70],'Representative synthetic registration and review; not proof of authority.',L('DEV74 synthetic representative'),L('DEV82 representative lifecycle'),P('DEV82 administrative history'))
add([71,72,96,97,98,99],'Exact stock/rate/line inputs; manual bulk-selection parity not established.',L('DEV33 scoped stock advisory'),L('BNS total exact'),L('BNB grade per denomination'),B('QA-001 BNB save exit'))
add([73,100],'Split payment and invalidation after line changes; actual payment not inferred.',L('DEV52 BNS valuation'),L('DEV52 BNB valuation'),L('cash split + bank separation'),P('DEV52 PostgreSQL advisory'))
add([74],'Source/purpose metadata and save; legal verification not implied.',L('save info atomic checklist'))
add([75,76,101],'Synthetic TKM candidate indicators only, official classification locked.',L('DEV50 multiple synthetic TKM'),L('TKM requires indicator'))
add([77,102,103,104,105,118],'Invoice projection/exports and BNB workflow evidence, no exact legal invoice parity.',L('DEV72 invoice projection'),L('DEV12 PDF ZIP'),B('DEV12 scoped invoice PDF ZIP'))
add([78],'Reservation before financial/physical movement; retry protected.',L('submit reserves but no physical'),L('idempotency replay and conflict'),L('review gate, independent checker'))
add([107,108,109,110],'Import drafts only with group atomicity, size bounds; no settlement.',L('preview and atomic group commit'),L('DEV95 XLSX preflight'),B('Import XLSX actual browser parser'))
add([117],'CIF history filters and native plan; browser and PG of new endpoint pending.',L('DEV88 CIF history keeps scope'),L('DEV90 scoped history plan'))
add([120,121,122],'Synthetic checklist/review/compliance; official decisions locked.',L('documents are separate metadata'),L('AML independent case types'),L('review gate, independent checker'))
add([124,125,126,127,128,129],'Archive draft only, retained reason and history; financial delete/reversal forbidden.',L('DEV27 archive preserves'),L('DEV55 archive search by actor'),B('DEV30 archive metadata'))
add([131,132,133,136,137,138],'Scoped journal/filter and summary; exact detailed field parity pending.',L('DEV13 journal pagination'),B('DEV09 journal sort and transaction summary drawer'))
add([134],'Scoped note ZIP, PDF/HTML supported; official note layout pending.',L('DEV11 invoice ZIP'),B('DEV12 scoped invoice PDF ZIP'))
add([140,141,142,143],'Internal report metadata, snapshot/export; original timestamp is draft creation.',L('DEV81 ALL analytical report'),L('DEV81 wide PDF'),B('DEV10 authorized report XLSX'))
add([144,145,146,147],'Consolidation aggregate by branch with drilldown, not identical to SINTA detailed table.',L('DEV78 aggregate preview matches'),L('DEV53 CONSOLIDATED group'),P('DEV78 PostgreSQL aggregate reports'))
add(range(148,156),'Daily/weekly/monthly recap, scope/snapshot and drilldown; complete UI UAT pending.',L('DEV78 weekly and monthly'),L('DEV53 SUMMARY group'),B('DEV78 weekly and monthly recap'))
add([166,167,168,169],'Exact item filter and snapshot for internal rates; JISDOR official field locked.',L('DEV84 analytical stock and rates'),P('DEV84 exact stock and rate'))
add([175,176,177,178,179],'Selected payment legs separate from whole transactions; new filter PG/browser pending.',L('DEV87 payment method'),L('DEV71 payment group drilldown'))
add([184,185,186,187,188],'Selected denomination lines and unique transaction counts; new filter PG/browser pending.',L('DEV87 denomination filter'),L('DEV65 denomination drilldown reconciles'))
add([196,197,199,200,201],'Role dashboard and exact currency ranking; visual and calendar parity pending.',L('DEV51 currency analytics'),L('DEV51 top currency'),R('admin-01 rich dashboard'))
add([204,206,207,208,210],'Scoped historical monitoring, exact amounts and dates; threshold/TKT official metrics excluded.',L('DEV71 historical monitoring'),L('DEV77 SQL grouped monitor'),B('DEV71 historical monitoring period'))
add([205],'WIB calendar presets; actual new UI pending.',L('DEV89 calendar presets'))
add([209],'Ranking top 10 count and nominal; direction-separated nominal daily graph and official threshold composition remain open.',L('DEV89 rankings'),L('DEV77 SQL grouped monitor'))
# check original page titles and every retained numbered instruction text, exact whitespace-normalized.
records=[]
for x in rows:
 page=int(x['Halaman manual']); steps=re.split(r' \| (?=\d+\.)',x['Manual DEV71 - langkah teks']);assert norm(x['Judul langkah']) in norm(full[page-1]);assert all(norm(re.sub(r'^\d+\.\s*','',s)) in norm(raw[page-1]) for s in steps),page
 note,refs=links.get(page,('No specific evidence association verified in DEV97; review exact UI/API, fields and role.',[]))
 if x['Status indikatif']=='POLICY_BLOCKED':note='Policy decision required; synthetic behavior is not official acceptance.';refs=[]
 records.append({'id':x['ID baseline'],'page':page,'module':x['Modul SINTA'],'title':x['Judul langkah'],'status':x['Status indikatif'],'priority':x['Prioritas tindak lanjut'],'manual_steps':steps,'source_trace':x['Rujukan source'],'gap_original':x['Gap / kontrol'],'support':refs,'review_note':note,'formal_uat':'NOT_RUN'})
# explicit UAT supporting test associations, not automatically accepted.
umap={
'UAT-01':[L('shift opening, duplicate')],'UAT-02':[L('BNS total exact'),L('submit reserves but no physical')],'UAT-03':[L('BNS total exact')],'UAT-04':[L('stock shortage prevents submit')],'UAT-06':[L('BNB grade per denomination')],'UAT-08':[L('TKM requires indicator')],'UAT-10':[L('rate version change rejected')],'UAT-16':[L('CIF merge maker-checker')],'UAT-17':[L('preview and atomic group commit'),B('Import CSV preview + atomic commit')],'UAT-19':[L('shift opening, duplicate')],'UAT-23':[L('DEV13 journal pagination')],
'UAT-171':[L('DEV71 review summary'),B('DEV71 worklist server filter')],'UAT-172':[L('DEV71 historical monitoring'),B('DEV71 historical monitoring period')],'UAT-173':[L('DEV71 payment group drilldown')],'UAT-174':[L('DEV71 merge preview')],'UAT-175':[L('DEV71 rate history')],'UAT-176':[L('DEV71 rate history')],
'UAT-190':[L('DEV76 scoped report locations')],'UAT-191':[L('DEV76 operator display-name')],'UAT-192':[L('DEV77 SQL grouped monitor'),P('DEV77 PostgreSQL grouped monitoring')],'UAT-194':[L('DEV78 weekly and monthly'),B('DEV78 weekly and monthly recap')],'UAT-195':[L('DEV78 aggregate preview matches'),P('DEV78 PostgreSQL aggregate reports')],'UAT-196':[L('DEV09 catalog versioning')],'UAT-197':[L('DEV79 typed document catalogue'),P('DEV79 typed catalogue shadow')],'UAT-198':[L('DEV80 admin invoice history')],'UAT-199':[L('DEV80 exact bank'),P('DEV80 typed administrative master')],'UAT-200':[L('DEV81 ALL analytical report')],'UAT-202':[L('DEV82 admin master audit')],'UAT-203':[L('DEV82 representative lifecycle')],'UAT-204':[B('DEV83 responsive navigation')],'UAT-205':[L('DEV83 range reflects')],'UAT-206':[L('DEV84 analytical stock and rates'),B('DEV84 stock item report filters')],'UAT-207':[L('DEV84 analytical stock and rates'),P('DEV84 exact stock and rate')],'UAT-208':[L('DEV87 payment method')],'UAT-209':[L('DEV87 denomination filter')],'UAT-210':[L('DEV88 CIF history keeps scope')],'UAT-211':[L('DEV89 calendar presets'),L('DEV89 rankings')],'UAT-212':[L('DEV90 scoped history plan')],'UAT-213':[L('DEV91 catalogue rehearsal'),L('DEV91 exact favorites')],'UAT-214':[L('DEV92 combined reconciliation'),L('DEV92 combined write rehearsal')],'UAT-215':[L('DEV93 rich balance reconstruction')],'UAT-216':[L('DEV94 API read/write host'),L('DEV94 loopback HTTP')],'UAT-217':[L('DEV95 bounded sessions'),L('DEV95 XLSX preflight'),L('DEV95 CSV formulas')],'UAT-218':[L('DEV96 canonical delta batches'),L('DEV96 failed native SQL rollback')]
}
urecs=[{'id':x['ID'],'title':x['Skenario'],'status':x['Status UAT'],'priority':x['Prioritas'],'role':x['Role / tipe'],'steps':x['Setup / langkah'],'expected':x['Hasil diharapkan'],'support':[exact(*r) for r in umap.get(x['ID'],[])],'existing_trace':x['Trace']} for x in uat]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest={'schema':1,'audit_version':'0.97.0','source_version':'0.96.0','manual_sha256':sha(manual),'windows_qa_sha256':sha(qa), 'windows_pg_log_sha256':sha(a.pg_log),'local_log_sha256':sha(docs/'test-results-dev96.txt'),'evidence_runs':{k:{'version':'0.96.0' if k=='LOCAL_096' else '0.84.0 HF1','tests':v} for k,v in sets.items()},'manual_pages':records,'uat':urecs}
(root/'scripts/fixtures/acceptance97.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
def write_csv(path,data):
 with path.open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(data[0]));w.writeheader();w.writerows(data)
newrows=[]
for x,y in zip(rows,records):
 newrows.append(dict(x,**{'Audit DEV97 manual':'TITLE_AND_NUMBERED_TEXT_MATCH','Bukti DEV97':'; '.join(r['run']+': '+r['test'] for r in y['support']),'Review DEV97':y['review_note'],'UAT DEV97':'NOT_RUN'}))
write_csv(docs/'SINTA_FEATURE_PARITY_DEV_0.97.csv',newrows)
write_csv(docs/'BACKLOG_DEV_0.97.csv',sorted([{'ID baseline':y['id'],'Modul':y['module'],'Halaman':y['page'],'Langkah':y['title'],'Status':y['status'],'Prioritas':y['priority'],'Bukti terhubung':'; '.join(r['run']+': '+r['test'] for r in y['support']),'Catatan gap':y['review_note'],'Gap register awal':y['gap_original'],'UAT':'NOT_RUN'} for y in records],key=lambda x:(x['Status']=='POLICY_BLOCKED',x['Prioritas'],x['Halaman'])))
write_csv(docs/'UAT_MATRIX_DEV_0.97.csv',[dict(x,**{'Bukti DEV97 (support only)':'; '.join(r['run']+': '+r['test'] for r in y['support']),'Status UAT DEV97':'NOT_RUN'}) for x,y in zip(uat,urecs)])
print('manual',len(records),'steps',sum(len(x['manual_steps']) for x in records),'linked pages',sum(bool(x['support']) for x in records),'linked UAT',sum(bool(x['support']) for x in urecs),'statuses',collections.Counter(x['status'] for x in records),'runs', {k:len(v) for k,v in sets.items()})
