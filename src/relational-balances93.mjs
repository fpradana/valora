// QA-only exact reconstruction. No typed-primary writes or repair.
import {jsonEqual} from './state-codec.mjs';
const configs={
 rates:{fields:'id tenant branch currency face grade buy sell quote_unit version as_of active',key:r=>r.id,unique:r=>JSON.stringify([r.tenant,r.branch,r.currency,r.face,r.grade])},
 stock:{fields:'id tenant branch location rate_id currency face grade physical reserved minimum',key:r=>r.id,unique:r=>JSON.stringify([r.tenant,r.branch,r.location,r.rate_id])},
 cash:{fields:'tenant branch location amount',key:r=>[r.tenant,r.branch,r.location].join('|'),unique:r=>JSON.stringify([r.tenant,r.branch,r.location])}
};
const fail=()=>{throw Error('Rate, stock or cash shadow verification failed; canonical storage unchanged.')};
const uint=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v)&&v.length<=38;
export const shadowBalances93=Object.freeze(Object.keys(configs));
export function compareBalances93(canonical,typed,order){
 const reconstruct=(collection,rows,keys)=>{const c=configs[collection],fields=c.fields.split(' ');if(!Array.isArray(rows)||!Array.isArray(keys))fail();const map=new Map(),unique=new Set();for(const r of rows){if(!r||Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k))||fields.filter(k=>!['version','active'].includes(k)).some(k=>typeof r[k]!=='string'||!r[k]))fail();
 if(collection==='rates'&&(!['face','buy','sell','quote_unit'].every(k=>uint(r[k])&&BigInt(r[k])>0n)||BigInt(r.sell)<BigInt(r.buy)||!Number.isSafeInteger(r.version)||r.version<1||typeof r.active!=='boolean'||!Number.isFinite(Date.parse(r.as_of))))fail();
 if(collection==='stock'&&(!['face','physical','reserved','minimum'].every(k=>uint(r[k]))||BigInt(r.face)<=0n||BigInt(r.reserved)>BigInt(r.physical)))fail();
 if(collection==='cash'&&(!uint(r.amount)||[r.tenant,r.branch,r.location].some(v=>v.includes('|'))))fail();
 const k=c.key(r),u=c.unique(r);if(map.has(k)||unique.has(u))fail();map.set(k,r);unique.add(u)}if(map.size!==keys.length||new Set(keys).size!==keys.length||keys.some(k=>!map.has(k)))fail();return keys.map(k=>map.get(k))};
 const left={},right={},counts={};for(const c of shadowBalances93){left[c]=reconstruct(c,canonical?.[c],order?.[c]);right[c]=reconstruct(c,typed?.[c],order?.[c]);if(!jsonEqual(left[c],right[c]))fail();counts[c]=left[c].length}
 for(const s of [left,right]){const rates=new Map(s.rates.map(r=>[JSON.stringify([r.tenant,r.branch,r.id]),r]));for(const p of s.stock){const r=rates.get(JSON.stringify([p.tenant,p.branch,p.rate_id]));if(!r||['currency','face','grade'].some(k=>r[k]!==p[k]))fail()}}
 return {status:'PASS',collections:counts,canonical_unchanged:true};
}
