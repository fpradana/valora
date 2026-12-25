// Simulation-only field checks matching product10's existing contract. No legal verification.
export const demoRefError=v=>typeof v==='string'&&/^DEMO-[A-Z0-9-]{3,50}$/.test(v.trim())?'':'Gunakan DEMO- diikuti 3–50 karakter huruf kapital, angka atau tanda hubung.';
export const demoLabelError=v=>typeof v==='string'&&v.trim().length<=80&&!/[0-9]{8,}/.test(v.trim())&&/^Demo [\p{L}\p{N} .&'-]+$/u.test(v.trim())?'':'Awali dengan Demo, maksimal 80 karakter, tanpa nomor identitas.';
export const demoEmailError=v=>typeof v==='string'&&/^[a-zA-Z0-9._+-]{1,64}@(?:[a-zA-Z0-9-]+\.)*example\.invalid$/.test(v.trim())?'':'Gunakan email sintetis pada domain example.invalid.';
export const demoWebsiteError=v=>typeof v==='string'&&/^https:\/\/(?:[a-zA-Z0-9-]+\.)*example\.invalid\/?$/.test(v.trim())?'':'Gunakan alamat HTTPS sintetis pada domain example.invalid.';
export function coordinateError(value,other,max){
 if(value===''&&other==='')return '';
 if(!other)return 'Isi kedua koordinat atau kosongkan keduanya.';
 return typeof value==='string'&&/^-?(?:0|[1-9]\d{0,2})(?:\.\d{1,6})?$/.test(value)&&Math.abs(Number(value))<=max?'':`Koordinat harus antara -${max} dan ${max}, maksimal 6 desimal.`;
}
export function permitDateError(key,value,values){
 const predecessor={license_letter_date:'application_date',operation_date:'license_letter_date',expiry_date:'operation_date'}[key];
 return predecessor&&values[predecessor]&&value<values[predecessor]?'Tanggal tidak boleh sebelum tahapan perizinan sebelumnya.':'';
}
export const adminHistoryKinds=Object.freeze([['COMPANY_PROFILE_DEMO_CHANGED','Profil perusahaan'],['LEGAL_PROFILE_DEMO_CHANGED','Perizinan'],['BANK_REFERENCE_DEMO_CHANGED','Referensi bank']]);
