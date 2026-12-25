// Explicit form contracts. These are UX hints, not authorization or balance locks.
export function uintField(value,label,{digits=18,positive=false,max}={}){
 if(typeof value!=='string'||!new RegExp(`^(0|[1-9]\\d{0,${digits-1}})$`).test(value))return `${label} harus angka bulat non-negatif (maks. ${digits} digit, tanpa pemisah).`;
 const amount=BigInt(value);if(positive&&amount===0n)return `${label} harus lebih besar dari nol.`;
 if(max!==undefined&&amount>BigInt(max))return `${label} melebihi jumlah tersedia (${BigInt(max).toLocaleString('id-ID')}).`;
 return '';
}
export const textLimit=(value,label,max)=>value.length>max?`${label} maksimal ${max} karakter.`:'';
export const codeField=(value,label,pattern,description)=>pattern.test(value)?'':`${label}: ${description}.`;
export const passwordField=(value,min=16)=>value.length<min||value.length>128?`Kata sandi harus ${min}–128 karakter.`:'';
export function transferDestinations(rows,sourceId){const source=rows.find(r=>r.id===sourceId);return [['','Pilih loket'],...(source?rows.filter(r=>r.id!==source.id&&r.branch===source.branch&&r.rate_id===source.rate_id&&r.location!==source.location).map(r=>[r.location,`${r.branch} / ${r.location}`]):[])];}
export function transferSources(rows){return rows.filter(r=>BigInt(r.physical)>BigInt(r.reserved)&&transferDestinations(rows,r.id).length>1);}
export function transferPieces(value,values,rows){const row=rows.find(r=>r.id===values.stock_id);return uintField(value,'Lembar',{positive:true,...(row?{max:BigInt(row.physical)-BigInt(row.reserved)}:{})});}
export function accountScopeFields(fld,branches,locations,initial={}){
 const branchOptions=[['','Pilih cabang'],...branches.filter(b=>b.active).map(b=>[b.branch,`${b.branch} · ${b.name}`])];
 return [{...fld('branch','Cabang',initial.branch||'',branchOptions),when:v=>['Teller','Manager'].includes(v.role)}, {...fld('location','Loket',initial.location||'',[]),when:v=>v.role==='Teller',resetOn:['branch'],optionsFor:v=>[['','Pilih loket'],...locations.filter(l=>l.active&&l.branch===v.branch).map(l=>[l.location,`${l.branch} / ${l.location}`])]}];
}
export function resolveDialogFields(fields,values){return fields.filter(f=>!f.when||f.when(values)).map(f=>f.optionsFor?{...f,options:f.optionsFor(values)}:f);}
export function changeDialogValues(fields,values,name,value){const next={...values,[name]:value};for(const f of fields){if(f.when&&!f.when(next)){next[f.name]='';continue}if(f.resetOn?.includes(name)&&values[name]!==value){next[f.name]='';continue}if(f.optionsFor&&!f.optionsFor(next).some(([key])=>String(key)===String(next[f.name])))next[f.name]='';}return next;}
export function rateSellError(value,values){return uintField(value,'Kurs jual IDR',{digits:9,positive:true})||(!uintField(values.buy,'Kurs beli IDR',{digits:9,positive:true})&&BigInt(value)<BigInt(values.buy)?'Kurs jual tidak boleh lebih rendah dari kurs beli.':'');}
