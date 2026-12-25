import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { nativeWorkspacePages } from '../src/workspace-registry9919.mjs';
const read = (root,path) => JSON.parse(readFileSync(resolve(root,path), 'utf8'));
export const reportCodes = ['ALL','CONSOLIDATED','SUMMARY','RATES','PAYMENT','DENOMINATION','UKA_STOCK','THRESHOLD','TKT','TKM','UNDERLYING','SIPESAT','LKU','GOAML'];
const exact = new Map(Object.entries({
 'Admin — Tambah pengguna':'settings/accounts/create', 'Admin — Tambah cabang':'settings/branches/create', 'Admin — Tambah loket':'settings/locations/create',
 'Posisi inventaris':'stock/position', 'Posisi kas & shift':'cash/position', 'Kas & shift':'cash',
 'Inventory — Count saved':'stock/count', 'BNS — Threshold review':'exchange/draft/[id]/informasi-dokumen',
 'BNB — Validasi':'exchange/draft/[id]/pembayaran', 'BNS — Validasi':'exchange/draft/[id]/pembayaran',
 'Manager — Report snapshot':'reports/snapshot/[id]', 'Report — Ekspor internal':'reports/snapshot/[id]', 'Report — Ekspor tercatat':'reports/snapshot/[id]',
 'Import — Hasil parsial':'imports/batch/[id]', 'Import — Batas 500 baris':'imports/batch/[id]',
 'Compliance — KYC note entry':'kyc-review/request/[id]', 'Compliance — KYC note required':'kyc-review/request/[id]', 'Compliance — KYC note saved':'kyc-review/request/[id]', 'KYC — Catatan tersimpan':'kyc-review/request/[id]',
 'Screening — Catatan tersimpan':'compliance/screenings/[id]', 'AML — Catatan tersimpan':'compliance/cases/[id]',
 'Tampilan & tema':'settings', 'Preferensi tampilan':'help', 'Akses ditolak':null,
}));
const families = [
 [/warisan cabang|identifier|integrasi|konfigurasi/i,'settings/config'],
 [/preferensi tampilan|tampilan.*tema/i,'help'],
 [/profil KUPVA|legal|perizinan|rekening/i,'settings/legal'],
 [/organisasi|tambah cabang|tambah loket/i,'settings/org'], [/Admin — Reset tercatat/i,'settings/accounts'],
 [/Manager — Status pembayaran/i,'cash/pending'],
 [/administration|pengguna|permission|reset akses|nonaktifkan akun|akun nonaktif|ubah role/i,'settings/accounts'],
 [/master|pecahan validasi|grade baru/i,'settings/master'],
 [/pengaturan nota/i,'settings/invoice'], [/^dokumen$/i,'settings/documents'],
 [/laporan|report|goAML|SIPESAT|LKU/i,'reports'],
 [/dashboard|ringkasan.*responsif|executive overview/i,'dashboard'],
 [/monitoring|branch monitoring/i,'monitoring'],
 [/stock count|konflik snapshot|stock opname/i,'stock/count'], [/inventory.*transfer/i,'stock/transfer'],
 [/saldo awal UKA/i,'stock/opening'], [/riwayat inventaris/i,'stock/history'], [/inventaris|inventory/i,'stock'],
 [/rekonsiliasi|reconciliation|^Cash — (Ajukan adjustment|Adjustment)/i,'cash/reconciliation'], [/shift/i,'cash/shifts'], [/pembayaran tertunda/i,'cash/pending'], [/cash|mutasi kas/i,'cash/movements'],
 [/accounting|akuntansi/i,'accounting'], [/audit/i,'audit'],
 [/import.*retry|preview batch/i,'imports/batch/[id]'], [/impor/i,'imports'],
 [/detail screening/i,'compliance/screenings/[id]'], [/detail case AML/i,'compliance/cases/[id]'],
 [/screening & AML/i,'compliance'], [/aturan screening/i,'compliance/rules'], [/screening/i,'compliance/screenings'], [/watchlist/i,'compliance/watchlist'], [/case AML|^AML/i,'compliance/cases'],
 [/pengajuan KYC/i,'kyc-review/request/[id]'], [/review KYC|compliance.*KYC|^KYC/i,'kyc-review'],
 [/^Nasabah — Registrasi/i,'customers/register'], [/profil KYC/i,'customers/[id]/kyc'], [/identitas nasabah/i,'customers/[id]/identity'], [/riwayat nasabah/i,'customers/[id]/history'], [/nasabah|CIF/i,'customers'],
 [/nota untuk review/i,'review/[id]/invoice'], [/pemeriksaan transaksi/i,'review/[id]/detail'], [/manager.*threshold|review transaksi|review queue|review decision|approval|request correction|review approved|returned for correction/i,'review'],
 [/arsip jurnal/i,'journal/archives'], [/nota transaksi/i,'journal/[id]/invoice'], [/settlement|detail transaksi|payment readiness/i,'journal/[id]/detail'], [/jurnal/i,'journal'],
 [/papan kurs/i,'rates/board'], [/kurs/i,'rates'], [/penukaran|^draft/i,'exchange'], [/bantuan/i,'help']
];
export function candidate(label) {
 if (exact.has(label)) return exact.get(label);
 if (/^(Login|Lupa kata sandi|Permintaan pemulihan|Sesi kedaluwarsa|Pilih akun demo)/i.test(label)) return '/';
 const code = label.match(/ — Laporan ([A-Z][A-Z_]+)$/)?.[1];
 if (reportCodes.includes(code) || /^(goAML|LKU) —/.test(label)) return 'reports/[reportCode]';
 if (/^(BNB|BNS) —/.test(label)) {
   if (/jurnal setelah|pengajuan diterima|diajukan/i.test(label)) return 'journal';
   const step=/rincian valas/i.test(label)?'rincian-valas':/konfirmasi|dialog/i.test(label)?'konfirmasi':/dokumen|underlying/i.test(label)?'informasi-dokumen':/pembayaran|alokasi|dua metode/i.test(label)?'pembayaran':/nasabah/i.test(label)?'nasabah':null;
   return step?'exchange/draft/[id]/'+step:'exchange';
 }
 return families.find(([match])=>match.test(label))?.[1];
}
const known=new Map([...[[["64:1665","64:4178"],"/workspace/settings/org"],[["202:10288","202:11227","64:2668","64:5001"],"/workspace/settings/legal"]].flatMap(([ids,path])=>ids.map(id=>[id,path])),...[[["56:2875","56:5871"],"/workspace/kyc-review"],[["56:3073","56:6034"],"/workspace/compliance"],[["190:9914","190:11572","189:10583","189:12933"],"/workspace/reports/[reportCode]"]].flatMap(([ids,path])=>ids.map(id=>[id,path])),...[[["113:5084","113:7452","113:10123"],"/workspace/journal/[id]/detail"],[["117:5459","117:6587","117:7653"],"/workspace/reports"],[["80:3873","64:1863","64:4335"],"/workspace/settings/master"]].flatMap(([ids,path])=>ids.map(id=>[id,path])),...[[["180:6930","180:10499","180:15001"],"/workspace/customers/register"],[["184:7600","184:9669","184:12072"],"/workspace/settings/accounts/create"]].flatMap(([ids,path])=>ids.map(id=>[id,path])),...[[["20:789","48:1109","48:1469"],"/workspace/dashboard"],[["15:2692","56:2047","56:5164"],"/workspace/cash/position"],[["15:2989","56:2390","56:5451"],"/workspace/accounting"],[["15:2369","56:1683","56:4868"],"/workspace/stock/position"]].flatMap(([ids,path])=>ids.map(id=>[id,path])),...['15:1124','55:2177','55:3747','15:1403','55:2611','55:4097','117:5322','117:6484','117:7569'].map(id=>[id,'/workspace/dashboard']),...['80:5753','63:1650','63:4092'].map(id=>[id,'/workspace/journal/[id]/detail']),...['15:448','55:1325','55:3057'].map(id=>[id,'/workspace/dashboard']),...['92:3950','92:5268','92:6435','86:3014','86:3918','86:5010'].map(id=>[id,'/workspace/journal']),...['182:9116','182:12276','182:15156','182:9483','182:13377','182:15822'].map(id=>[id,'/workspace/dashboard']),...['209:13051','210:14071','210:20183','152:8030','152:12407','152:16565'].map(id=>[id,'/workspace/customers']),['92:3791','/workspace/dashboard'],['92:5088','/workspace/dashboard'],['92:6291','/workspace/dashboard'],['189:9096','/workspace/settings/config'],['189:8853','/workspace/reports/[reportCode]'],['92:4264','/workspace/exchange/draft/[id]/rincian-valas'],['97:5927','/workspace/exchange/draft/[id]/pembayaran'],['104:11195','/workspace/exchange/draft/[id]/pembayaran']]);
export function buildRouteMap(root=process.cwd()) {
 const paths=new Set(nativeWorkspacePages.map(p=>'/workspace'+(p?'/'+p:'')));paths.add('/');
 const nodes=new Set(),keys=new Set(),rows=[];
 for(const edition of ['Classic','Purity','Aura']) {
  for(const [label,frames] of Object.entries(read(root,'docs/figma-v20/'+edition+'.json'))) {
   for(const [width,id] of frames) {
    if(![1440,1280,1024].includes(width)||!/^[0-9]+:[0-9]+$/.test(id))throw Error('Invalid Figma frame '+id);
    const key=JSON.stringify([edition,width,label]);if(nodes.has(id)||keys.has(key))throw Error('Duplicate Figma frame '+id);nodes.add(id);keys.add(key);
    const c=candidate(label),path=known.get(id)||(c==='/'?'/':c?'/workspace/'+c:'');
    if(path&&!paths.has(path))throw Error('Unregistered route '+path+' for '+label);
    if(path&&!existsSync(resolve(root,'app/(workspace)'+(path==='/'?'':path)+'/page.tsx')))throw Error('Missing route page '+path);
    rows.push({edition,viewport:width,figma_node:id,screen:label,route_candidate:path,mapping_evidence:known.has(id)?'CONTEXT_READ':path?'FAMILY_CANDIDATE':'UNVERIFIED'});
   }
  }
 }
 return rows;
}
export function toCsv(rows){const fields=['edition','viewport','figma_node','screen','route_candidate','mapping_evidence'];return fields.join(',')+'\n'+rows.map(row=>fields.map(k=>'"'+String(row[k]).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const rows=buildRouteMap();writeFileSync('docs/figma-v20/route-map.csv',toCsv(rows));console.log(rows.length,'frames; unresolved',rows.filter(r=>!r.route_candidate).length);
}
