// Browser-safe helpers: no secret persistence, no server crypto imports.
export function factorError(method,value){
 if(method==='totp')return /^\d{6}$/.test(value)?'':'Masukkan 6 digit kode autentikator.';
 if(method==='recovery')return /^[a-fA-F0-9]{32}$/.test(value)?'':'Masukkan 32 karakter heksadesimal kode pemulihan.';
 return 'Pilih metode verifikasi yang valid.';
}
export function loginPayload(username,password,method=null,value=''){
 if(method===null)return {username,password};
 if(factorError(method,value))throw new Error(factorError(method,value));
 return {username,password,...(method==='totp'?{mfa_code:value}:{recovery_code:value.toLowerCase()})};
}
export function enrollmentResponse(data){
 if(!data||typeof data.secret_base32!=='string'||!/^[A-Z2-7]{32}$/.test(data.secret_base32)||data.algorithm!=='SHA1'||data.digits!==6||data.period!==30||data.expires_in!==300)throw new Error('Respons pendaftaran tidak valid. Mulai ulang setelah memeriksa status keamanan akun.');
 return data.secret_base32;
}
export function recoveryResponse(data){
 const codes=data?.recovery_codes;
 if(data?.ok!==true||!Array.isArray(codes)||codes.length!==8||new Set(codes).size!==8||codes.some(c=>typeof c!=='string'||!/^[a-f0-9]{32}$/.test(c)))throw new Error('Respons kode pemulihan tidak lengkap. MFA mungkin sudah aktif; jangan ulangi konfirmasi. Masuk kembali dengan autentikator.');
 return [...codes];
}
export function securityStatus(data){
 if(!data||typeof data.enabled!=='boolean'||typeof data.configured!=='boolean')throw new Error('Status keamanan akun tidak valid. Muat ulang.');
 return {enabled:data.enabled,configured:data.configured};
}
