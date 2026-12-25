// Closed-beta reporting only. Never authorizes official exports or a ledger mutation.
import {createHash,randomUUID} from 'node:crypto';
import {DomainError,inScope} from './domain.mjs';
import {lkuOpening} from './lku-opening108.mjs';
import {clockDate} from './demo-clock.mjs';
import {betaReportCodes,betaMark} from './beta-report-client9998.mjs';
const need=(x,c,m,status=422)=>{if(!x)throw new DomainError(c,m,status)};
const amount=x=>typeof x==='string'&&/^(0|[1-9]\d{0,17})$/.test(x);
const monthOK=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x)&&Number(x.slice(0,4))>=1900;
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function betaExport(s,u,snapshot,b){
 need(u.role==='Compliance'&&betaReportCodes.includes(snapshot.code),'EXPORT_BLOCKED','Ekspor latihan tidak tersedia.',403);
 need(b.synthetic===true,'SYNTHETIC_ONLY','Ekspor hanya untuk data sintetis.');
 need(['XLSX','PDF'].includes(b.format),'INVALID_FIELD','Pilih format XLSX atau PDF.');
 need(snapshot.rows.length<=(b.format==='PDF'?500:5000),'REPORT_LIMIT','Persempit filter laporan.');
 const columns=[...snapshot.columns,betaMark],rows=snapshot.rows.map(r=>[...r,betaMark]);
 // Snapshot rows are never edited. Explicit simulation marker travels in every exported row.
 s.events.push({id:randomUUID(),tenant:u.tenant,branch:u.branch||null,location:u.location||null,transaction_id:null,actor:u.id,kind:'REPORT_BETA_EXPORTED',at:clockDate().toISOString(),data:{snapshot_id:snapshot.id,report_code:snapshot.code,format:b.format,rows:rows.length}});
 return {id:snapshot.id,code:snapshot.code,format:b.format,policy:'SIMULATION_ONLY',columns,rows};
}
function context(s,u,q){need(u.role==='Compliance'&&!u.location,'SCOPE_DENIED','LKU latihan hanya untuk Compliance pada scope unit.',403);need(monthOK(q.month),'INVALID_DATE','Pilih bulan LKU yang valid.');need(typeof q.branch==='string'&&s.org_branches.some(x=>x.tenant===u.tenant&&x.branch===q.branch&&(!u.branch||u.branch===x.branch)),'SCOPE_DENIED','Pilih unit dalam scope aktif.',403);return {...u,branch:q.branch};}
export function lkuRead(s,u,q){const scoped=context(s,u,q),month=q.month,branch=q.branch;
 const draft=(s.lku_drafts||[]).find(x=>x.tenant===u.tenant&&x.branch===branch&&x.month===month)||null;
 const tx=s.transactions.filter(t=>inScope(scoped,t)&&t.business_date?.startsWith(month)&&!['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow));
 const details=tx.flatMap(t=>(t.lines||[]).map(l=>({receipt:t.invoice_no,date:t.business_date,direction:t.direction,workflow:t.workflow,physical:t.physical,currency:l.currency,volume_fc:String(l.volume_fc),subtotal_idr:String(l.subtotal_idr)}))).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 need(details.length<=5000,'REPORT_LIMIT','Detail LKU melebihi 5.000 baris; gunakan unit/periode yang lebih kecil.');
 const currencies=[...new Set([...s.rates.filter(r=>inScope(scoped,r)).map(r=>r.currency),...s.stock.filter(p=>inScope(scoped,p)).map(p=>p.currency),...details.map(r=>r.currency),...(draft?.rows||[]).map(r=>r.currency)])].sort();
 const opening_evidence=lkuOpening(s,scoped,month,currencies),openingByCurrency=new Map(opening_evidence.map(r=>[r.currency,r.amount]));
 const rows=currencies.map(currency=>{const ls=details.filter(l=>l.currency===currency&&l.physical==='HANDED_OVER');const sum=direction=>String(ls.filter(l=>l.direction===direction).reduce((v,l)=>v+BigInt(l.volume_fc),0n));return {currency,opening_generated:openingByCurrency.get(currency),purchase_generated:sum('BNB'),sale_generated:sum('BNS')};});
 const [y,m]=month.split('-').map(Number),previousMonth=m===1?`${y-1}-12`:`${y}-${String(m-1).padStart(2,'0')}`;
 const previous=(s.lku_drafts||[]).find(x=>x.tenant===u.tenant&&x.branch===branch&&x.month===previousMonth)||null;
 const prior_draft=previous?{month:previousMonth,version:previous.version,rows:previous.rows.map(r=>({currency:r.currency,closing:r.closing}))}:null;
 // Prior user-entered draft is a reference only, not verified opening inventory.
 return {month,branch,rows,details,prior_draft,opening_evidence,source_hash:hash([month,branch,rows,details,opening_evidence]),draft:structuredClone(draft),policy:'SIMULATION_ONLY'};
}
// Annual register: explicit unit scope, never sum unlike currencies into a single FC amount.
export function lkuYear(s,u,q){
 need(typeof q.year==='string'&&/^[0-9]{4}$/.test(q.year)&&Number(q.year)>=1900,'INVALID_DATE','Pilih tahun LKU yang valid.');
 if(q.scope==='all'){
  need(u.role==='Compliance'&&!u.location,'SCOPE_DENIED','LKU latihan hanya untuk Compliance pada scope unit.',403);
  need(!q.branch,'INVALID_FIELD','Pilih seluruh unit atau satu unit.');
  const branches=[...new Set(s.org_branches.filter(b=>b.tenant===u.tenant&&(!u.branch||b.branch===u.branch)).map(b=>b.branch))].sort();
  return {year:q.year,scope:'all',policy:'SIMULATION_ONLY',units:branches.map(branch=>lkuYear(s,u,{year:q.year,branch}))};
 }
 need(!q.scope,'INVALID_FIELD','Cakupan LKU tidak valid.');
 const scoped=context(s,u,{...q,month:q.year+'-01'}),byMonth=new Map();
 for(const t of s.transactions){if(!inScope(scoped,t)||!monthOK(t.business_date?.slice(0,7))||!t.business_date.startsWith(q.year+'-')||['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow)||t.physical!=='HANDED_OVER')continue;
  const month=t.business_date.slice(0,7);if(!byMonth.has(month))byMonth.set(month,new Map());const groups=byMonth.get(month);
  for(const l of t.lines||[]){if(!groups.has(l.currency))groups.set(l.currency,{ids:new Set(),volume:0n,idr:0n});const g=groups.get(l.currency);g.ids.add(t.id);g.volume+=BigInt(l.volume_fc);g.idr+=BigInt(l.subtotal_idr);}
 }
 const drafts=new Map((s.lku_drafts||[]).filter(d=>d.tenant===u.tenant&&d.branch===q.branch&&d.month.startsWith(q.year+'-')).map(d=>[d.month,d]));
 const rows=Array.from({length:12},(_,i)=>{const month=q.year+'-'+String(i+1).padStart(2,'0'),draft=drafts.get(month),groups=byMonth.get(month)||new Map();return {month,draft_version:draft?.version||0,status:draft?'DRAFT_SIMULATION':'NOT_CREATED',currencies:[...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([currency,g])=>({currency,frequency:g.ids.size,volume_fc:String(g.volume),total_idr:String(g.idr)}))};});
 return {year:q.year,branch:q.branch,policy:'SIMULATION_ONLY',rows};
}
export function lkuSave(s,u,b){const p=lkuRead(s,u,b);need(b.synthetic===true,'SYNTHETIC_ONLY','LKU hanya untuk latihan sintetis.');need(b.expected_version===(p.draft?.version||0),'STALE_VERSION','Draft berubah. Muat ulang.',409);need(b.source_hash===p.source_hash,'STALE_REPORT_PREVIEW','Data sumber berubah. Muat ulang.',409);
 need(Array.isArray(b.rows)&&b.rows.length===p.rows.length&&b.rows.length>0&&b.rows.length<=200,'INVALID_FIELD','Isi seluruh valuta dalam unit.');const expected=p.rows.map(x=>x.currency);const seen=new Set();for(const r of b.rows){need(r&&expected.includes(r.currency)&&!seen.has(r.currency)&&['opening','purchase','sale'].every(k=>amount(r[k])),'INVALID_FIELD','Isi nominal valas bulat non-negatif untuk setiap valuta.');seen.add(r.currency);need(BigInt(r.opening)+BigInt(r.purchase)>=BigInt(r.sale),'INVALID_FIELD','Saldo akhir latihan tidak boleh negatif.');}
 const rows=b.rows.map(r=>({currency:r.currency,opening:r.opening,purchase:r.purchase,sale:r.sale,closing:String(BigInt(r.opening)+BigInt(r.purchase)-BigInt(r.sale))})).sort((a,b)=>a.currency.localeCompare(b.currency));const next={id:p.draft?.id||randomUUID(),tenant:u.tenant,branch:p.branch,month:p.month,version:(p.draft?.version||0)+1,rows,source_hash:p.source_hash,actor:u.id,at:clockDate().toISOString(),status:'DRAFT_SIMULATION'};s.lku_drafts??=[];const i=s.lku_drafts.findIndex(x=>x.id===next.id);if(i<0)s.lku_drafts.push(next);else s.lku_drafts[i]=next;
 s.events.push({id:randomUUID(),tenant:u.tenant,branch:p.branch,location:null,transaction_id:null,actor:u.id,kind:'LKU_BETA_DRAFT_SAVED',at:next.at,data:{draft_id:next.id,month:next.month,version:next.version}});return next;
}
export function validateLkuDrafts(s){const keys=new Set();for(const d of s.lku_drafts||[]){const key=JSON.stringify([d.tenant,d.branch,d.month]);if(keys.has(key)||d.status!=='DRAFT_SIMULATION'||!monthOK(d.month)||!Number.isSafeInteger(d.version)||d.version<1||!s.org_branches?.some(b=>b.tenant===d.tenant&&b.branch===d.branch)||!(/^[a-f0-9]{64}$/.test(d.source_hash))||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>200||new Set(d.rows.map(r=>r.currency)).size!==d.rows.length||!d.rows.every(r=>/^[A-Z]{3}$/.test(r.currency)&&['opening','purchase','sale'].every(k=>amount(r[k]))&&BigInt(r.opening)+BigInt(r.purchase)>=BigInt(r.sale)&&r.closing===String(BigInt(r.opening)+BigInt(r.purchase)-BigInt(r.sale))))throw Error('Draft LKU tidak valid');keys.add(key);}return s;}
