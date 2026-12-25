// Browser-only password generation and confirmation; never send confirmation to API.
export function generateAccountPassword(random=globalThis.crypto){
 if(typeof random?.getRandomValues!=='function')throw Error('Generator kata sandi memerlukan browser yang mendukung Web Crypto.');
 const bytes=new Uint8Array(24);random.getRandomValues(bytes);return 'Va!'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
export function confirmationField(name){return {name:name+'_confirmation',label:'Konfirmasi kata sandi',value:'',type:'password',uiOnly:true,resetOn:[name],validate:(value,values)=>value===values[name]?'':'Konfirmasi kata sandi tidak cocok.'};}
export function dialogPayload(fields,values){const payload={...values};for(const f of fields)if(f.uiOnly)delete payload[f.name];return payload;}
