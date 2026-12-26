// DEV15 internal analytical report contract. No new regulatory definitions.
import {createHash} from 'node:crypto';
import {DomainError} from './domain.mjs';
const need=(ok,msg)=>{if(!ok)throw new DomainError('INVALID_REPORT_FILTER',msg,422)};
export const currencyReport=code=>['ALL','CONSOLIDATED','SUMMARY'].includes(code);
export const stockRateReport=code=>['UKA_STOCK','RATES'].includes(code);
export const exactItemReport87=code=>stockRateReport(code)||code==='DENOMINATION';
export const matchPayment87=(l,f={})=>!f.method||l.method===f.method;
export const matchStockRate84=(r,f={})=>(!f.currency||r.currency===f.currency)&&(!f.face||String(r.face)===f.face)&&(!f.grade||r.grade===f.grade);
const nonTx=new Set(['UKA_STOCK','RATES','SIPESAT','THRESHOLD','TKT','TKM','GOAML']);
export const transactionReport=code=>!nonTx.has(code);
export function report15Filter(code,q,filter,today){
 const f={...filter};
 if(q.usd_equivalent!==undefined&&q.usd_equivalent!==''){need(code==='SUMMARY'&&q.usd_equivalent==='RECORDED','Ekuivalen USD hanya untuk rekap analitik dengan referensi tercatat.');f.usd_equivalent=q.usd_equivalent;}
 if(q.layout!==undefined&&q.layout!==''){need(code==='CONSOLIDATED'&&q.layout==='LINES','Tampilan pecahan hanya untuk konsolidasi.');f.layout=q.layout;}
 if(q.bucket!==undefined&&q.bucket!==''){need(code==='SUMMARY','Pengelompokan periode hanya untuk rekap transaksi.');need(['DAY','WEEK','MONTH'].includes(q.bucket),'Periode rekap tidak valid.');f.bucket=q.bucket;}
 if(q.search!==undefined&&q.search!==''){need(['ALL','CONSOLIDATED'].includes(code),'Pencarian nama/resi hanya untuk Semua Transaksi dan Konsolidasi.');need(typeof q.search==='string'&&q.search.trim().length>0&&q.search.length<=80&&q.search.trim().toUpperCase().length<=80&&!/[\u0000-\u001f\u007f]/.test(q.search),'Pencarian nama/resi maksimal 80 karakter tanpa karakter kontrol.');f.search=q.search.trim().toUpperCase();}
 if(q.receipt!==undefined&&q.receipt!==''){need(transactionReport(code),'Pencarian resi hanya untuk laporan transaksi.');need(typeof q.receipt==='string'&&/^[A-Za-z0-9_./-]{1,80}$/.test(q.receipt.trim()),'Referensi resi tidak valid.');f.receipt=q.receipt.trim().toUpperCase();}
 if(q.workflow!==undefined&&q.workflow!==''){need(transactionReport(code),'Status workflow hanya untuk laporan transaksi.');need(typeof q.workflow==='string'&&['SUBMITTED','FINANCIAL_REVIEW'].includes(q.workflow),'Status workflow tidak valid.');f.workflow=q.workflow;}
 if(q.currency!==undefined&&q.currency!==''){need(currencyReport(code)||exactItemReport87(code),'Filter valuta tidak berlaku untuk laporan ini.');need(typeof q.currency==='string'&&/^[A-Z]{3}$/.test(q.currency),'Kode valuta harus tiga huruf kapital.');f.currency=q.currency;}

 for(const [key,pattern] of [['face',/^[1-9]\d{0,8}$/],['grade',/^[A-Z0-9]{1,8}$/]])if(q[key]!==undefined&&q[key]!==''){need(exactItemReport87(code),'Filter pecahan/grade hanya untuk stok, kurs dan per pecahan.');need(typeof q[key]==='string'&&pattern.test(q[key]),'Filter '+key+' tidak valid.');f[key]=q[key];}
 if(q.method!==undefined&&q.method!==''){need(code==='PAYMENT','Filter metode hanya untuk laporan metode pembayaran.');need(['CASH','BANK'].includes(q.method),'Metode pembayaran tidak valid.');f.method=q.method;}
 if(code==='UKA_STOCK'){need(!f.from&&!f.to,'Stok adalah posisi saat ini; kosongkan tanggal.');}
 if(['UKA_STOCK','RATES','SIPESAT'].includes(code))need(!f.direction,'Jenis transaksi tidak berlaku untuk laporan ini.');
 for(const [key,allowed] of [['payment',['VERIFIED','UNPAID','PARTIAL']],['physical',['HANDED_OVER','PENDING']]]){
  if(q[key]!==undefined&&q[key]!==''){need(transactionReport(code),key+' tidak berlaku untuk laporan ini.');need(typeof q[key]==='string'&&allowed.includes(q[key]),'Status '+key+' tidak valid.');f[key]=q[key];}
 }
 if(code==='LKU'){const y=(f.from||f.to||today).slice(0,4);f.from||=y+'-01-01';f.to||=y+'-12-31';need(f.from.slice(0,4)===f.to.slice(0,4),'LKU hanya satu tahun kalender.');}
 return f;
}
export function matchReport15(t,f,code){return (code!=='DENOMINATION'||(!f.currency&&!f.face&&!f.grade)||(t.lines||[]).some(l=>matchStockRate84(l,f)))&&(!f.method||(t.legs||[]).some(l=>matchPayment87(l,f)))&&(!f.search||[t.invoice_no,t.customer_label].some(v=>String(v??'').toUpperCase().includes(f.search)))&& (!f.receipt||String(t.invoice_no||'').toUpperCase().includes(f.receipt))&&(!f.workflow||t.workflow===f.workflow)&&(!f.currency||(t.lines||[]).some(l=>l.currency===f.currency))&&(!f.payment||t.payment===f.payment)&&(!f.physical||(f.physical==='PENDING'?t.physical!=='HANDED_OVER':t.physical===f.physical));}
const sum=(a,f)=>String(a.reduce((v,x)=>v+BigInt(f(x)||0),0n));
export function finalizeReport15(p,ts){
 const tx=transactionReport(p.code);const legs=ts.flatMap(t=>t.legs||[]);
 const metrics=tx?{transactions:ts.length,submitted_idr:sum(ts,t=>t.total_idr),realized_idr:sum(legs,l=>l.realized_idr),paid:ts.filter(t=>t.payment==='VERIFIED').length,handed_over:ts.filter(t=>t.physical==='HANDED_OVER').length}:{rows:p.rows.length};
 if(p.code==='DENOMINATION'&&(p.filter.currency||p.filter.face||p.filter.grade))metrics.selected_subtotal_idr=sum(ts.flatMap(t=>t.lines||[]).filter(l=>matchStockRate84(l,p.filter)),l=>l.subtotal_idr);
 if(p.code==='PAYMENT'&&p.filter.method){const selected=legs.filter(l=>matchPayment87(l,p.filter));metrics.selected_allocated_idr=sum(selected,l=>l.allocated_idr);metrics.selected_realized_idr=sum(selected,l=>l.realized_idr);}
 return fingerprintReport15(p,metrics);
}
export function fingerprintReport15(p,metrics){
 const out={...p,definition_version:4,metrics};
 // Fingerprint only stable report content, not clock or object key insertion order.
 out.preview_hash=createHash('sha256').update(JSON.stringify([out.code,out.definition_version,Object.entries(out.filter).sort(([a],[b])=>a.localeCompare(b)),out.columns,out.rows,out.metrics,out.note])).digest('hex');
 return out;
}
