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
export function loadMigrations(dir=new URL('../migrations/',import.meta.url)){
 const names=readdirSync(dir).filter(n=>n.endsWith('.sql')).sort();
 return validateMigrationPlan(names.map(name=>({name,sql:readFileSync(new URL(name,dir),'utf8')})));
}
