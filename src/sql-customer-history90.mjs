// Read-only canonical history. Reuse domain validation and exact text-search semantics.
import {requireThat} from './domain.mjs';
import {historyOptions90,historyPage90,projectHistory90} from './customer-history88.mjs';
export const historyReadPath90=path=>/^customers\/[^/]+\/history$/.test(path);
const columns=['id','invoice_no','direction','workflow','business_date','created_at','branch','location','total_idr','source_funds','purpose'];
const shape=columns.map(k=>`'${k}'`).join(',');
export function buildHistory90(u,id,opts){
 const args=[u.tenant,id];const param=v=>{args.push(v);return '$'+args.length};
 const w=["r.collection='transactions'","r.tenant=$1",`(r.payload->>'customer_id'=$2 OR EXISTS (SELECT 1 FROM valora_sandbox.records linked WHERE linked.collection='customers' AND linked.tenant=$1 AND linked.record_key=r.payload->>'customer_id' AND linked.payload->>'canonical_id'=$2))`];
 if(u.branch)w.push(`r.payload->>'branch'=${param(u.branch)}`);if(u.location)w.push(`r.payload->>'location'=${param(u.location)}`);
 if(u.role==='Teller')w.push(`(r.payload->>'workflow' NOT IN ('DRAFT','ARCHIVED') OR r.payload->>'creator'=${param(u.id)})`);
 for(const [key,op,v] of [['direction','=',opts.direction],['workflow','=',opts.workflow],['business_date','>=',opts.from],['business_date','<=',opts.to]])if(v)w.push(`r.payload->>'${key}'${op}${param(v)}`);
 const cte=`WITH scoped AS (SELECT r.payload AS p FROM valora_sandbox.records r WHERE ${w.join(' AND ')})`;
 const asc=opts.sort==='oldest', dateDir=asc?'ASC':'DESC', idDir=asc?'DESC':'ASC';
 const order=`${opts.sort.startsWith('total_')?`(p->>'total_idr')::numeric ${opts.sort==='total_asc'?'ASC':'DESC'}, `:''}COALESCE(p->>'business_date','') COLLATE "C" ${dateDir}, COALESCE(p->>'created_at','') COLLATE "C" ${dateDir}, (p->>'id') COLLATE "C" ${idDir}`;
 const select=`SELECT (SELECT COALESCE(jsonb_object_agg(k,v),'{}'::jsonb) FROM jsonb_each(p) AS e(k,v) WHERE k IN (${shape})) AS payload FROM scoped`;
 return {args,cte,order,select};
}
export async function readCustomerHistory90(client,u,path,q={}){
 requireThat(u&&['Teller','Manager','Admin','Compliance'].includes(u.role),'SCOPE_DENIED','Aksi tidak tersedia untuk role ini.',403);
 const id=path.split('/')[1];const args=[u.tenant,id,...(u.branch?[u.branch]:[])];
 const found=(await client.query(`SELECT 1 AS found FROM valora_sandbox.records WHERE collection='customers' AND tenant=$1 AND record_key=$2${u.branch?" AND payload->>'branch'=$3":''}`,args)).rows.length;
 requireThat(found,'NOT_FOUND','CIF tidak ditemukan.',404);
 const opts=historyOptions90(q),plan=buildHistory90(u,id,opts);const {cte,select,order}=plan;
 // Preserve exact JS Unicode substring behavior without loading unrelated transactions or private fields.
 if(opts.receipt){const rows=(await client.query(`${cte} ${select}`,plan.args)).rows.map(x=>x.payload);return historyPage90(rows,opts);}
 const a=(await client.query(`${cte} SELECT count(*)::text AS total,COALESCE(sum((p->>'total_idr')::numeric),0)::text AS total_idr FROM scoped`,plan.args)).rows[0];
 const total=Number(a.total);if(!Number.isSafeInteger(total)||total<0)throw Error('Invalid history aggregate count');
 const {limit}=opts.p,page=Math.min(opts.p.page,Math.max(1,Math.ceil(total/limit)));
 const rows=(await client.query(`${cte} ${select} ORDER BY ${order} LIMIT $${plan.args.length+1} OFFSET $${plan.args.length+2}`,[...plan.args,limit,(page-1)*limit])).rows;
 return {items:rows.map(x=>projectHistory90(x.payload)),total,page,limit,pages:Math.ceil(total/limit),sort:opts.sort,summary:{count:total,total_idr:String(BigInt(a.total_idr))}};
}
