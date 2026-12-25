// Fixed limits; each payload is passed as a bound JSONB parameter, never SQL text.
export const MAX_BATCH_ROWS=256, MAX_BATCH_BYTES=1024*1024;
export function* canonicalBatches96(rows){
 const seen=new Set();let batch=[],bytes=2;
 for(const row of rows){const {collection,key}=row;if(typeof collection!=='string'||typeof key!=='string'||!collection||!key)throw Error('Invalid canonical batch key');const id=JSON.stringify([collection,key]);if(seen.has(id))throw Error('Duplicate canonical batch key');seen.add(id);
  const item=JSON.stringify(row),size=Buffer.byteLength(item,'utf8');
  if(batch.length&&(batch.length>=MAX_BATCH_ROWS||bytes+size+1>MAX_BATCH_BYTES)){yield {json:'['+batch.join(',')+']',count:batch.length};batch=[];bytes=2}
  // Oversized individual canonical records remain supported, but are never grouped.
  bytes+=size+(batch.length?1:0);batch.push(item);
 }
 if(batch.length)yield {json:'['+batch.join(',')+']',count:batch.length};
}
// Caller must hold the existing writer lock and transaction; any error propagates.
export async function persistCanonicalDelta96({remove,upsert},execute){
 for(const batch of canonicalBatches96(remove.map(({collection,key})=>({collection,key}))))await execute('remove',batch.json);
 for(const batch of canonicalBatches96(upsert))await execute('upsert',batch.json);
}
