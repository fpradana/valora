import {branchCaseSummary} from './branch-compliance114.mjs';
// Scoped read adapter: select only the collections and fields needed by each report.
// Reuse domain calculations; this is not yet an SQL aggregation or relational write migration.
import {seed,run,requireThat} from './domain.mjs';
import {catalog} from './operations.mjs';
import {aggregateReport78} from './sql-report78.mjs';
import {branchHistory} from './branch-history71.mjs';
const txFields=['id','tenant','branch','location','creator','created_at','customer_id','customer_label','invoice_no','business_date','direction','total_idr','workflow','payment','physical','documents','review','lines','legs','usd_reference'];
const fields={transactions:txFields,org_branches:['id','tenant','branch','name','active'],org_locations:['id','tenant','branch','location','name','active'],customers:['id','tenant','branch','cif','type','archived','created_at'],kyc_profiles:['customer_id','tenant','branch','version'],rates:['id','tenant','branch','currency','face','grade','buy','sell','version','active'],events:['tenant','branch','kind','at','data'],stock:['id','tenant','branch','location','currency','face','grade','physical','reserved','minimum'],aml_cases:['id','tenant','branch','type','status','created_at','at','transaction_id','customer_id','policy']};
export const reportReadPath=path=>/^reports\/(?:preview\/(?:ALL|CONSOLIDATED|SUMMARY|THRESHOLD|TKT|TKM|UKA_STOCK|RATES|UNDERLYING|PAYMENT|SIPESAT|DENOMINATION|LKU|GOAML)|drilldown\/(?:CONSOLIDATED|SUMMARY|DENOMINATION|PAYMENT))$/.test(path);
export async function scopedCollection71(client,u,collection,{branch='',location=false,selectedLocation='',from='',to='',direction='',currency='',face='',grade='',excludeInactive=false,rateEvents=false}={}){
 const args=[collection,u.tenant],w=['r.collection=$1','r.tenant=$2'];const add=(key,value,operator='=')=>{if(value){args.push(value);w.push(`r.payload->>'${key}'${operator}$${args.length}`)}};
 add('branch',u.branch);if(branch&&branch!==u.branch)add('branch',branch);if(location)add('location',u.location);if(selectedLocation&&selectedLocation!==u.location)add('location',selectedLocation);add('business_date',from,'>=');add('business_date',to,'<=');add('direction',direction);add('currency',currency);add('face',face);add('grade',grade);
 if(excludeInactive)w.push("r.payload->>'workflow' NOT IN ('DRAFT','ARCHIVED','REJECTED','CANCELLED')");if(rateEvents)w.push("r.payload->>'kind'='RATE_CHANGED'");
 // Constant allowlist, not user-controlled SQL identifiers. Nested lines/legs are not returned to the HTTP caller by report domain.
 const shape=fields[collection].map(k=>`'${k}'`).join(',');
 const sql=`SELECT (SELECT COALESCE(jsonb_object_agg(k,v),'{}'::jsonb) FROM jsonb_each(r.payload) AS e(k,v) WHERE k IN (${shape})) AS payload FROM valora_sandbox.metadata m CROSS JOIN LATERAL jsonb_array_elements_text(m.payload->'order'->$1::text) WITH ORDINALITY AS o(key,ord) JOIN valora_sandbox.records r ON r.record_key=o.key WHERE m.key='state' AND ${w.join(' AND ')} ORDER BY o.ord ASC`;
 return (await client.query(sql,args)).rows.map(r=>r.payload);
}
function blank(){const s=seed();for(const k of Object.keys(s))if(Array.isArray(s[k]))s[k]=[];return s;}
export async function readReport71(client,u,path,q,{aggregate=false}={}){
 const code=path.split('/')[2];requireThat(catalog(u).some(d=>d.code===code),'SCOPE_DENIED','Laporan tidak tersedia dalam role ini.',403);if(path.includes('/drilldown/'))requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Rincian transaksi hanya untuk Manager/Admin.',403);
 const s=blank();s.org_branches=await scopedCollection71(client,u,'org_branches');if(q.location)s.org_locations=await scopedCollection71(client,u,'org_locations',{location:true});
 // Validate all filters before retrieving data, except drilldown group/hash which requires actual results.
 const preview=run(s,u,'GET','reports/preview/'+code,{},q);const f=preview.filter;
 // Name search uses the shared JS matcher, including Unicode case expansion, for previews and drilldowns.
 if(aggregate&&!f.search&&path.startsWith('reports/preview/')&&['CONSOLIDATED','SUMMARY'].includes(code)&&f.layout!=='LINES'&&!f.usd_equivalent)return aggregateReport78(client,u,preview);
 const opts={branch:f.branch||'',selectedLocation:f.location||''};const itemFilter={currency:f.currency||'',face:f.face||'',grade:f.grade||''};const cases=['THRESHOLD','TKT','TKM','GOAML'].includes(code);
 if(code==='UKA_STOCK')s.stock=await scopedCollection71(client,u,'stock',{...opts,...itemFilter,location:true});
 else if(code==='RATES'){s.rates=await scopedCollection71(client,u,'rates',{...opts,...itemFilter});if(f.view==='ANALYTIC'||f.view==='EXTENDED')s.events=await scopedCollection71(client,u,'events',{...opts,rateEvents:true});}
 else if(code==='SIPESAT'){s.customers=await scopedCollection71(client,u,'customers',opts);if(f.view==='ANALYTIC'||f.view==='EXTENDED')s.kyc_profiles=await scopedCollection71(client,u,'kyc_profiles',opts);}
 else {s.transactions=await scopedCollection71(client,u,'transactions',cases?opts:{...opts,location:true,from:f.from,to:f.to,direction:f.direction,excludeInactive:true});if(cases)s.aml_cases=await scopedCollection71(client,u,'aml_cases',opts);if(cases||(['ALL','UNDERLYING'].includes(code)||f.layout==='LINES'))s.customers=await scopedCollection71(client,u,'customers',{branch:opts.branch});}
 return run(s,u,'GET',path,{},q);
}
export async function readBranchHistory71(client,u,q){requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses monitoring tidak tersedia.',403);const s={org_branches:await scopedCollection71(client,u,'org_branches'),transactions:[]};branchHistory(s,u,q);s.transactions=await scopedCollection71(client,u,'transactions',{branch:q.branch,from:q.from,to:q.to,direction:q.direction,location:true,excludeInactive:true});return branchHistory(s,u,q);}

export async function readBranchCases114(client,u,q){
 requireThat(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses monitoring tidak tersedia.',403);
 const s={org_branches:await scopedCollection71(client,u,'org_branches'),transactions:[],aml_cases:[]};
 const f=branchCaseSummary(s,u,q).filter;
 s.transactions=await scopedCollection71(client,u,'transactions',{branch:f.branch,from:f.from,to:f.to,direction:f.direction,location:true,excludeInactive:true});
 s.aml_cases=await scopedCollection71(client,u,'aml_cases',{branch:f.branch});
 return branchCaseSummary(s,u,f);
}
