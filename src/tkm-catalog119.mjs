// Retained SINTA step 11-076: examples only, not a regulator-approved taxonomy.
export const TKM_GROUPS=Object.freeze([
 Object.freeze({label:'Profil dan pola transaksi',items:Object.freeze(['Ketidaksesuaian Profil','Rekening Dormant','Transaksi Tanpa Tujuan Ekonomi'])}),
 Object.freeze({label:'Khusus KUPVA BB',items:Object.freeze(['Pecahan Transaksi','Mata Uang Tidak Lazim','Penggunaan Banyak Nama'])})
]);
const known=new Set(TKM_GROUPS.flatMap(g=>g.items));
export const selectedTkm=(items,label)=>items.some(x=>typeof x==='string'&&x.trim()===label);
export const canAddTkm=items=>items.some(x=>typeof x==='string'&&!x.trim())||items.length<10;
// Keep unknown/legacy values unchanged. A blank editor row is reused, never silently dropped on removal of another value.
export function toggleTkm(items,label,checked){
 if(!Array.isArray(items)||!known.has(label)||typeof checked!=='boolean')return items;
 const selected=selectedTkm(items,label);
 if(checked===selected)return items;
 if(!checked){const next=items.filter(x=>typeof x!=='string'||x.trim()!==label);return next.length?next:[''];}
 const blank=items.findIndex(x=>typeof x==='string'&&!x.trim());
 if(blank>=0)return items.map((x,i)=>i===blank?label:x);
 return items.length<10?[...items,label]:items;
}
