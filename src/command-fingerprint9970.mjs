import {createHash,scryptSync} from 'node:crypto';
import {canonicalJson} from './canonical-json9970.mjs';
// JSON object key order is not business semantics; array order and primitive types are.
// V1 hashes remain byte-for-byte compatible. Never guess or rewrite a legacy hash.
const sensitive=path=>path==='admin/accounts'||/^admin\/accounts\/[^/]+\/reset-password$/.test(path);
const digest=(input,path,key)=>sensitive(path)?scryptSync(input,key,32).toString('hex'):createHash('sha256').update(input).digest('hex');
export function commandFingerprint(method,path,body,key){return 'v2:'+digest(canonicalJson([method,path,body]),path,key)}
export function matchesCommandFingerprint(stored,method,path,body,key){
 if(typeof stored!=='string')return false;
 if(/^v2:[a-f0-9]{64}$/.test(stored))return stored===commandFingerprint(method,path,body,key);
 if(/^[a-f0-9]{64}$/.test(stored))return stored===digest(JSON.stringify([method,path,body]),path,key);
 return false;
}
