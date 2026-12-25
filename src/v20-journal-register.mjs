// Read-only journal projection. Never expose identity documents or use an internal ID as CIF.
const key=(tenant,branch,id)=>JSON.stringify([tenant,branch,id]);
export function journalCifIndex(customers){
 const map=new Map();for(const c of customers||[]){if(!c?.id||!c.tenant||!c.branch)continue;const k=key(c.tenant,c.branch,c.id);const code=typeof c.cif==='string'&&c.cif.trim()?c.cif:null;map.set(k,map.has(k)?null:code);}return map;
}
export function journalCif(t,index){return t.customer_id?index.get(key(t.tenant,t.branch,t.customer_id))??null:null;}
export const journalColumns=Object.freeze(['Resi / draft','Kode CIF','Nasabah','Jenis','Valuta','Nominal valas','Total IDR','Metode pembayaran','Workflow','Pembayaran']);
const uint=x=>typeof x==='string'&&/^\d{1,40}$/.test(x)?BigInt(x):null;
export function journalTradeFields(t,format=x=>x){
 const grouped=new Map();let valid=Array.isArray(t.lines);
 for(const l of Array.isArray(t.lines)?t.lines:[]){const face=uint(l?.face),pieces=uint(l?.pieces),volume=l?.volume_fc==null?(face===null||pieces===null?null:face*pieces):uint(l.volume_fc);
  if(typeof l?.currency!=='string'||! /^[A-Z]{3}$/.test(l.currency)||face===null||pieces===null||volume===null||volume<=0n||volume!==face*pieces){valid=false;continue;}
  grouped.set(l.currency,(grouped.get(l.currency)||0n)+volume);
 }
 const currencies=[...grouped].sort(([a],[b])=>a.localeCompare(b));
 const methods=new Set();let methodsValid=Array.isArray(t.legs);
 for(const l of Array.isArray(t.legs)?t.legs:[]){const amount=uint(l?.allocated_idr);if(!['CASH','BANK'].includes(l?.method)||amount===null||amount<=0n){methodsValid=false;continue;}methods.add(l.method);}
 return {cif:t.customer_cif||'—',direction:t.direction==='BNS'?'Jual (BNS)':t.direction==='BNB'?'Beli (BNB)':'—',currencies:valid?(currencies.map(([c])=>c).join(' / ')||'—'):'Data tidak valid',nominal:valid?(currencies.map(([c,v])=>c+' '+format(String(v))).join(' / ')||'—'):'Data tidak valid',methods:methodsValid?(['CASH','BANK'].filter(m=>methods.has(m)).map(m=>m==='CASH'?'Tunai':'Transfer bank').join(' + ')||'—'):'Data tidak valid'};
}
