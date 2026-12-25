// Local simulation only. Never log configuration values or export key material.
import {createHash} from 'node:crypto';
import {DomainError} from './domain.mjs';
const unavailable=()=>new DomainError('MFA_KEY_UNAVAILABLE','Konfigurasi kunci MFA tidak tersedia atau tidak valid.',503);
const parse=v=>{if(typeof v!=='string'||!/^[a-fA-F0-9]{64}$/.test(v))throw unavailable();return Buffer.from(v,'hex')};
export const keyId=k=>createHash('sha256').update('valora:mfa:key-id:v1\0').update(k).digest('hex');
export function mfaKeyring(env=process.env){
 const active=parse(env.VALORA_MFA_KEY_HEX);const legacy=env.VALORA_MFA_LEGACY_KEY_HEX?parse(env.VALORA_MFA_LEGACY_KEY_HEX):active;
 let previous=[];if(env.VALORA_MFA_PREVIOUS_KEYS_JSON){try{previous=JSON.parse(env.VALORA_MFA_PREVIOUS_KEYS_JSON)}catch{throw unavailable()}if(!Array.isArray(previous)||previous.length>8)throw unavailable();previous=previous.map(parse)}
 const keys=new Map();for(const k of [active,legacy,...previous])keys.set(keyId(k),k);
 if(new Set(previous.map(keyId)).size!==previous.length||previous.some(k=>keyId(k)===keyId(active)||keyId(k)===keyId(legacy)))throw unavailable();
 return {active,legacy,activeId:keyId(active),legacyId:keyId(legacy),resolve(id){if(id===undefined)return legacy;if(typeof id!=='string'||!keys.has(id))throw unavailable();return keys.get(id)}};
}
