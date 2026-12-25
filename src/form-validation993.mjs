import {resolveDialogFields} from './operational-preflight998.mjs';
import {validDate} from './calendar.mjs';
// UX preflight only. Server authorization, optimistic concurrency and domain rules remain authoritative.
export function requiredText(value,label,max=200){
 if(typeof value!=='string'||!value.trim())return `${label} wajib diisi.`;
 if(value.length>max)return `${label} maksimal ${max} karakter.`;
 return '';
}
export function positiveInteger(value,label,max=999999999999999999n){
 if(typeof value!=='string'||! /^(0|[1-9]\d{0,17})$/.test(value))return `${label} harus angka bulat (maks. 18 digit, tanpa pemisah).`;
 if(BigInt(value)===0n)return `${label} harus lebih besar dari nol.`;
 if(BigInt(value)>max)return `${label} maksimal ${max.toLocaleString('id-ID')}.`;
 return '';
}
export function reviewRequired(t,info){return info.scenario==='REVIEW'||info.tkm_active||!!t.import_group_id||['REPRESENTATIVE','COURIER'].includes(t.representation)}
export function initialWizardStep(t){if(!t.customer_id)return 0;if(!t.lines.length)return 1;if(!t.legs.length)return 2;if(!t.source_funds?.trim()||!t.purpose?.trim()||((t.scenario==='REVIEW'||t.tkm_active||t.import_group_id||['REPRESENTATIVE','COURIER'].includes(t.representation))&&t.documents!=='COMPLETE_DEMO'))return 3;return 4}
export function wizardErrors(step,{t,lines,legs,info,rates,rep},advance=true){
 const errors={};const put=(key,msg)=>{if(msg)errors[key]=msg};
 if(step===0){
  if(!t.customer_id){if(advance)put('customer','Pilih nasabah sebelum melanjutkan.');return errors}
  if(!['SELF','REPRESENTATIVE','COURIER'].includes(rep.representation))put('representation','Pilih kehadiran nasabah.');
  if(rep.representation!=='SELF'){
   put('representative_name',requiredText(rep.representative_name,'Nama perwakilan',80));
   put('representative_ref',requiredText(rep.representative_ref,'Referensi perwakilan',40)||(!/^DEMO-[A-Za-z0-9-]{3,34}$/.test(rep.representative_ref.trim())?'Gunakan referensi DEMO-... (3–34 karakter setelah awalan).':''));
   put('relationship',requiredText(rep.relationship,'Hubungan',80));
  }
 }else if(step===1){
  if(lines.length<1||lines.length>30)put('lines','Isi 1 sampai 30 pecahan.');
  const seen=new Set();lines.forEach((l,i)=>{const key=`rate-${i}`;if(!rates.some(r=>r.id===l.rate_id&&r.active!==false))put(key,'Pilih kurs yang tersedia.');else if(seen.has(l.rate_id))put(key,'Gabungkan pecahan yang sama dalam satu baris.');seen.add(l.rate_id);put(`pieces-${i}`,positiveInteger(l.pieces,'Jumlah lembar',100000n))});
 }else if(step===2){
  if(legs.length<1||legs.length>8)put('allocation','Isi 1 sampai 8 metode pembayaran.');
  legs.forEach((l,i)=>{if(!['CASH','BANK'].includes(l.method))put(`method-${i}`,'Pilih metode pembayaran.');put(`amount-${i}`,positiveInteger(l.allocated_idr,'Alokasi IDR'))});
  if(!Object.keys(errors).length&&legs.reduce((a,l)=>a+BigInt(l.allocated_idr),0n)!==BigInt(t.total_idr))put('allocation','Total alokasi harus sama dengan tagihan. Sesuaikan nominal pembayaran.');
 }else if(step===3){
  put('source_funds',requiredText(info.source_funds,'Sumber dana'));
  put('purpose',requiredText(info.purpose,'Tujuan transaksi'));
  if(!['NORMAL','REVIEW'].includes(info.scenario))put('scenario','Pilih skenario simulasi.');
  if(info.tkm_active){if(!info.tkm_indicators.length||info.tkm_indicators.length>10)put('tkm','Isi 1 sampai 10 indikator simulasi.');info.tkm_indicators.forEach((v,i)=>put(`indicator-${i}`,requiredText(v,'Indikator sintetis')))}
  if(advance&&reviewRequired(t,info)&&!info.docs)put('docs','Checklist dokumen sintetis diperlukan untuk review.');
 }
 return errors;
}
export function dialogErrors(fields,values){const errors={};for(const f of resolveDialogFields(fields,values)){const v=values[f.name];let error='';if(!f.optional&&(typeof v!=='string'||!v.trim()))error=`${f.label} wajib diisi.`;else if(f.optional&&(v==null||v===''))continue;else if(f.options&&v!==''&&!f.options.some(o=>String(o[0])===String(v)))error=`Pilih ${f.label.toLowerCase()} yang tersedia.`;else if(f.type==='date'&&!validDate(v))error=`Pilih ${f.label.toLowerCase()} yang valid.`;else if(f.validate)error=f.validate(v,values);if(error)errors[f.name]=error}return errors}
// Map only unambiguous server field errors. Operational, authorization and stale-version errors remain form-level.
export function wizardServerErrors(step,err){const code=err?.code,msg=err?.message||'';if(step===3&&code==='FIELD_REQUIRED'){if(/^Sumber dana\b/i.test(msg))return {source_funds:msg};if(/^Tujuan\b/i.test(msg))return {purpose:msg};}if(step===2&&code==='ALLOCATION_MISMATCH')return {allocation:msg};if(step===0&&code==='SYNTHETIC_ID_REQUIRED')return {representative_ref:msg};return {}}
export function uploadErrors(file,consent,{extensions=['csv','xlsx'],maxBytes=1048576}={}){const errors={};if(!file)errors.file='Pilih file untuk melanjutkan.';else if(!extensions.some(ext=>file.name.toLowerCase().endsWith('.'+ext)))errors.file='Format file harus '+extensions.map(x=>x.toUpperCase()).join(' / ')+'.';else if(file.size===0)errors.file='File kosong. Pilih file yang berisi data.';else if(file.size>maxBytes)errors.file='Ukuran file melebihi '+(maxBytes>=1048576?maxBytes/1048576+' MB':maxBytes/1024+' KB')+'.';if(!consent)errors.consent='Konfirmasi bahwa file hanya berisi data sintetis.';return errors}
export function stockCountErrors(rows,actual,reason){const e={};for(const r of rows)if(typeof actual[r.id]!=='string'||!/^(0|[1-9]\d{0,17})$/.test(actual[r.id]))e['actual-'+r.id]='Isi angka bulat non-negatif (maks. 18 digit).';const text=requiredText(reason,'Alasan hitung fisik');if(text)e.reason=text;if(rows.length>100||rows.length===0)e.positions='Isi seluruh posisi (1–100 pecahan).';return e}

export function dateRangeErrors(from,to,maxDays=366){const e={};if(!validDate(from))e.from='Pilih tanggal awal yang valid.';if(!validDate(to))e.to='Pilih tanggal akhir yang valid.';if(!Object.keys(e).length){if(from>to)e.to='Tanggal akhir tidak boleh sebelum tanggal awal.';else if((Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000+1>maxDays)e.to=`Periode maksimal ${maxDays} hari.`}return e}
