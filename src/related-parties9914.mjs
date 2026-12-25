// Versioned synthetic relationship declarations; not identity verification or authority to transact.
export const PARTY_KINDS=['REPRESENTATIVE','BENEFICIAL_OWNER'];
export const PARTY_LIMIT=5;
export const partyLabel=k=>k==='REPRESENTATIVE'?'Perwakilan':'Pemilik manfaat';
export const validPartyRef=v=>typeof v==='string'&&/^DEMO-[A-Za-z0-9-]{3,34}$/.test(v.trim());
const validText=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
export function normalizeRelatedParties(value,fail){
 if(!Array.isArray(value)||value.length>PARTY_LIMIT*PARTY_KINDS.length)fail('INVALID_PARTIES','Daftar pihak terkait maksimal lima per jenis.');
 const seen=new Set(),counts={};
 return value.map(row=>{
  if(!row||typeof row!=='object'||Array.isArray(row)||!PARTY_KINDS.includes(row.kind))fail('INVALID_PARTIES','Jenis pihak terkait tidak valid.');
  if(!validPartyRef(row.reference))fail('SYNTHETIC_ID_REQUIRED','Referensi pihak terkait harus DEMO-...');
  if(!validText(row.relationship,80))fail('FIELD_REQUIRED','Hubungan pihak terkait wajib diisi (maks. 80).');
  const reference=row.reference.trim().toUpperCase(),key=row.kind+':'+reference;
  if(seen.has(key))fail('DUPLICATE_PARTY','Referensi pihak terkait berulang pada jenis yang sama.');
  seen.add(key);counts[row.kind]=(counts[row.kind]||0)+1;if(counts[row.kind]>PARTY_LIMIT)fail('INVALID_PARTIES','Maksimal lima pihak per jenis.');
  return {kind:row.kind,reference,relationship:row.relationship.trim()};
 });
}
export function partySummary(rows,kind){const items=rows.filter(r=>r.kind===kind);return items.length?items[0].reference+(items.length>1?' (+ '+(items.length-1)+' lainnya)':''):'';}
export function relatedPartyFields(field,p={}){return PARTY_KINDS.flatMap(kind=>{
 const legacy=kind==='REPRESENTATIVE'?'representative':'beneficial_owner',label=partyLabel(kind),rows=(p.related_parties||[]).filter(r=>r.kind===kind),count=legacy+'_count';
 return [field(count,'Jumlah '+label.toLowerCase()+' terstruktur',String(rows.length),Array.from({length:PARTY_LIMIT+1},(_,i)=>[String(i),i?String(i):'0 · catatan teks lama'])),{...field(legacy,(kind==='REPRESENTATIVE'?'Perwakilan':'Beneficial owner')+' sintetis',rows.length?'':p[legacy]||''),when:v=>v[count]==='0'},...Array.from({length:PARTY_LIMIT},(_,i)=>{
  const ref=legacy+'_ref_'+i,rel=legacy+'_relation_'+i,when=v=>Number(v[count])>i;
  return [{...field(ref,`${label} ${i+1} · referensi DEMO`,rows[i]?.reference||''),when,validate:(v,values)=>!validPartyRef(v)?'Gunakan referensi DEMO-... yang valid.':Array.from({length:Number(values[count])},(_,j)=>j).some(j=>j!==i&&values[legacy+'_ref_'+j]?.trim().toUpperCase()===v.trim().toUpperCase())?'Referensi tidak boleh berulang pada jenis yang sama.':''},{...field(rel,`${label} ${i+1} · hubungan`,rows[i]?.relationship||''),when,validate:v=>validText(v,80)?'':'Hubungan wajib diisi (maks. 80 karakter).'}];
 }).flat()];
 });}
export function serializeRelatedParties(v){const result={...v},rows=[];for(const kind of PARTY_KINDS){const key=kind==='REPRESENTATIVE'?'representative':'beneficial_owner',count=Number(v[key+'_count']);if(!Number.isInteger(count)||count<0||count>PARTY_LIMIT)throw Error('Jumlah pihak terkait tidak valid.');for(let i=0;i<count;i++)rows.push({kind,reference:v[key+'_ref_'+i],relationship:v[key+'_relation_'+i]});delete result[key+'_count'];for(let i=0;i<PARTY_LIMIT;i++){delete result[key+'_ref_'+i];delete result[key+'_relation_'+i];}}return {...result,related_parties:rows};}
