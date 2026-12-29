// CP107 workflow wiring: DG-09 help manual + in-app notification center and
// DG-12 negative-stock import simulation, exposed through the authenticated
// domain API. Helpers (must/role/event/inScope) are injected by operations.mjs
// to avoid an import cycle with domain.mjs. Simulation never posts stock;
// notifications are in-app only (no send infrastructure exists).
import {manualManifest,manualForContext,searchManual,getManualSection,
  validateNotification,NOTIFICATION_DELIVERY} from './help-manual.mjs';
import {simulateImportNegativeStock} from './import-negative-stock.mjs';

const wrap=(fn,must)=>{try{return fn()}catch(e){
  if(e&&e.code)must(false,e.code,e.message,e.code==='SCOPE_DENIED'?403:422);
  throw e;}};

export function cp107Read(s,u,path,q,h){
  const {must}=h;
  if(path==='help/manual'){
    must(Object.keys(q).every(k=>['context','q'].includes(k)),'INVALID_QUERY','Parameter tidak diizinkan.',400);
    must(!(q.context&&q.q),'INVALID_QUERY','Gunakan context atau q, bukan keduanya.',400);
    const manifest=wrap(()=>manualManifest(u.role),must);
    if(q.context)return {...manifest,sections:wrap(()=>manualForContext(u.role,q.context),must)};
    if(q.q)return {...manifest,sections:wrap(()=>searchManual(u.role,q.q),must)};
    return manifest;
  }
  if(path.startsWith('help/manual/')){
    const id=path.slice('help/manual/'.length);
    must(id&&!id.includes('/'),'NOT_FOUND','Bagian manual tidak ditemukan.',404);
    const section=wrap(()=>getManualSection(u.role,id),must);
    // Role-hidden and unknown sections are indistinguishable (no existence leak).
    must(section,'NOT_FOUND','Bagian manual tidak ditemukan.',404);
    return section;
  }
  if(path==='notifications'){
    must(Object.keys(q).length===0,'INVALID_QUERY','Parameter tidak diizinkan.',400);
    const items=[];
    const add=(type,title,count,reference)=>{if(count>0)items.push({
      ...validateNotification({type,recipient_roles:[u.role],title,reference}),
      count});};
    if(['Manager','Admin'].includes(u.role)){
      // Maker-checker: never notify a maker about their own pending review.
      const pending=s.transactions.filter(t=>h.inScope(u,t)&&t.review==='PENDING'
        &&t.workflow==='SUBMITTED'&&t.creator!==u.id).length;
      add('review_pending','Transaksi menunggu review Anda',pending,'review');
    }
    if(['Teller','Manager','Admin'].includes(u.role)){
      const blocked=(s.import_groups||[]).filter(g=>h.inScope(u,g)
        &&g.status==='BLOCKED'&&(u.role!=='Teller'||g.actor===u.id)).length;
      add('correction_required','Grup import tertahan memerlukan koreksi',blocked,'imports');
    }
    if(u.role==='Compliance'){
      const open=(s.aml_cases||[]).filter(c=>h.inScope(u,c)
        &&!['CLOSED','CLOSED_DEMO'].includes(c.status)).length;
      add('compliance_review','Kasus compliance terbuka memerlukan telaah',open,'compliance');
    }
    items.push({...validateNotification({type:'system_notice',recipient_roles:[u.role],
      title:'Mode simulasi: data sintetis, bukan produksi',reference:'help'}),count:1});
    return {channel:'in_app_only',delivery:NOTIFICATION_DELIVERY,items};
  }
  return undefined;
}

export function cp107Write(s,u,path,b,h){
  const {must,role,event}=h;
  if(path!=='imports/negative-stock-simulation')return undefined;
  role(u,['Teller','Manager','Admin']);
  must(b.synthetic===true,'SYNTHETIC_ONLY','Hanya data sintetis.');
  must(Object.keys(b).every(k=>['synthetic','batch_id','lines','reference','reason'].includes(k)),
    'IMMUTABLE_FIELD','Field simulasi tidak dikenal.',400);
  let lines,reference;
  if(b.batch_id!==undefined){
    must(b.lines===undefined,'AMBIGUOUS_LINE','Gunakan batch_id atau lines, bukan keduanya.');
    const batch=(s.import_batches||[]).find(x=>x.id===b.batch_id&&h.inScope(u,x)
      &&(u.role!=='Teller'||x.actor===u.id));
    must(batch,'NOT_FOUND','Batch import tidak ditemukan.',404);
    reference='BATCH-'+batch.id.slice(0,8);
    lines=(s.import_groups||[]).filter(g=>g.batch_id===batch.id&&h.inScope(u,g))
      .flatMap(g=>(g.rows||[]).map(r=>({
        group:[batch.branch,batch.location,r.grade].join('/'),
        currency:r.currency,denomination:r.face,direction:r.direction,
        pieces:r.pieces,reference:g.external_code})));
    must(lines.length>0,'INVALID_LINE','Batch tidak memiliki baris import.');
  }else{
    must(Array.isArray(b.lines),'INVALID_LINE','lines wajib berupa array.');
    lines=b.lines;reference=b.reference;
  }
  // Current available stock in the actor scope is the simulation baseline;
  // client-supplied positions are never trusted.
  const positions=s.stock.filter(r=>h.inScope(u,r)).map(r=>({
    group:[r.branch,r.location,r.grade].join('/'),currency:r.currency,
    denomination:r.face,
    pieces:String(BigInt(r.physical)-BigInt(r.reserved))}));
  const result=wrap(()=>simulateImportNegativeStock(
    {positions,lines,reference,reason:b.reason}),must);
  event(s,u,'IMPORT_NEGATIVE_STOCK_SIMULATED',{
    reference:result.reference,negative_group_count:result.summary.negative_group_count,
    group_count:result.summary.group_count,posting_permitted:false});
  return result;
}
