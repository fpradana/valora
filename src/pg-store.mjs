import {pgPermissionRehearsalEnabled} from './permission-pg-config-v20.mjs';
import {validatePermissionStorage} from './permission-storage-v20.mjs';
import {persistCanonicalDelta96} from './canonical-batch96.mjs';
import {compareBalances93,shadowBalances93} from './relational-balances93.mjs';
import {relationalRehearsalEnabled92,reconciliationSummary92,relationalWriteGate92} from './relational-gate92.mjs';
import {catalogueRehearsalEnabled91,catalogueWriteGate91,compareFavorites91} from './relational-rehearsal91.mjs';
import {compareAdministrativeShadow80,shadowCollections80} from './relational-shadow80.mjs';
import {compareDocumentCatalogue79} from './relational-shadow79.mjs';
import {nativeRead20} from './sql-read20.mjs';
import {syncProjection,projectionIntegrity} from './relational-projection.mjs';
import pg from 'pg';import {drizzle} from 'drizzle-orm/node-postgres';import {eq,sql} from 'drizzle-orm';import {lock,records,metadata} from './pg-schema.mjs';import {seed} from './domain.mjs';import {encodeState,decodeState,diffRows,assertCanonicalReadback} from './state-codec.mjs';import {validateState} from './backup.mjs';
export class PgStore{
 constructor(url=process.env.DATABASE_URL,options={}){if(!url)throw Error('DATABASE_URL wajib diisi.');if(/^\/valora_(?:dev|qa)13_/.test(new URL(url).pathname))throw Error('DEV 0.13 database quarantined; use a fresh supported sandbox.');this.connectionUrl=new URL(url).href;this.verifyCatalogueWrites=catalogueRehearsalEnabled91(url,options);this.verifyRelationalWrites=relationalRehearsalEnabled92(url,options);this.pool=new pg.Pool({connectionString:url,max:5,connectionTimeoutMillis:5000,idleTimeoutMillis:30000,query_timeout:30000,application_name:'valora'});this.pool.on('error',()=>{});this.db=drizzle(this.pool)}
 async ping(){const r=await this.pool.query("SELECT 1 AS ok, EXISTS(SELECT 1 FROM valora_sandbox.metadata WHERE key='state') AS initialized");return r.rows[0]}
 async locked(fn){return this.db.transaction(async tx=>{await tx.execute(sql`SET LOCAL lock_timeout = '5s'`);await tx.execute(sql`SET LOCAL statement_timeout = '30s'`);const acquired=await tx.execute(sql`SELECT id FROM valora_sandbox.state_lock WHERE id=1 FOR UPDATE`);if(acquired.rows.length!==1)throw Error('Migration lock missing. Run db:migrate.');return fn(tx)})}
 async execute(fn,write=false){
  const rehearsal=[process.env.VALORA_PG_RBAC_REHEARSAL,process.env.VALORA_RBAC_REHEARSAL,process.env.VALORA_SUPER_ADMIN_REHEARSAL].some(x=>x!==undefined&&x!=='0');
  if(rehearsal&&(!pgPermissionRehearsalEnabled()||this.connectionUrl!==new URL(process.env.DATABASE_URL).href))throw Error('PostgreSQL RBAC rehearsal requires matching disposable database configuration');
  return this.locked(async tx=>{
  const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));const old=await tx.select().from(records).orderBy(records.collection,records.key);
  // decodeState owns its mutable graph; old rows and metadata remain untouched.
  if(rehearsal&&!m)throw Error('PostgreSQL RBAC rehearsal requires an initialized disposable database');
  const s=m?decodeState(old,m.payload):seed();validatePermissionStorage(s);
  if(rehearsal)assertCanonicalReadback(encodeState(s),old,m.payload);
  const result=await fn(s);
  if(write||!m){validatePermissionStorage(s);await (this.verifyRelationalWrites?relationalWriteGate92:catalogueWriteGate91)({enabled:this.verifyRelationalWrites||this.verifyCatalogueWrites,initialized:!!m,verify:()=>this.verifyRelationalWrites?this.verifyRelationalInTransaction(tx):this.verifyCatalogueInTransaction(tx),persist:async()=>{const expected=encodeState(s),{upsert,remove}=diffRows(old,expected.rows);
   await persistCanonicalDelta96({remove,upsert},(kind,json)=>kind==='remove'
    ?tx.execute(sql`DELETE FROM valora_sandbox.records r USING jsonb_to_recordset(${json}::jsonb) AS x(collection text,key text) WHERE r.collection=x.collection AND r.record_key=x.key`)
    :tx.execute(sql`INSERT INTO valora_sandbox.records (collection,record_key,tenant,payload) SELECT x.collection,x.key,x.tenant,x.payload FROM jsonb_to_recordset(${json}::jsonb) AS x(collection text,key text,tenant text,payload jsonb) WHERE true ON CONFLICT (collection,record_key) DO UPDATE SET tenant=EXCLUDED.tenant,payload=EXCLUDED.payload`));
   await tx.insert(metadata).values({key:'state',payload:expected.meta}).onConflictDoUpdate({target:metadata.key,set:{payload:expected.meta}});
   const [saved]=await tx.select().from(metadata).where(eq(metadata.key,'state'));const savedRows=await tx.select().from(records);
   assertCanonicalReadback(expected,savedRows,saved?.payload);
   await syncProjection(tx,s,sql);}});await tx.update(lock).set({revision:sql`revision + 1`}).where(eq(lock.id,1));
  }return result;
 })}
 // Consistent, read-only snapshot under the same writer lock. Never repairs anything.
 async integrity(){return this.locked(async tx=>{const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const rows=await tx.select().from(records);const s=validateState(decodeState(rows,m.payload));assertCanonicalReadback(encodeState(s),rows,m.payload);return projectionIntegrity(tx,s,sql)})}
 // Migration rehearsal: existing typed table, checked against canonical records/order under writer lock.
 async shadowDocumentCatalogue(){return this.locked(tx=>this.verifyCatalogueInTransaction(tx))}
 async verifyCatalogueInTransaction(tx){const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const rows=await tx.select().from(records).where(eq(records.collection,'document_types'));if(rows.some(r=>r.key!==r.payload?.id||r.tenant!==r.payload?.tenant))throw Error('Document catalogue canonical key mismatch');const typed=(await tx.execute(sql`SELECT id,tenant,code,label,active,version,CASE WHEN mod(extract(microseconds FROM at)::bigint,1000)=0 THEN to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') ELSE to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') END AS at FROM valora_finance.document_types`)).rows;return compareDocumentCatalogue79(rows.map(r=>r.payload),typed,m.payload.order?.document_types)}
 // Three existing typed master projections; one locked read-only comparison, no repair.
 async shadowAdministrativeMasters(){return this.locked(tx=>this.verifyAdministrativeInTransaction(tx))}
 async verifyAdministrativeInTransaction(tx){const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const canonical={};for(const collection of shadowCollections80){const rows=await tx.select().from(records).where(eq(records.collection,collection));if(rows.some(r=>r.key!==r.payload?.id||r.tenant!==r.payload?.tenant))throw Error('Administrative shadow canonical key mismatch');canonical[collection]=rows.map(r=>r.payload)}const typed={
 bank_references:(await tx.execute(sql`SELECT id,tenant,version,account_ref,bank,holder,usage,active,official,CASE WHEN mod(extract(microseconds FROM at)::bigint,1000)=0 THEN to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') ELSE to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') END AS at FROM valora_finance.bank_references`)).rows,
 legal_profiles:(await tx.execute(sql`SELECT id,tenant,version,application_ref,qr_ref,kpmiu_ref,license_letter_ref,national_license_ref,to_char(application_date,'YYYY-MM-DD') AS application_date,to_char(kpmiu_date,'YYYY-MM-DD') AS kpmiu_date,to_char(license_letter_date,'YYYY-MM-DD') AS license_letter_date,to_char(operation_date,'YYYY-MM-DD') AS operation_date,to_char(expiry_date,'YYYY-MM-DD') AS expiry_date,official,CASE WHEN mod(extract(microseconds FROM at)::bigint,1000)=0 THEN to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') ELSE to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') END AS at FROM valora_finance.legal_profiles`)).rows,
 invoice_templates:(await tx.execute(sql`SELECT id,tenant,version,title,footer,series,reset_period,counter_scope,number_pattern,kupva_code,template_name,header_mode,subtitle,CASE WHEN mod(extract(microseconds FROM at)::bigint,1000)=0 THEN to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') ELSE to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') END AS at FROM valora_finance.invoice_templates`)).rows.map(({series,reset_period,counter_scope,number_pattern,kupva_code,template_name,header_mode,subtitle,...r})=>({...r,...(series===null?{}:{series}),...(reset_period===null?{}:{reset_period}),...(counter_scope===null?{}:{counter_scope}),...(number_pattern==null?{}:{number_pattern}),...(kupva_code==null?{}:{kupva_code}),...(template_name==null?{}:{template_name}),...(header_mode==null?{}:{header_mode}),...(subtitle==null?{}:{subtitle})}))};return compareAdministrativeShadow80(canonical,typed,m.payload.order)}
 // Read-only currency favorites shadow using minimal canonical scope fields (no credentials).
 async shadowCurrencyFavorites(){return this.locked(tx=>this.verifyFavoritesInTransaction(tx))}
 async verifyFavoritesInTransaction(tx){const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const rows=await tx.select().from(records).where(eq(records.collection,'currency_favorites'));if(rows.some(r=>r.key!==r.payload?.id||r.tenant!==r.payload?.tenant))throw Error('Currency favorites canonical key mismatch');
 const typed=(await tx.execute(sql`SELECT id,tenant,actor,currency,active,version,CASE WHEN mod(extract(microseconds FROM at)::bigint,1000)=0 THEN to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') ELSE to_char(at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') END AS at FROM valora_finance.currency_favorites`)).rows;
 const accounts=(await tx.execute(sql`SELECT payload->>'id' AS id,tenant,payload->>'role' AS role,payload->>'branch' AS branch FROM valora_sandbox.records WHERE collection='accounts'`)).rows;
 const rates=(await tx.execute(sql`SELECT tenant,payload->>'branch' AS branch,payload->>'currency' AS currency FROM valora_sandbox.records WHERE collection='rates'`)).rows;
 return compareFavorites91(rows.map(r=>r.payload),typed,m.payload.order?.currency_favorites,accounts,rates)}
 // Exact reconstruction of rate metadata, stock denomination references and cash.
 async shadowBalances(){return this.locked(tx=>this.verifyBalancesInTransaction(tx))}
 async verifyBalancesInTransaction(tx){const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const canonical={};for(const collection of shadowBalances93){const rows=await tx.select().from(records).where(eq(records.collection,collection));if(rows.some(r=>r.tenant!==r.payload?.tenant||r.key!==(collection==='cash'?[r.payload.tenant,r.payload.branch,r.payload.location].join('|'):r.payload?.id)))throw Error('Balance shadow canonical key mismatch');canonical[collection]=rows.map(r=>r.payload)}const typed={
 rates:(await tx.execute(sql`SELECT id,tenant,branch,currency,face::text AS face,grade,buy::text AS buy,sell::text AS sell,quote_unit,version,as_of,active FROM valora_finance.rates`)).rows,
 stock:(await tx.execute(sql`SELECT s.id,s.tenant,s.branch,s.location,s.rate_id,r.currency,r.face::text AS face,r.grade,s.physical::text AS physical,s.reserved::text AS reserved,s.minimum::text AS minimum FROM valora_finance.stock s JOIN valora_finance.rates r ON r.tenant=s.tenant AND r.branch=s.branch AND r.id=s.rate_id`)).rows,
 cash:(await tx.execute(sql`SELECT tenant,branch,location,amount::text AS amount FROM valora_finance.cash`)).rows};return compareBalances93(canonical,typed,m.payload.order)}
 // Read-only combined reconciliation in a single locked transaction. Returns counts only.
 async relationalReconciliation(){return this.locked(tx=>this.verifyRelationalInTransaction(tx))}
 async verifyRelationalInTransaction(tx){const [m]=await tx.select().from(metadata).where(eq(metadata.key,'state'));if(!m)throw Error('State not initialized');const rows=await tx.select().from(records);const s=validateState(decodeState(rows,m.payload));assertCanonicalReadback(encodeState(s),rows,m.payload);const catalogue=await this.verifyCatalogueInTransaction(tx),masters=await this.verifyAdministrativeInTransaction(tx),favorites=await this.verifyFavoritesInTransaction(tx),balances=await this.verifyBalancesInTransaction(tx),projection=await projectionIntegrity(tx,s,sql);const result=reconciliationSummary92(catalogue,masters,favorites,projection);return {...result,exact_collections:{...result.exact_collections,...balances.collections}}}
 async readNative(token,path,q,binding){return nativeRead20(this.pool,token,path,q,binding)}
 async close(){await this.pool.end()}
}
