// Browser-only import preflight, shared by transaction, CIF and opening-stock imports.
// Never trust ZIP central-directory uncompressed lengths: stream each entry with a hard budget.
const LIMIT=1048576,EXPANDED=8*LIMIT,ENTRY_LIMIT=2*LIMIT,MAX_ENTRIES=128;
const invalid=()=>{throw Error('XLSX tidak valid atau melebihi batas keamanan (1 MB file, 8 MB hasil ekstraksi).')};
export async function validateXlsx95(file){
 if(!file||!Number.isSafeInteger(file.size)||file.size<22||file.size>LIMIT)invalid();
 const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.length!==file.size)invalid();
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true);
 let end=-1;for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(u32(p)===0x06054b50&&p+22+u16(p+20)===bytes.length){end=p;break}
 if(end<0||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))invalid();
 const count=u16(end+10),size=u32(end+12),start=u32(end+16);if(count<1||count>MAX_ENTRIES||start+size!==end)invalid();
 const seen=new Set(),ranges=[];let pos=start,total=0,declared=0;const decoder=new TextDecoder('utf-8',{fatal:true});
 for(let i=0;i<count;i++){
  if(pos+46>end||u32(pos)!==0x02014b50)invalid();
  const flags=u16(pos+8),method=u16(pos+10),compressed=u32(pos+20),expanded=u32(pos+24),nl=u16(pos+28),xl=u16(pos+30),cl=u16(pos+32),offset=u32(pos+42),next=pos+46+nl+xl+cl;
  if(next>end||!nl||u16(pos+34)||flags&~0x080e||![0,8].includes(method)||expanded>ENTRY_LIMIT||compressed>LIMIT||offset+30>start)invalid();
  declared+=expanded;if(declared>EXPANDED)invalid();
  let name;try{name=decoder.decode(bytes.subarray(pos+46,pos+46+nl))}catch{invalid()}
  if(!/^[A-Za-z0-9_ .\-\/\[\]]+$/.test(name)||name.startsWith('/')||name.split('/').some(x=>x==='..'||x==='.')||seen.has(name))invalid();seen.add(name);
  if(u32(offset)!==0x04034b50||u16(offset+6)!==flags||u16(offset+8)!==method||u16(offset+26)!==nl)invalid();
  const localEnd=offset+30+nl+u16(offset+28),dataEnd=localEnd+compressed;
  if(dataEnd>start||localEnd>start||bytes.subarray(offset+30,offset+30+nl).some((b,j)=>b!==bytes[pos+46+j]))invalid();
  if(!(flags&8)&&(u32(offset+18)!==compressed||u32(offset+22)!==expanded||u32(offset+14)!==u32(pos+16)))invalid();
  let rangeEnd=dataEnd;
  if(flags&8){let d=dataEnd;if(d+4<=start&&u32(d)===0x08074b50)d+=4;if(d+12>start||u32(d)!==u32(pos+16)||u32(d+4)!==compressed||u32(d+8)!==expanded)invalid();rangeEnd=d+12}
  if(ranges.some(([a,b])=>offset<b&&rangeEnd>a))invalid();ranges.push([offset,rangeEnd]);
  if(method===0){if(compressed!==expanded)invalid();total+=compressed}
  else {let reader;try{reader=new Blob([bytes.subarray(localEnd,dataEnd)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let actual=0;for(;;){const {done,value}=await reader.read();if(done)break;actual+=value.byteLength;total+=value.byteLength;if(actual>expanded||actual>ENTRY_LIMIT||total>EXPANDED){await reader.cancel().catch(()=>{});invalid()}}if(actual!==expanded)invalid()}catch{invalid()}finally{reader?.releaseLock()}}
  if(total>EXPANDED)invalid();pos=next;
 }
 if(pos!==end||!seen.has('[Content_Types].xml')||!seen.has('xl/workbook.xml'))invalid();
 return {entries:count,expanded_bytes:total};
}
// Bound the parsed worksheet shape before normalizers run (including blank rows).
export function guardImportRows95(rows){if(!Array.isArray(rows)||rows.length>2048||rows.some(r=>!Array.isArray(r)||r.length>32||r.some(v=>typeof v==='string'&&v.length>32767)))throw Error('Worksheet terlalu besar: maksimal 2048 baris fisik, 32 kolom, 32767 karakter per sel.');return rows}
