// Explicit disposable-QA write rehearsal. JSONB remains authoritative; never auto-repair drift.
import {localPgUrl} from './storage-config.mjs';
import {jsonEqual} from './state-codec.mjs';
import {productRead} from './product09.mjs';
export function catalogueRehearsalEnabled91(url,options={}){
 if(options.verifyCatalogueWrites===undefined||options.verifyCatalogueWrites===false)return false;
 if(options.verifyCatalogueWrites!==true)throw Error('Invalid catalogue rehearsal option.');
 localPgUrl(url,'qa');return true;
}
export async function catalogueWriteGate91({enabled,initialized,verify,persist}){
 const check=async()=>{if((await verify())?.status!=='PASS')throw Error('Catalogue rehearsal mismatch; transaction must roll back.')};
 if(enabled&&initialized)await check();
 const result=await persist();
 if(enabled)await check();
 return result;
}
const fields=['id','tenant','actor','currency','active','version','at'];
const denied=()=>{throw Error('Currency favorites shadow verification failed; canonical storage unchanged.')};
export function compareFavorites91(canonical,typed,order,accounts,rates){
 if(!Array.isArray(canonical)||!Array.isArray(typed)||!Array.isArray(order)||!Array.isArray(accounts)||!Array.isArray(rates))denied();
 const scope=new Set(accounts.map(a=>JSON.stringify([a.tenant,a.id])));
 const reconstruct=rows=>{const ids=new Map(),unique=new Set();for(const r of rows){if(!r||Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k))||['id','tenant','actor','currency','at'].some(k=>typeof r[k]!=='string'||!r[k])||typeof r.active!=='boolean'||!Number.isSafeInteger(r.version)||r.version<1||!Number.isFinite(Date.parse(r.at))||new Date(r.at).toISOString()!==r.at||!scope.has(JSON.stringify([r.tenant,r.actor])))denied();const key=JSON.stringify([r.tenant,r.actor,r.currency]);if(ids.has(r.id)||unique.has(key))denied();ids.set(r.id,r);unique.add(key)}if(ids.size!==order.length||new Set(order).size!==order.length||order.some(k=>!ids.has(k)))denied();return order.map(k=>ids.get(k))};
 const left=reconstruct(canonical),right=reconstruct(typed);if(!jsonEqual(left,right))denied();
 let views=0;for(const u of [...accounts,{id:'__shadow_missing__',tenant:'__shadow_missing__',role:'Admin'}]){const view=rows=>{try{return {rows:productRead({currency_favorites:rows,rates},u,'rates/favorites')}}catch(e){if(e.code!=='SCOPE_DENIED')throw e;return {denied:true}}};if(!jsonEqual(view(left),view(right)))denied();views++;}
 return {status:'PASS',collection:'currency_favorites',records:left.length,view_checks:views,canonical_unchanged:true};
}
