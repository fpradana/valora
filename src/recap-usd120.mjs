import {reportBucket78} from './report-bucket78.mjs';
const positive=x=>typeof x==='string'&&/^[1-9]\d*$/.test(x);
const day=at=>Number.isFinite(Date.parse(at))?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(at)):null;
// An internal synthetic reference, deliberately fixed to one USD denomination/grade.
// Never infer prior rates from a current master. Capture only at successful submission.
export function captureUsdReference(s,t,at){
 if(day(at)!==t.business_date||!['BNS','BNB'].includes(t.direction))return null;
 const rs=s.rates.filter(r=>r.tenant===t.tenant&&r.branch===t.branch&&r.currency==='USD'&&r.face==='100'&&r.grade==='A'&&r.quote_unit==='1'&&r.active===true);
 if(rs.length!==1)return null;
 const r=rs[0],rate=t.direction==='BNS'?r.sell:r.buy;
 if(!positive(rate)||!Number.isSafeInteger(r.version)||r.version<1||!Number.isFinite(Date.parse(r.as_of))||Date.parse(r.as_of)>Date.parse(at))return null;
 return {policy:'USD100A_AT_SUBMIT_V1',rate_id:r.id,version:r.version,rate,tenant:t.tenant,branch:t.branch,direction:t.direction,as_of:r.as_of,captured_at:at};
}
export function usdCents(t){
 if(!positive(t.total_idr)||!Array.isArray(t.lines)||!t.lines.length)return null;
 if(t.lines.every(l=>l.currency==='USD')){
  if(!t.lines.every(l=>positive(l.volume_fc)&&positive(l.rate)&&positive(l.subtotal_idr)&&BigInt(l.volume_fc)*BigInt(l.rate)===BigInt(l.subtotal_idr)))return null;
  if(t.lines.reduce((n,l)=>n+BigInt(l.subtotal_idr),0n)!==BigInt(t.total_idr))return null;
  return t.lines.reduce((n,l)=>n+BigInt(l.volume_fc)*100n,0n);
 }
 const r=t.usd_reference;
 if(!r||r.policy!=='USD100A_AT_SUBMIT_V1'||typeof r.rate_id!=='string'||!r.rate_id||!positive(r.rate)||!Number.isSafeInteger(r.version)||r.version<1||r.tenant!==t.tenant||r.branch!==t.branch||r.direction!==t.direction||day(r.captured_at)!==t.business_date||!Number.isFinite(Date.parse(r.as_of))||Date.parse(r.as_of)>Date.parse(r.captured_at))return null;
 const rate=BigInt(r.rate);return (BigInt(t.total_idr)*100n*2n+rate)/(2n*rate);
}
const usd=n=>`${n/100n}.${String(n%100n).padStart(2,'0')}`;
export function withUsdRecap(p,ts){
 if(p.code!=='SUMMARY'||p.filter.usd_equivalent!=='RECORDED')return p;
 const groups=new Map();
 for(const t of ts){const k=reportBucket78(t.business_date,p.filter.bucket),g=groups.get(k)||{cents:0n,missing:0};const n=usdCents(t);if(n===null)g.missing++;else g.cents+=n;groups.set(k,g);}
 // Keep legacy frequency columns at the end, and the first eight columns stable.
 return {...p,columns:[...p.columns.slice(0,-2),'Ekuivalen USD (internal)','Transaksi tanpa referensi USD',...p.columns.slice(-2)],rows:p.rows.map(r=>{const g=groups.get(r[0]);return [...r.slice(0,-2),g.missing?'Tidak tersedia':usd(g.cents),g.missing,...r.slice(-2)]}),note:p.note+' Ekuivalen USD internal: volume tercatat untuk transaksi USD saja; lainnya total IDR dibagi kurs USD 100 grade A sesuai arah yang dibekukan saat submit, pembulatan sen per transaksi. Jika satu transaksi tidak memiliki referensi valid, ekuivalen seluruh kelompok tidak tersedia. Bukan kurs atau laporan resmi regulator.'};
}
