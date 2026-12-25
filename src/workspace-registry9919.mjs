// UI route inventory; authorization remains in allowedRoute and the scoped API.
import {menus,steps,parseWorkspaceRoute,routeCapability,workspacePath} from './workspace-route9915.mjs';
const title={dashboard:'Ringkasan',exchange:'Transaksi valas',imports:'Import transaksi',journal:'Jurnal transaksi',rates:'Kurs & harga',stock:'Inventaris',cash:'Kas & shift',accounting:'Akuntansi',customers:'Nasabah',review:'Worklist review','kyc-review':'Review KYC',compliance:'Kepatuhan',reports:'Laporan & analitik',audit:'Jejak audit',monitoring:'Monitoring cabang',settings:'Pengaturan',help:'Pusat bantuan'};
const tabs={stock:{position:'Posisi stok',opening:'Stok awal',count:'Hitung fisik',transfer:'Transfer stok',history:'Riwayat stok'},cash:{position:'Posisi kas',movements:'Mutasi kas',shifts:'Shift',reconciliation:'Rekonsiliasi',pending:'Settlement tertunda'},settings:{accounts:'Pengguna & akses',org:'Organisasi',master:'Master data',config:'Konfigurasi',invoice:'Template nota',documents:'Jenis dokumen',legal:'Perizinan & bank'},compliance:{screenings:'Screening',watchlist:'Watchlist',cases:'Case AML',rules:'Aturan'},rates:{board:'Papan kurs'},journal:{archives:'Arsip transaksi'}};
const wizardNames=['Nasabah','Rincian valas','Pembayaran','Informasi & dokumen','Konfirmasi'];
const customerNames={kyc:'Profil KYC',identity:'Identitas',history:'Riwayat transaksi'};
// Each entry has an actual App Router page; [id] and [reportCode] are opaque path segments.
export const nativeWorkspacePages=Object.freeze([
 '',...menus,...Object.entries(tabs).flatMap(([menu,items])=>Object.keys(items).map(tab=>`${menu}/${tab}`)),
 ...steps.map(step=>`exchange/draft/[id]/${step}`),
 ...['journal','review'].flatMap(menu=>['detail','invoice'].map(tab=>`${menu}/[id]/${tab}`)),
 ...['journal','review'].map(menu=>`${menu}/[id]/settlement/[leg]`),
 'rates/[id]/edit','rates/[id]/bulk','settings/master/[id]/status',...['accounts','branches','locations','master'].map(x=>`settings/${x}/create`),
 'customers/register','customers/merge',...Object.keys(customerNames).map(tab=>`customers/[id]/${tab}`),
 'imports/batch/[id]','reports/[reportCode]','reports/snapshot/[id]',
 'kyc-review/request/[id]','compliance/screenings/[id]','compliance/cases/[id]',
]);
export function workspaceBreadcrumb(route){
 if(!route)return ['Workspace'];
 const menu=routeCapability(route),base=Object.hasOwn(title,menu)?title[menu]:null;if(!base)return ['Workspace'];
 const trail=['Workspace',base];
 if(route.page==='wizard')return [...trail,'Draft',(Number.isInteger(route.step)&&route.step>=0&&route.step<wizardNames.length?wizardNames[route.step]:'Nasabah')];
 if(route.page==='admin-create')return [...trail,({account:'Tambah pengguna',branch:'Tambah cabang',location:'Tambah loket',rate:'Tambah pecahan / grade'})[route.tab]||'Administrasi'];
 if(route.page==='rate-bulk')return [...trail,'Perubahan kurs massal'];
 if(route.page==='master-status')return [...trail,'Master data','Perubahan status'];
 if(route.page==='rate-edit')return [...trail,'Ubah kurs'];
 if(route.page==='customer-merge')return [...trail,'Penggabungan CIF'];
 if(route.page==='settlement')return [...trail,'Detail transaksi','Catat pembayaran'];
 if(route.page==='customer-register')return [...trail,'Registrasi nasabah'];
 if(route.page==='customer-detail')return [...trail,'Detail nasabah',(Object.hasOwn(customerNames,route.tab)?customerNames[route.tab]:'Profil')];
 if(route.page==='detail'||route.page==='invoice')return [...trail,route.page==='detail'?'Detail transaksi':'Nota transaksi'];
 if(route.entity==='batch')return [...trail,'Detail batch'];
 if(route.entity==='snapshot')return [...trail,'Snapshot laporan'];
 if(route.entity==='request')return [...trail,'Pengajuan KYC'];
 if(route.entity==='screening')return [...trail,'Screening','Detail screening'];
 if(route.entity==='case')return [...trail,'Case AML','Detail case'];
 if(route.page==='reports'&&route.tab)return [...trail,'Preview laporan'];
 if(Object.hasOwn(tabs,menu)&&Object.hasOwn(tabs[menu],route.tab))trail.push(tabs[menu][route.tab]);
 return trail;
}
export function routeInventory(){return nativeWorkspacePages.map(pattern=>{const sample='/workspace'+(pattern?'/'+pattern.replace('[id]','demo-id').replace('[reportCode]','SUMMARY').replace('[leg]','demo-leg'):'');const route=parseWorkspaceRoute(sample);if(!route)throw Error('Route registry tidak cocok: '+pattern);return {pattern:'/workspace'+(pattern?'/'+pattern:''),sample,canonical:workspacePath(route),capability:routeCapability(route),breadcrumb:workspaceBreadcrumb(route).join(' / ')};});}
