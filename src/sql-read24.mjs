import {summarySql127,summaryFields127} from './transaction-summary127.mjs';
// Scoped read-only canonical JSONB queries. Preserve exact legacy ordering and audit masking.
import {run,seed,projectTransaction} from './domain.mjs';
import {pageParams} from './pagination.mjs';
import {validateReviewQuery,reviewDirectory} from './review-directory66.mjs';
export function buildOperationalRead24(u,path,q={}){
 const audit=path==='audit';if(!audit&&path!=='reviews')throw Error('Unsupported native route');
 const s=seed();s.events=[];s.transactions=[];run(s,u,'GET',path,{},q); // exact domain authorization and pagination validation
 const args=[audit?'events':'transactions',u.tenant];const w=['r.collection=$1','r.tenant=$2'];
 for(const key of ['branch','location'])if(u[key]){args.push(u[key]);w.push(`r.payload->>'${key}'=$${args.length}`)}
 if(audit&&u.role!=='Compliance')w.push("r.payload->>'kind' !~ '^(COMPLIANCE_|SCREENING_|WATCHLIST_)'");
 if(!audit){w.push("r.payload->>'review'='PENDING'","r.payload->>'workflow'='SUBMITTED'");const f=validateReviewQuery(q);for(const [key,operator,value] of [['direction','=',f.direction],['payment','=',f.payment],['business_date','>=',f.from],['business_date','<=',f.to]])if(value){args.push(value);w.push(`r.payload->>'${key}'${operator}$${args.length}`)}}
 const cte=`WITH scoped AS (SELECT ${audit?"r.payload-'data'":"r.payload"} AS payload,o.ord FROM valora_sandbox.metadata m CROSS JOIN LATERAL jsonb_array_elements_text(m.payload->'order'->$1::text) WITH ORDINALITY AS o(key,ord) JOIN valora_sandbox.records r ON r.record_key=o.key WHERE m.key='state' AND ${w.join(' AND ')})`;
 return {cte,args,audit};
}
export async function readOperational24(client,u,path,q={}){
 const {cte,args,audit}=buildOperationalRead24(u,path,q);
 if(!audit){const f=validateReviewQuery(q);if(f.search||q.sort||!f.page){const {rows}=await client.query(`${cte} SELECT payload FROM scoped ORDER BY ord ASC`,args);return reviewDirectory(rows.map(x=>x.payload),q,t=>projectTransaction(t,u));}const {limit}=f.page;let page=f.page.page;const withSummary=q.summary==='1';const counts=(await client.query(`${cte} SELECT count(*)::int AS total${withSummary?`, count(*) FILTER (WHERE payload->>'payment'<>'VERIFIED')::int AS unpaid, COALESCE(sum((payload->>'total_idr')::numeric),0)::text AS total_idr, ${summarySql127}`:''} FROM scoped`,args)).rows[0];const total=counts.total;if(withSummary)page=Math.min(page,Math.max(1,Math.ceil(total/limit)));const {rows}=await client.query(`${cte} SELECT payload FROM scoped ORDER BY ord ASC LIMIT $${args.length+1} OFFSET $${args.length+2}`,[...args,limit,(page-1)*limit]);return {items:rows.map(x=>projectTransaction(x.payload,u)),total,page,limit,pages:Math.ceil(total/limit),...(withSummary?{sort:'newest',summary:{...summaryFields127(counts),count:total,review:total,unpaid:counts.unpaid,total_idr:counts.total_idr}}:{})};}
 // Preserve JS Unicode lowercasing and matching semantics; fetch only scoped, masked audit rows.
 if(q.q||q.sort){const {rows}=await client.query(`${cte} SELECT payload FROM scoped ORDER BY ord ASC`,args);const s=seed();s.events=rows.map(x=>x.payload);return run(s,u,'GET','audit',{},q);}
 const p=pageParams(q);if(!p){const {rows}=await client.query(`${cte} SELECT payload FROM scoped ORDER BY ord DESC`,args);return rows.map(x=>x.payload);}
 const total=(await client.query(`${cte} SELECT count(*)::int AS total FROM scoped`,args)).rows[0].total;
 const {rows}=await client.query(`${cte} SELECT payload FROM scoped ORDER BY ord DESC LIMIT $${args.length+1} OFFSET $${args.length+2}`,[...args,p.limit,(p.page-1)*p.limit]);
 return {items:rows.map(x=>x.payload),total,page:p.page,limit:p.limit,pages:Math.ceil(total/p.limit)};
}
