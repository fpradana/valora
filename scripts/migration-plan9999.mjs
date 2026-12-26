import {readdirSync,readFileSync} from 'node:fs';
import {arrays,maps} from '../src/state-codec.mjs';
export function validateMigrationPlan(plan,expected=[...arrays,...maps]){
 if(!plan.length)throw Error('Migration plan empty');
 const wanted=[...new Set(expected)].sort().join(',');let checks=0;
 for(const [index,migration] of plan.entries()){
  const m=/^(\d{4})_[a-z0-9_]+\.sql$/.exec(migration.name);
  if(!m||Number(m[1])!==index+1||!migration.sql.trim())throw Error('Migration gap, duplicate or empty file: '+migration.name);
  for(const match of migration.sql.matchAll(/CHECK\s*\(collection IN \(([^)]+)\)\)/gi)){
   checks++;const values=match[1].split(',').map(v=>/^\s*'([a-z_]+)'\s*$/.exec(v)?.[1]);
   if(values.some(v=>!v)||values.length!==new Set(values).size||values.sort().join(',')!==wanted)throw Error('Canonical collection constraint mismatch: '+migration.name);
  }
 }
 if(!checks)throw Error('Missing canonical collection constraint');return plan;
}
// CP91: historical replay constraints must admit persisted cash requests.
// Only the exact CP90 whitelist is eligible; malformed or unknown values fail closed.
const cp90Collections=['transactions','customers','rates','stock','cash','events','reconciliations','commands','accounts','sessions','login_limits','shifts','cash_movements','stock_transfers','ledger_entries','correction_cases','kyc_profiles','kyc_requests','kyc_documents','screening_cases','watchlist_entries','aml_cases','merge_requests','import_batches','import_groups','report_snapshots','org_branches','org_locations','tenant_settings','invoice_templates','document_types','currency_favorites','customer_imports','document_payloads','legal_profiles','bank_references','opening_stock_batches','underlying_documents','lku_drafts','beta_feedback','permission_policies','permission_history'].sort().join(',');
export function upgradeCashRequestReplay(sql){
 return sql.replace(/CHECK\s*\(collection IN \(([^)]+)\)\)/gi,(check,list)=>{
  const values=list.split(',').map(v=>/^\s*'([a-z_]+)'\s*$/.exec(v)?.[1]);
  if(values.some(v=>!v)||values.sort().join(',')!==cp90Collections)return check;
  return check.replace(list,list+",'cash_movement_requests'");
 });
}
export function loadMigrations(dir=new URL('../migrations/',import.meta.url)){
 const names=readdirSync(dir).filter(n=>n.endsWith('.sql')).sort();
 return validateMigrationPlan(names.map(name=>({name,sql:upgradeCashRequestReplay(readFileSync(new URL(name,dir),'utf8'))})));
}
