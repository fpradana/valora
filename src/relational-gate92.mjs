// Explicit local disposable QA only. No cutover or automatic repair.
import {localPgUrl} from './storage-config.mjs';
import {projectionFieldMap} from './relational-projection.mjs';
const expectedTables=Object.keys(projectionFieldMap());
export function relationalRehearsalEnabled92(url,options={}){
 const enabled=options.verifyRelationalWrites;
 if(enabled===undefined||enabled===false)return false;
 if(enabled!==true)throw Error('Invalid relational rehearsal option.');
 localPgUrl(url,'qa');return true;
}
export function reconciliationSummary92(catalogue,masters,favorites,projection){
 const exact={document_types:catalogue?.records,bank_references:masters?.collections?.bank_references,legal_profiles:masters?.collections?.legal_profiles,invoice_templates:masters?.collections?.invoice_templates,currency_favorites:favorites?.records};
 if([catalogue,masters,favorites].some(r=>r?.status!=='PASS')||Object.values(exact).some(n=>!Number.isSafeInteger(n)||n<0)||!Array.isArray(projection?.tables)||projection.tables.length!==expectedTables.length||new Set(projection.tables.map(r=>r?.table)).size!==expectedTables.length||projection.tables.some(r=>!expectedTables.includes(r?.table)))throw Error('Relational reconciliation verification failed.');
 const tables=projection.tables.map(({table,expected,missing,extra})=>{if(typeof table!=='string'||![expected,missing,extra].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Relational reconciliation verification failed.');return {table,expected,missing,extra}});
 const status=projection.status==='PASS'&&tables.every(r=>r.missing===0&&r.extra===0)?'PASS':'FAIL';
 return {status,exact_collections:exact,projection_tables:tables,canonical_unchanged:true};
}
export async function relationalWriteGate92({enabled,initialized,verify,persist}){
 const check=async()=>{if((await verify())?.status!=='PASS')throw Error('Relational rehearsal mismatch; transaction must roll back.')};
 if(enabled&&initialized)await check();const result=await persist();if(enabled)await check();return result;
}
