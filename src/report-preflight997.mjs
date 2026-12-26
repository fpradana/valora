import {optionalRanges} from './client-interaction996.mjs';
// Mirror only the visible format contracts of report15Filter. Server remains authoritative.
export function reportFilterErrors(code,filter){const analytic=filter.view==='ANALYTIC',stock=code==='UKA_STOCK',item=stock||['RATES','DENOMINATION'].includes(code),tx=!['UKA_STOCK','RATES','SIPESAT','THRESHOLD','TKT','TKM','GOAML'].includes(code);const errors=analytic&&stock?{}:optionalRanges(filter,[['from','to']]);
 if(!analytic)return errors;
 if(code==='LKU'&&!errors.from&&!errors.to&&filter.from&&filter.to&&filter.from.slice(0,4)!==filter.to.slice(0,4))errors.to='LKU internal hanya mencakup satu tahun kalender.';
 if((item||['ALL','CONSOLIDATED','SUMMARY'].includes(code))&&filter.currency&&!/^[A-Z]{3}$/.test(filter.currency))errors.currency='Masukkan kode valuta 3 huruf, misalnya USD.';
 if(item&&filter.face&&!/^[1-9]\d{0,8}$/.test(filter.face))errors.face='Masukkan pecahan bilangan bulat positif (maksimal 9 digit).';
 if(item&&filter.grade&&!/^[A-Z0-9]{1,8}$/.test(filter.grade))errors.grade='Gunakan 1–8 huruf kapital atau angka.';
 if(['ALL','CONSOLIDATED'].includes(code)&&filter.search&&(!filter.search.trim()||filter.search.length>80||filter.search.trim().toUpperCase().length>80||/[\u0000-\u001f\u007f]/.test(filter.search)))errors.search='Gunakan 1–80 karakter tanpa karakter kontrol.';
 if(tx&&filter.receipt&&!/^[A-Za-z0-9_./-]{1,80}$/.test(filter.receipt.trim()))errors.receipt='Gunakan 1–80 karakter huruf, angka, garis miring, titik, tanda hubung atau garis bawah.';
 return errors;
}
