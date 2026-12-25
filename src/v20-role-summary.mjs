// Presentation-only adapter. Consume server-scoped aggregates; never create demo balances,
// derive a permission, or substitute pending operations for pending reviews.
const ROLES=Object.freeze({
 Manager:{title:'Monitoring operasional',action:'review',label:'Antrean review'},
 Owner:{title:'Ringkasan kinerja bisnis',action:'reports',label:'Laporan agregat'},
 Compliance:{title:'Pengawasan kepatuhan',action:'review',label:'Antrean kepatuhan'},
 Admin:{title:'Administrasi sistem',action:'settings',label:'Kontrol administratif'}
});
export const hasV20RoleSummary=role=>Object.hasOwn(ROLES,role);
export function roleSummaryV20(role,data={},analytics={},actions=[]){
 if(!hasV20RoleSummary(role))return null;
 const r=analytics.roleData||{},c=data.counts||{},cfg=ROLES[role];
 const financial=role==='Manager'||role==='Owner';
 const value=(v)=>v==null?'—':v;
 const metric=(label,v,kind='count')=>({label,value:value(v),kind});
 const metrics=financial?[metric('Volume diajukan',data.volume_idr,'money'),metric('Transaksi',c.all),metric(role==='Manager'?'Perlu review':'Review tertunda',analytics.pending_review),metric('Kas fisik simulasi',data.cash_idr,'money')]:role==='Compliance'?[metric('Review transaksi',analytics.pending_review),metric('Pengkinian KYC',r.pending_kyc),metric('Screening tertunda',r.screenings),metric('Case AML',r.open_cases)]:[metric('Akun aktif',r.active_accounts),metric('Cabang aktif',r.branches),metric('Loket aktif',r.locations),metric('Kurs aktif',r.rates)];
 const rows=financial?(Array.isArray(analytics.branches)?analytics.branches:[]).map(b=>({label:b.branch??'—',value:value(b.count),unit:'transaksi',detail:value(b.volume),kind:'money'})):role==='Compliance'?[{label:'Dokumen menunggu',value:value(r.pending_documents),detail:'Periksa dokumen'},{label:'Merge CIF',value:value(r.pending_merges),detail:'Perlu review'},{label:'Watchlist sintetis',value:value(r.watchlist),detail:'Daftar internal'}]:[{label:'Cabang aktif',value:value(r.branches),detail:'Organisasi'},{label:'Loket aktif',value:value(r.locations),detail:'Organisasi'},{label:'Akun aktif',value:value(r.active_accounts),detail:'Akses'}];
 const note=role==='Manager'?`${value(analytics.pending_review)} transaksi perlu review · ${value(r.open_shifts)} shift terbuka · ${value(r.low_stock)} posisi stok rendah`:role==='Owner'?'Volume diajukan bukan pendapatan atau laba.':role==='Compliance'?'Tidak ada keputusan AML otomatis atau pengiriman regulator.':'Mode simulasi · produksi terkunci · akses berbasis role';
 return {title:cfg.title,section:financial?'Kinerja cabang':'Status kontrol',metrics,rows,note,primary:actions.some(([p])=>p===cfg.action)?{page:cfg.action,label:cfg.label}:null};
}
