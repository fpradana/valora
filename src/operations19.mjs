import {inScope,requireThat} from './domain.mjs';import {validDate} from './calendar.mjs';import {paginate} from './pagination.mjs';
export function countHistory(s,u,path,q={}){
 if(path!=='stock/count/history'&&!/^stock\/count\/history\/[^/]+$/.test(path))return undefined;
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses hitung fisik tidak tersedia.',403);
 const events=s.events.filter(e=>e.kind==='STOCK_COUNT_RECORDED'&&inScope(u,e));
 const reviews=new Map(s.events.filter(e=>e.kind==='STOCK_COUNT_REVIEWED'&&inScope(u,e)).map(e=>[e.data.count_id,{id:e.id,actor:e.actor,at:e.at,decision:e.data.decision,reason:e.data.reason}]));
 const project=e=>({id:e.id,at:e.at,location:e.location,branch:e.branch,actor:e.actor,...structuredClone(e.data),...(reviews.has(e.id)?{review:reviews.get(e.id)}:{})});
 if(path!=='stock/count/history'){const e=events.find(e=>e.id===path.split('/').at(-1));requireThat(e,'NOT_FOUND','Pencatatan tidak tersedia.',404);return project(e)}
 const {from='',to='',status='',location='',branch=''}=q;requireThat((!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to),'INVALID_DATE','Periode hitung fisik tidak valid.');requireThat(!status||['MATCHED','VARIANCE'].includes(status),'INVALID_ENUM','Status tidak valid.');
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'});
 const list=events.filter(e=>{const day=fmt.format(new Date(e.at));return (!location||e.location===location)&&(!branch||e.branch===branch)&&(!status||e.data.status===status)&&(!from||day>=from)&&(!to||day<=to)}).reverse();
 // Legacy unpaged response retained. Paged directory omits line data until an authorized detail request.
 if(q.page===undefined&&q.limit===undefined)return list.map(project);
 return paginate(list,q,e=>({id:e.id,at:e.at,location:e.location,branch:e.branch,actor:e.actor,status:e.data.status,reason:e.data.reason,position_count:e.data.rows.length,variance_count:e.data.rows.filter(r=>r.variance!=='0').length,review_status:reviews.get(e.id)?.decision||(e.data.status==='VARIANCE'?'PENDING':'NOT_REQUIRED')}));
}
