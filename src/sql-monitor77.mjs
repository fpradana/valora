// SQL aggregation of canonical transaction records. No raw transaction or payment leg leaves SQL.
// Keep the same calendar, scope validation, ordering and JSON shape as the domain monitor.
import {validMonitoringRow,validMonitoringHistory} from './monitor-read9948.mjs';
import {branchHistory} from './branch-history71.mjs';
import {scopedCollection71} from './sql-report71.mjs';
import {requireThat} from './domain.mjs';
export function buildMonitor77(u,filter,branches){
 const args=[u.tenant,filter.from,filter.to,branches];
 const where=["r.collection='transactions'","r.tenant=$1","r.payload->>'business_date'>=$2","r.payload->>'business_date'<=$3","r.payload->>'branch'=ANY($4::text[])","r.payload->>'direction' IN ('BNS','BNB')","r.payload->>'workflow' NOT IN ('DRAFT','ARCHIVED','REJECTED','CANCELLED')"];
 if(u.location){args.push(u.location);where.push(`r.payload->>'location'=$${args.length}`)}
 if(filter.direction){args.push(filter.direction);where.push(`r.payload->>'direction'=$${args.length}`)}
 return {args,sql:`WITH scoped AS (SELECT r.payload AS p FROM valora_sandbox.records r WHERE ${where.join(' AND ')})
 SELECT p->>'business_date' AS day,p->>'branch' AS branch,count(*)::text AS count,
 count(*) FILTER(WHERE p->>'direction'='BNS')::text AS bns,count(*) FILTER(WHERE p->>'direction'='BNB')::text AS bnb,
 COALESCE(sum((p->>'total_idr')::numeric),0)::text AS submitted_idr,
 COALESCE(sum((p->>'total_idr')::numeric) FILTER(WHERE p->>'direction'='BNS'),0)::text AS bns_submitted_idr,
 COALESCE(sum((p->>'total_idr')::numeric) FILTER(WHERE p->>'direction'='BNB'),0)::text AS bnb_submitted_idr,
 COALESCE(sum((SELECT COALESCE(sum((l->>'realized_idr')::numeric),0) FROM jsonb_array_elements(COALESCE(p->'legs','[]'::jsonb)) AS l)),0)::text AS realized_idr,
 count(*) FILTER(WHERE p->>'physical'='HANDED_OVER')::text AS handed_over
 FROM scoped GROUP BY 1,2`};
}
export async function readBranchHistory77(client,u,q){
 requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses monitoring tidak tersedia.',403);
 const org_branches=await scopedCollection71(client,u,'org_branches');
 const result=branchHistory({org_branches,transactions:[]},u,q);
 const days=new Map(result.rows.map(r=>[r.day,r])),branches=new Map(result.branch_rows.map(r=>[r.branch,r]));
 const {sql,args}=buildMonitor77(u,result.filter,[...branches.keys()]);
 if(!branches.size)return result;
 const rows=(await client.query(sql,args)).rows;
 const counts=['count','bns','bnb','handed_over'],money=['submitted_idr','bns_submitted_idr','bnb_submitted_idr','realized_idr'];
 const seen=new Set();
 if(!Array.isArray(rows))throw Error('Invalid monitor aggregate response');
 for(const row of rows){
  const day=days.get(row?.day),branch=branches.get(row?.branch),key=JSON.stringify([row?.day,row?.branch]);
  if(!day||!branch||seen.has(key))throw Error('Unexpected monitor aggregate scope or duplicate');
  seen.add(key);
  if(!counts.every(k=>typeof row[k]==='string'&&/^(0|[1-9]\d*)$/.test(row[k])))throw Error('Invalid monitor count');
  const normalized={...row,...Object.fromEntries(counts.map(k=>[k,Number(row[k])]))};
  if(!validMonitoringRow(normalized,result.filter.direction)||normalized.count===0)throw Error('Invalid monitor aggregate totals');
  for(const target of [day,branch]){for(const k of counts){const n=normalized[k];if(!Number.isSafeInteger(target[k]+n))throw Error('Invalid monitor count');target[k]+=n;}for(const k of money)target[k]=String(BigInt(target[k])+BigInt(row[k]));}
 }
 for(const row of result.rows){result.summary.count+=row.count;for(const key of ['submitted_idr','realized_idr'])result.summary[key]=String(BigInt(result.summary[key])+BigInt(row[key]));}
 if(!validMonitoringHistory(result,result.filter))throw Error('Invalid monitor reconciliation');
 return result;
}
