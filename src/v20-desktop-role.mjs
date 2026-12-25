// Presentation-only model for the desktop executive and control workspaces.
// Counts and branch rows come from existing scoped responses; missing data is not zero.
const val=v=>v??'—';
const configs={
 Compliance:[['review','Worklist transaksi','Review sesuai scope','pending_review'],['kyc-review','Review KYC','Pengkinian profil','pending_kyc'],['compliance','Screening & AML','Pemeriksaan manual','screenings'],['audit','Jejak audit','Riwayat event']],
 Admin:[['settings','Pengguna & organisasi','Akun, role, cabang, loket'],['rates','Master kurs','Valuta dan harga'],['stock','Inventaris UKA','Posisi dan reservasi'],['monitoring','Monitoring cabang','Aktivitas lintas cabang'],['reports','Laporan internal','Katalog dan snapshot'],['audit','Jejak audit','Kontrol perubahan']]
};
export function roleDesktopActions(role,analytics={},actions=[],theme='classic'){
 const allowed=new Set(actions.map(([page])=>page));
 const r=analytics.roleData||{};
 const items=[...(configs[role]||[])];
 if(role==='Compliance'&&theme==='aura')items.splice(3,0,['compliance','Case AML','Case terbuka','open_cases']);
 return items.filter(([page])=>allowed.has(page)).map(([page,label,description,key])=>({page,label,description,value:key?val(key==='pending_review'?analytics.pending_review:r[key]):null}));
}
export function countComposition(counts={}){
 const parse=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:typeof v==='string'&&/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))?Number(v):null;
 const bns=parse(counts.bns),bnb=parse(counts.bnb);
 const total=bns===null||bnb===null?null:bns+bnb;
 if(total===null||!Number.isSafeInteger(total)||!total)return {bns:val(bns),bnb:val(bnb),percent:null};
 return {bns,bnb,percent:Math.round(bns/total*1000)/10};
}
export function scopedBranchRows(analytics={}){return (Array.isArray(analytics.branches)?analytics.branches:[]).map(b=>({label:val(b.branch),count:val(b.count),volume:val(b.volume)}));}
