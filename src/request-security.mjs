import {DomainError} from './domain.mjs';
export async function boundedJson(req,max){const len=req.headers.get('content-length');if(len!==null&&(!/^\d+$/.test(len)||Number(len)>max))throw new DomainError('BODY_TOO_LARGE','Request terlalu besar.',413);const encoding=req.headers.get('content-encoding');if(encoding&&encoding.toLowerCase()!=='identity')throw new DomainError('UNSUPPORTED_MEDIA_TYPE','Content encoding tidak didukung.',415);if(!req.body){if(len!==null&&Number(len)!==0)throw new DomainError('INVALID_JSON','Panjang body tidak sesuai.',400);return {};}const type=req.headers.get('content-type')||'';if(!/^application\/json(?:\s*;|$)/i.test(type))throw new DomainError('UNSUPPORTED_MEDIA_TYPE','Gunakan application/json.',415);const reader=req.body.getReader();let parts=[],size=0;try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel().catch(()=>{});throw new DomainError('BODY_TOO_LARGE','Request terlalu besar.',413)}parts.push(value)}}finally{reader.releaseLock()}if(len!==null&&Number(len)!==size)throw new DomainError('INVALID_JSON','Panjang body tidak sesuai.',400);let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts)))}catch{throw new DomainError('INVALID_JSON','JSON tidak valid.',400)}if(!value||Array.isArray(value)||typeof value!=='object')throw new DomainError('INVALID_JSON','Object JSON diperlukan.',400);guardJsonShape(value);return value}
// Iterative traversal: reject prototype-sensitive keys and excessively nested payloads before domain dispatch.
export function guardJsonShape(value){const stack=[[value,0]];while(stack.length){const [x,depth]=stack.pop();if(typeof x==='number'&&!Number.isFinite(x))throw new DomainError('INVALID_JSON','Angka JSON tidak valid.',400);if(x===null||typeof x!=='object')continue;if(depth>32)throw new DomainError('INVALID_JSON','Struktur JSON terlalu dalam.',400);for(const [k,v] of Object.entries(x)){if(['__proto__','constructor','prototype'].includes(k))throw new DomainError('INVALID_JSON','Nama field JSON tidak diizinkan.',400);if(v!==null&&(typeof v==='object'||typeof v==='number'))stack.push([v,depth+1]);}}}
export function guardQuery(url){if(url.search.length>4096||url.pathname.length>512)throw new DomainError('REQUEST_TOO_LONG','URL terlalu panjang.',414);// Reject malformed UTF-8, including replacement characters introduced by upstream URL normalization.
try{decodeURIComponent(url.search.replace(/\+/g,' '));decodeURIComponent(url.pathname)}catch{throw new DomainError('INVALID_QUERY','Encoding URL tidak valid.',400)}const seen=new Set();for(const [k,v] of url.searchParams){if(seen.has(k)||['__proto__','constructor','prototype'].includes(k)||!k||/[\x00-\x1f\x7f\uFFFD]/.test(k+v)||k.length>80||v.length>512)throw new DomainError('INVALID_QUERY','Parameter tidak valid atau duplikat.',400);seen.add(k)}}

// Local simulation only. A browser can send a foreign Host to a loopback server
// via DNS rebinding; origin checking on mutations alone does not cover reads.
const local=/^(?:127\.0\.0\.1|localhost)(?::[0-9]{1,5})?$/i;
export function localRequestOrigin(url,host){
 const deny=()=>{throw new DomainError('ORIGIN_DENIED','Host tidak valid untuk simulasi lokal.',403)};
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!local.test(url.host))deny();
 if(host===null||host===undefined)return url.origin;
 if(!local.test(host))deny();
 let actual;try{actual=new URL(url.protocol+'//'+host)}catch{deny()}
 if(actual.port!==url.port)deny();
 return actual.origin;
}
function validPreviewOrigin(value){
 try{
  const u=new URL(value),labels=u.hostname.split('.');
  return u.protocol==='https:'&&u.origin===value&&u.hostname.length<=253&&labels.length>1&&/[a-z]/.test(labels.at(-1))&&labels.every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
 }catch{return false;}
}
function previewRequestOrigin(url,headers){
 const deny=()=>{throw new DomainError('ORIGIN_DENIED','Origin tidak sesuai.',403)};
 const allowed=(process.env.VALORA_PREVIEW_ORIGINS||'').split(',').map(value=>value.trim());
 if(process.env.VERCEL_ENV!=='preview'||!allowed.every(validPreviewOrigin)||!allowed.includes(url.origin)||url.protocol!=='https:'||url.username||url.password||headers.get('host')!==url.host)deny();
 // Forwarded headers cannot select the origin: they may only corroborate the URL and Host.
 const forwardedHost=headers.get('x-forwarded-host'),forwardedProto=headers.get('x-forwarded-proto');
 if((forwardedHost!==null&&forwardedHost!==url.host)||(forwardedProto!==null&&forwardedProto!=='https'))deny();
 return url.origin;
}
export function guardLocalRequest(req,url){
 const preview=process.env.VERCEL_ENV==='preview'&&!local.test(url.host);
 const expected=preview?previewRequestOrigin(url,req.headers):localRequestOrigin(url,req.headers.get('host'));
 const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
 if((origin!==null&&origin!==expected)||(site!==null&&site!=='same-origin'&&!(req.method==='GET'&&site==='none'))||(preview&&req.method!=='GET'&&(origin!==expected||site!=='same-origin')))throw new DomainError('ORIGIN_DENIED','Origin tidak sesuai.',403);
}
export function guardApiPath(url){
 const p=url.pathname;
 // Avoid ambiguous route aliases; all generated resource identifiers use ASCII URL-safe characters.
 if(!/^\/api\/v1\/[A-Za-z0-9_.~-]+(?:\/[A-Za-z0-9_.~-]+)*\/?$/.test(p))throw new DomainError('INVALID_PATH','Path API tidak valid.',400);
}
