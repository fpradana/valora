import {createHash} from 'node:crypto';import {validateState,createBackup,verifyBackup} from './backup.mjs';import {encodeState,decodeState,arrays,maps} from './state-codec.mjs';import {seed} from './domain.mjs';
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
export const digest=v=>createHash('sha256').update(JSON.stringify(stable(v))).digest('hex');
export function normalizedTransfer(input){
 const s=structuredClone(validateState(input));
 for(const k of Object.keys(s))if(!['schema','counter',...arrays,...maps].includes(k))throw Error('Unknown state field: '+k);
 s.sessions={};s.login_limits={};for(const m of maps)for(const k of Object.keys(s[m]||{}))if(["__proto__","prototype","constructor"].includes(k))throw Error("Unsafe map key");
 const {rows,meta}=encodeState(s);const keys=new Set();
 for(const r of rows){const key=r.collection+'\0'+r.key;if(keys.has(key))throw Error('Duplicate record key: '+r.collection);keys.add(key);if(!r.key||!r.tenant)throw Error('Missing record key or tenant: '+r.collection)}
 const result=decodeState(rows,meta);validateState(result);return result;
}
export function transferEvidence(input){const s=normalizedTransfer(input);return {sha256:digest(s),collections:Object.fromEntries(arrays.map(k=>[k,s[k].length])),accounts:Object.keys(s.accounts).length,commands:Object.keys(s.commands).length,transactions:s.transactions.length,events:s.events.length,ledger_entries:s.ledger_entries.length}}
export function assertPristine(s){if(digest(normalizedTransfer(s))!==digest(normalizedTransfer(seed()))||Object.keys(s.sessions||{}).length||Object.keys(s.login_limits||{}).length)throw Error('Database target is not pristine; import/restore refused. No overwrite.');}
export async function transferToStore(store,input){const source=normalizedTransfer(input),expected=transferEvidence(source);await store.execute(s=>{assertPristine(s);Object.assign(s,structuredClone(source));if(transferEvidence(s).sha256!==expected.sha256)throw Error('Transfer validation failed inside transaction');},true);const actual=await store.execute(transferEvidence);if(actual.sha256!==expected.sha256)throw Error('Post-commit readback mismatch; stop and investigate; do not retry blindly.');return actual;}
export function logicalBackup(input){return createBackup(normalizedTransfer(input))}
export function logicalRestore(backup){return normalizedTransfer(verifyBackup(backup))}
