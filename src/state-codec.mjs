import {isDeepStrictEqual} from 'node:util';
import {operationCollections} from './operations.mjs';
import {complianceCollections} from './compliance.mjs';
import {financeCollections} from './finance.mjs';
export const arrays=['transactions','customers','rates','stock','cash','events','reconciliations','permission_history',...financeCollections,...complianceCollections,...operationCollections];
export const maps=['commands','accounts','sessions','login_limits','permission_policies'];
export function encodeState(s){let rows=[];for(const c of arrays)for(const p of s[c]||[])rows.push({collection:c,key:p.id||[p.tenant,p.branch,p.location].join('|'),tenant:p.tenant,payload:p});for(const c of maps)for(const [key,p] of Object.entries(s[c]||{}))rows.push({collection:c,key,tenant:p.tenant||s.accounts?.[p.user_id]?.tenant||s.accounts?.[key.split('|')[0]]?.tenant||'__system__',payload:p});return {rows,meta:{schema:s.schema,counter:s.counter,order:Object.fromEntries(arrays.map(c=>[c,rows.filter(r=>r.collection===c).map(r=>r.key)]))}}}
export function decodeState(rows,meta){let s={schema:meta.schema,counter:structuredClone(meta.counter)};for(const c of arrays)s[c]=[];for(const c of maps)s[c]={};const rank=new Map(Object.entries(meta.order||{}).flatMap(([c,keys])=>keys.map((k,i)=>[c+'\0'+k,i])));const ordered=[...rows].sort((a,b)=>a.collection.localeCompare(b.collection)||((rank.get(a.collection+'\0'+a.key)??0)-(rank.get(b.collection+'\0'+b.key)??0)));for(const r of ordered){if(arrays.includes(r.collection))s[r.collection].push(structuredClone(r.payload));else if(maps.includes(r.collection)){if(['__proto__','constructor','prototype'].includes(r.key))throw Error('Unsafe map key');s[r.collection][r.key]=structuredClone(r.payload)}}return s}
// Order is important for legacy transaction journal (reverse insertion order).
export function diffRows(before,after){const key=r=>r.collection+'\0'+r.key;let a=new Map(before.map(r=>[key(r),r])),b=new Map(after.map(r=>[key(r),r]));return {upsert:after.filter(r=>!a.has(key(r))||!jsonEqual(a.get(key(r)).payload,r.payload)||a.get(key(r)).tenant!==r.tenant),remove:before.filter(r=>!b.has(key(r)))}}

// JSONB may reorder keys and omit undefined object fields. Compare JSON semantics, not insertion order.
export function jsonEqual(a,b){return isDeepStrictEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))}
export function assertCanonicalReadback(expected,actualRows,actualMeta){const d=diffRows(actualRows,expected.rows);if(expected.rows.length!==actualRows.length||d.upsert.length||d.remove.length||!actualMeta||!jsonEqual(expected.meta,actualMeta))throw Error(`Canonical persistence verification failed: ${d.upsert.length} missing/changed, ${d.remove.length} unexpected records; transaction rolled back.`)}
