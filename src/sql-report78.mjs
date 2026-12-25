import {validatedAggregateGroups} from './report-integrity9954.mjs';
// Aggregate only after the domain has validated every report parameter on an empty scoped state.
// Retain canonical JSONB as source of truth; snapshot writes and drilldowns still use domain logic.
import {fingerprintReport15} from './report15.mjs';
export function buildAggregate78(u,preview){
 const f=preview.filter,group=preview.code==='CONSOLIDATED'?'branch':'business_date';
 if(!['CONSOLIDATED','SUMMARY'].includes(preview.code))throw Error('Unsupported aggregate report');
 const args=[u.tenant],where=["r.collection='transactions'","r.tenant=$1","r.payload->>'workflow' NOT IN ('DRAFT','ARCHIVED','REJECTED','CANCELLED')"];
 const param=v=>{args.push(v);return '$'+args.length};
 const eq=(k,v)=>{if(v)where.push(`r.payload->>'${k}'=${param(v)}`)};
 eq('branch',u.branch);if(f.branch!==u.branch)eq('branch',f.branch);eq('location',u.location);if(f.location!==u.location)eq('location',f.location);
 eq('direction',f.direction);if(f.from)where.push(`r.payload->>'business_date'>=${param(f.from)}`);if(f.to)where.push(`r.payload->>'business_date'<=${param(f.to)}`);
 if(f.view==='ANALYTIC'){
  eq('workflow',f.workflow);eq('payment',f.payment);
  if(f.physical==='PENDING')where.push("r.payload->>'physical' IS DISTINCT FROM 'HANDED_OVER'");else eq('physical',f.physical);
  if(f.receipt)where.push(`strpos(upper(COALESCE(r.payload->>'invoice_no','') COLLATE "C"),${param(f.receipt)})>0`);
  if(f.currency)where.push(`EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(r.payload->'lines','[]'::jsonb)) AS l WHERE l->>'currency'=${param(f.currency)})`);
 }
 const groupExpr=group==='business_date'&&f.bucket==='WEEK'?"to_char(date_trunc('week',(p->>'business_date')::date::timestamp),'YYYY-MM-DD')":group==='business_date'&&f.bucket==='MONTH'?"left(p->>'business_date',7)":`p->>'${group}'`;
 return {args,sql:`WITH scoped AS (SELECT r.payload AS p FROM valora_sandbox.records r WHERE ${where.join(' AND ')})
 SELECT ${groupExpr} AS group_key,count(*)::text AS count,
 count(*) FILTER(WHERE p->>'direction'='BNS')::text AS bns_count,
 count(*) FILTER(WHERE p->>'direction'='BNB')::text AS bnb_count,
 COALESCE(sum((p->>'total_idr')::numeric) FILTER(WHERE p->>'direction'='BNS'),0)::text AS bns_idr,
 COALESCE(sum((p->>'total_idr')::numeric) FILTER(WHERE p->>'direction'='BNB'),0)::text AS bnb_idr,
 COALESCE(sum((p->>'total_idr')::numeric),0)::text AS total_idr,
 count(*) FILTER(WHERE p->>'payment'='VERIFIED')::text AS paid,
 count(*) FILTER(WHERE p->>'physical'='HANDED_OVER')::text AS handed_over,
 COALESCE(sum((SELECT COALESCE(sum((l->>'realized_idr')::numeric),0) FROM jsonb_array_elements(COALESCE(p->'legs','[]'::jsonb)) AS l)),0)::text AS actual_idr
 FROM scoped GROUP BY 1`};
}
const count=x=>{const n=Number(x);if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid aggregate count');return n};
const amount=x=>String(BigInt(x));
export async function aggregateReport78(client,u,preview){
 const {sql,args}=buildAggregate78(u,preview),grouped=validatedAggregateGroups((await client.query(sql,args)).rows,u,preview);
 const metrics={transactions:0,submitted_idr:'0',realized_idr:'0',paid:0,handed_over:0};
 const rows=grouped.map(g=>{const n=count(g.count),paid=count(g.paid),handed=count(g.handed_over);metrics.transactions=count(metrics.transactions+n);metrics.paid=count(metrics.paid+paid);metrics.handed_over=count(metrics.handed_over+handed);metrics.submitted_idr=amount(BigInt(metrics.submitted_idr)+BigInt(g.total_idr));metrics.realized_idr=amount(BigInt(metrics.realized_idr)+BigInt(g.actual_idr));const row=[g.group_key,n,amount(g.bns_idr),amount(g.bnb_idr),amount(g.total_idr)];if(['EXTENDED','ANALYTIC'].includes(preview.filter.view))row.push(paid,handed,amount(g.actual_idr));if(preview.code==='SUMMARY')row.push(count(g.bns_count),count(g.bnb_count));return row});
 const out={...preview,rows,unique_transactions:metrics.transactions};
 return preview.filter.view==='ANALYTIC'?fingerprintReport15(out,metrics):out;
}
