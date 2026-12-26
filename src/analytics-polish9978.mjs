// Presentation only. Do not mutate filters, report fingerprints or financial values.
import {formatWib} from './display-format.mjs';
const filterLabels={view:'Tampilan',from:'Dari tanggal',to:'Sampai tanggal',branch:'Cabang',location:'Loket',direction:'Jenis transaksi',bucket:'Periode rekap',layout:'Rincian konsolidasi',receipt:'Nomor resi',search:'Nama nasabah / resi',workflow:'Workflow',payment:'Pembayaran',physical:'Serah fisik',currency:'Valuta',face:'Pecahan',grade:'Grade',method:'Metode pembayaran',usd_equivalent:'Ekuivalen USD internal'};
const values={view:{SUMMARY:'Ringkas',EXTENDED:'Rinci',ANALYTIC:'Analitik'},bucket:{DAY:'Harian',WEEK:'Mingguan',MONTH:'Bulanan'},layout:{LINES:'Per pecahan'},workflow:{SUBMITTED:'Diajukan',FINANCIAL_REVIEW:'Review finansial'},payment:{UNPAID:'Belum dibayar',PARTIAL:'Sebagian',VERIFIED:'Lunas'},physical:{PENDING:'Belum diserahkan',HANDED_OVER:'Diserahkan'},method:{CASH:'Tunai',BANK:'Transfer bank'},usd_equivalent:{RECORDED:'Referensi tercatat saat transaksi'}};
export function appliedReportParameters(filter){
 if(!filter||typeof filter!=='object'||Array.isArray(filter))return [];
 return Object.entries(filterLabels).filter(([k])=>typeof filter[k]==='string'&&filter[k]!=='').map(([k,label])=>({key:k,label,value:k==='from'||k==='to'?formatWib(filter[k]):Object.hasOwn(values[k]||{},filter[k])?values[k][filter[k]]:filter[k]}));
}
// Parameters the PDF and printable HTML headers do not already spell out.
export function exportExtraParameterText(filter){
 return appliedReportParameters(filter).filter(p=>['view','layout','usd_equivalent'].includes(p.key)).map(p=>p.label+': '+p.value).join(' | ');
}
const metricLabels={transactions:'Transaksi unik',submitted_idr:'Volume diajukan',realized_idr:'Pembayaran aktual',paid:'Lunas',handed_over:'Serah fisik',rows:'Jumlah baris',selected_subtotal_idr:'Subtotal pecahan terpilih',selected_allocated_idr:'Alokasi metode terpilih',selected_realized_idr:'Realisasi metode terpilih'};
export function reportMetricItems(metrics){
 if(!metrics||typeof metrics!=='object'||Array.isArray(metrics))return [];
 return Object.entries(metrics).map(([key,value])=>{let display='—';if((typeof value==='string'&&/^-?\d+$/.test(value))||(typeof value==='number'&&Number.isSafeInteger(value))||typeof value==='bigint'){display=new Intl.NumberFormat('id-ID').format(BigInt(value));if(key.endsWith('_idr'))display='Rp'+display}return {key,label:Object.hasOwn(metricLabels,key)?metricLabels[key]:key,display,amount:key.endsWith('_idr')};});
}
// Integer arithmetic retains exact financial quantities, even beyond Number.MAX_SAFE_INTEGER.
export function chartScale(rows,key){
 const peak=rows.reduce((m,row)=>BigInt(row[key])>m?BigInt(row[key]):m,0n);
 return {peak,percent:value=>peak===0n?0:Number(BigInt(value)*10000n/peak)/100};
}
