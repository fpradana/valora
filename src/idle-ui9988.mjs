export function parseIdleStatus(data){
 if(data?.enabled!==true||!Number.isSafeInteger(data.remaining_ms)||!Number.isSafeInteger(data.absolute_remaining_ms)||!Number.isSafeInteger(data.idle_seconds)||data.idle_seconds<60||data.idle_seconds>28800||data.remaining_ms<=0||data.remaining_ms>data.idle_seconds*1000||data.absolute_remaining_ms<data.remaining_ms||data.absolute_remaining_ms>28800000)throw new Error('Status sesi tidak valid. Muat ulang.');
 return {remaining_ms:data.remaining_ms,absolute_remaining_ms:data.absolute_remaining_ms,idle_seconds:data.idle_seconds};
}
