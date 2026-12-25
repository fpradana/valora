import {randomUUID} from 'node:crypto';
import {DomainError,inScope,capabilities} from './domain.mjs';
import {VERSION} from './version.mjs';
import {BETA_LABEL,feedbackErrors,routeScope,feedbackStatuses} from './beta-feedback-client.mjs';
const need=(x,c,m,status=422)=>{if(!x)throw new DomainError(c,m,status)};
const manager=u=>['Admin','Owner'].includes(u.role);
const statusOK=x=>feedbackStatuses.some(([k])=>k===x);
const view=r=>({id:r.id,category:r.category,message:r.message,route:r.route,role:r.role,version:r.version,release:r.release,status:r.status,revision:r.revision,at:r.at,updated_at:r.updated_at});
function allowed(u,r){return inScope(u,r)&&(manager(u)||r.actor===u.id);}
function only(b,keys){need(Object.keys(b).every(k=>keys.includes(k)),'INVALID_FIELD','Field feedback tidak diizinkan.');}
export function feedbackRead(s,u,q){only(q,['page','status']);need(q.status===undefined||q.status===''||statusOK(q.status),'INVALID_FIELD','Status tidak valid.');const page=Number(q.page??1);need(Number.isSafeInteger(page)&&page>=1&&page<=10000,'INVALID_QUERY','Halaman tidak valid.');const rows=(s.beta_feedback||[]).filter(r=>allowed(u,r)&&(!q.status||r.status===q.status)).slice().reverse();return {items:rows.slice((page-1)*20,page*20).map(view),total:rows.length,page,pages:Math.max(1,Math.ceil(rows.length/20)),can_manage:manager(u)};}
function audit(s,u,r,kind){s.events.push({id:randomUUID(),tenant:r.tenant,branch:r.branch,location:r.location,actor:u.id,transaction_id:null,kind,at:new Date().toISOString(),data:{feedback_id:r.id,status:r.status,revision:r.revision}});}
export function feedbackWrite(s,u,path,b){
 if(path==='beta/feedback'){
  only(b,['category','message','route','synthetic']);const errors=feedbackErrors(b);need(!Object.keys(errors).length,'INVALID_FIELD',Object.values(errors)[0]);need(capabilities[u.role]?.includes(routeScope(b.route)),'SCOPE_DENIED','Halaman feedback tidak valid untuk role aktif.',403);
  const records=s.beta_feedback||[];need(records.filter(r=>r.tenant===u.tenant).length<5000,'FEEDBACK_LIMIT','Kapasitas feedback tenant tercapai.',409);need(records.filter(r=>r.tenant===u.tenant&&r.actor===u.id&&Date.parse(r.at)>Date.now()-60000).length<5,'FEEDBACK_LIMIT','Tunggu satu menit sebelum mengirim feedback lagi.',429);
  const at=new Date().toISOString(),r={id:randomUUID(),tenant:u.tenant,branch:u.branch||null,location:u.location||null,actor:u.id,role:u.role,version:VERSION,release:BETA_LABEL,route:b.route,category:b.category,message:b.message.trim(),synthetic:true,status:'OPEN',revision:1,at,updated_at:at};s.beta_feedback??=[];s.beta_feedback.push(r);audit(s,u,r,'BETA_FEEDBACK_CREATED');return {id:r.id,status:r.status,revision:r.revision};
 }
 if(/^beta\/feedback\/[A-Za-z0-9_-]+\/status$/.test(path)){
  only(b,['status','expected_revision']);need(manager(u),'SCOPE_DENIED','Hanya Admin atau Owner dapat meninjau feedback.',403);const r=(s.beta_feedback||[]).find(r=>r.id===path.split('/')[2]&&allowed(u,r));need(r,'NOT_FOUND','Feedback tidak ditemukan.',404);need(b.expected_revision===r.revision,'STALE_VERSION','Status berubah. Muat ulang.',409);need(statusOK(b.status)&&b.status!==r.status,'INVALID_FIELD','Pilih status baru.');r.status=b.status;r.revision++;r.updated_at=new Date().toISOString();audit(s,u,r,'BETA_FEEDBACK_STATUS_CHANGED');return {id:r.id,status:r.status,revision:r.revision};
 }
}
export function validateBetaFeedback(s){for(const r of s.beta_feedback||[]){if(r.synthetic!==true||Object.keys(feedbackErrors(r)).length||!capabilities[r.role]?.includes(routeScope(r.route))||!statusOK(r.status)||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.actor!=='string'||typeof r.version!=='string'||typeof r.release!=='string'||!Number.isFinite(Date.parse(r.at))||!Number.isFinite(Date.parse(r.updated_at)))throw Error('Feedback beta tidak valid');}return s;}
