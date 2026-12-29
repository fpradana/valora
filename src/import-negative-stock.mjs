// DG-12: negative-stock import simulation + correction queue.
// SIMULATION ONLY. This module never posts stock and never permits a
// negative posting; a negative simulated result only produces a
// correction-queue entry for human resolution before any real import.
const fail=(code,message)=>{const e=new Error(message);e.code=code;throw e;};
const int=(value,field)=>{
  if(typeof value==='bigint')return value;
  if(typeof value==='number'&&Number.isSafeInteger(value))return BigInt(value);
  if(typeof value==='string'&&/^-?\d+$/.test(value.trim()))return BigInt(value.trim());
  fail('INVALID_INTEGER',`${field} must be an exact integer (string, safe number or BigInt).`);
};
const text=(value,field)=>{if(typeof value!=='string'||!value.trim())fail('INVALID_FIELD',`${field} is required.`);return value.trim();};
const keyOf=r=>[r.group,r.currency,String(r.denomination)].join('|');

function normalizePosition(row,index){
  if(!row||typeof row!=='object')fail('INVALID_POSITION',`positions[${index}] must be an object.`);
  const denomination=int(row.denomination,`positions[${index}].denomination`);
  if(denomination<=0n)fail('INVALID_DENOMINATION','denomination must be positive.');
  const pieces=int(row.pieces,`positions[${index}].pieces`);
  if(pieces<0n)fail('INVALID_POSITION','current stock position cannot be negative.');
  const unitValue=row.unit_value_idr===undefined?null:int(row.unit_value_idr,`positions[${index}].unit_value_idr`);
  if(unitValue!==null&&unitValue<0n)fail('INVALID_FIELD','unit_value_idr cannot be negative.');
  return {group:text(row.group,'group'),currency:text(row.currency,'currency').toUpperCase(),denomination,pieces,unitValue};
}
function normalizeLine(row,index){
  if(!row||typeof row!=='object')fail('INVALID_LINE',`lines[${index}] must be an object.`);
  const denomination=int(row.denomination,`lines[${index}].denomination`);
  if(denomination<=0n)fail('INVALID_DENOMINATION','denomination must be positive.');
  let delta;
  if(row.delta_pieces!==undefined){
    delta=int(row.delta_pieces,`lines[${index}].delta_pieces`);
    if(row.direction!==undefined||row.pieces!==undefined)fail('AMBIGUOUS_LINE','Use either delta_pieces or direction+pieces, not both.');
  }else{
    // BNS = sale to customer (stock out); BNB = purchase from customer (stock in).
    if(!['BNS','BNB'].includes(row.direction))fail('INVALID_DIRECTION','direction must be BNS or BNB.');
    const pieces=int(row.pieces,`lines[${index}].pieces`);
    if(pieces<=0n)fail('INVALID_LINE','pieces must be positive.');
    delta=row.direction==='BNS'?-pieces:pieces;
  }
  if(delta===0n)fail('INVALID_LINE','import line delta cannot be zero.');
  const unitValue=row.unit_value_idr===undefined?null:int(row.unit_value_idr,`lines[${index}].unit_value_idr`);
  if(unitValue!==null&&unitValue<0n)fail('INVALID_FIELD','unit_value_idr cannot be negative.');
  return {group:text(row.group,'group'),currency:text(row.currency,'currency').toUpperCase(),denomination,delta,unitValue,
    reference:row.reference===undefined?null:text(row.reference,'reference'),
    reason:row.reason===undefined?null:text(row.reason,'reason')};
}

/**
 * Simulate an import against current stock positions.
 * @param {{positions?:Array,lines:Array,reference:string,reason?:string}} input
 * All piece/value outputs are decimal strings (exact BigInt arithmetic).
 * `posting_permitted`/`negative_posting_permitted` are always false:
 * callers must resolve the correction queue and re-simulate, then use the
 * normal approved import/posting path (outside this module).
 */
export function simulateImportNegativeStock(input={}){
  const reference=text(input.reference,'reference');
  const batchReason=input.reason===undefined?'Simulasi import stok minus (DG-12)':text(input.reason,'reason');
  if(!Array.isArray(input.lines)||input.lines.length===0)fail('INVALID_LINE','lines must be a non-empty array.');
  if(input.positions!==undefined&&!Array.isArray(input.positions))fail('INVALID_POSITION','positions must be an array.');
  const groups=new Map();
  const ensure=r=>{const k=keyOf(r);if(!groups.has(k))groups.set(k,{group:r.group,currency:r.currency,denomination:r.denomination,
    before:0n,delta:0n,unitValue:null,knownPosition:false,lineRefs:[],lineReasons:[]});return groups.get(k);};
  (input.positions||[]).map(normalizePosition).forEach(p=>{
    const g=ensure(p);g.before+=p.pieces;g.knownPosition=true;
    if(p.unitValue!==null){if(g.unitValue!==null&&g.unitValue!==p.unitValue)fail('CONFLICTING_UNIT_VALUE',`Conflicting unit_value_idr for ${keyOf(p)}.`);g.unitValue=p.unitValue;}
  });
  input.lines.map(normalizeLine).forEach(l=>{
    const g=ensure(l);g.delta+=l.delta;
    if(l.reference)g.lineRefs.push(l.reference);
    if(l.reason)g.lineReasons.push(l.reason);
    if(l.unitValue!==null){if(g.unitValue!==null&&g.unitValue!==l.unitValue)fail('CONFLICTING_UNIT_VALUE',`Conflicting unit_value_idr for ${keyOf(l)}.`);g.unitValue=l.unitValue;}
  });
  const rows=[...groups.values()].sort((a,b)=>keyOf(a).localeCompare(keyOf(b))).map(g=>{
    const after=g.before+g.delta,negative=after<0n;
    const value=pieces=>g.unitValue===null?null:String(pieces*g.unitValue);
    return {group:g.group,currency:g.currency,denomination:String(g.denomination),
      before_pieces:String(g.before),delta_pieces:String(g.delta),after_pieces:String(after),
      before_value_idr:value(g.before),delta_value_idr:value(g.delta),after_value_idr:value(after),
      known_position:g.knownPosition,negative_after:negative,
      shortfall_pieces:negative?String(-after):'0',line_references:[...new Set(g.lineRefs)]};
  });
  const correctionQueue=rows.filter(r=>r.negative_after).map((r,i)=>{
    const g=groups.get(keyOf(r));
    return {id:`${reference}-CORRECTION-${String(i+1).padStart(3,'0')}`,status:'PENDING_CORRECTION',
      group:r.group,currency:r.currency,denomination:r.denomination,
      before_pieces:r.before_pieces,delta_pieces:r.delta_pieces,after_pieces:r.after_pieces,
      shortfall_pieces:r.shortfall_pieces,reference,
      line_references:r.line_references,
      reason:[...new Set(g.lineReasons)].join('; ')||batchReason,
      required_action:'Tambah stok/pecahan yang sah atau koreksi baris import, lalu simulasi ulang. Posting stok minus dilarang.'};
  });
  return {simulation_only:true,posting_permitted:false,negative_posting_permitted:false,
    reference,reason:batchReason,groups:rows,correction_queue:correctionQueue,
    summary:{group_count:rows.length,negative_group_count:correctionQueue.length,
      has_negative:correctionQueue.length>0,
      total_shortfall_pieces:String(correctionQueue.reduce((a,r)=>a+BigInt(r.shortfall_pieces),0n))}};
}
