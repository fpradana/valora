// Business dates are ISO local-calendar labels, not instants. Week begins Monday.
// UTC arithmetic prevents local timezone/DST changes from shifting the business date.
export function reportBucket78(day,bucket){
 if(bucket==='MONTH')return day.slice(0,7);
 if(bucket==='WEEK'){const date=new Date(day+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);return date.toISOString().slice(0,10)}
 return day;
}
export const bucketLabel78=bucket=>bucket==='WEEK'?'Awal minggu (Senin)':bucket==='MONTH'?'Bulan':'Tanggal';
