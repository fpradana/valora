// Closed-beta, single-sandbox HTTPS boundary. Never expose the loopback application itself.
import http from 'node:http';
import https from 'node:https';
import { createHash,timingSafeEqual } from 'node:crypto';
const hash=v=>createHash('sha256').update(v).digest();
export function publicHost(v){if(typeof v!=='string'||v.length>253||!v.includes('.')||!v.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s))||!/[a-z]/.test(v.split('.').at(-1)))throw Error('Gunakan hostname DNS lowercase tanpa skema atau port.');return v;}
export function betaPort(v){if(!/^\d{1,5}$/.test(String(v))||Number(v)<1||Number(v)>65535)throw Error('Port tidak valid.');return Number(v);}
const requestHeaders=['accept','accept-language','content-type','cookie','rsc','next-router-state-tree','next-router-prefetch','next-router-segment-prefetch','next-url','x-valora-session-binding','x-idempotency-key','idempotency-key'];
const responseHeaders=['content-type','content-length','content-disposition','content-encoding','vary','etag','last-modified','allow','retry-after'];
function validPath(p){return p==='/'||p==='/favicon.ico'||/^\/workspace(?:\/[A-Za-z0-9_-]+)*\/?$/.test(p)||/^\/api\/v1\/[A-Za-z0-9_.~-]+(?:\/[A-Za-z0-9_.~-]+)*\/?$/.test(p)&&!p.split('/').some(s=>s==='.'||s==='..')||/^\/_next\/static\/[A-Za-z0-9_./%~()\[\]-]+$/.test(p)&&!p.split('/').some(s=>s==='.'||s==='..'||/%(?:2e|2f|5c|25)/i.test(s))||/^\/templates\/[A-Za-z0-9_.-]+$/.test(p);}
export function gatewayPolicy(req,{host,port,inviteHash,upstreamPort}){
 const authority=host+(port===443?'':':'+port),origin='https://'+authority,local='http://127.0.0.1:'+upstreamPort;
 const h=req.headers;const count=k=>(req.rawHeaders||[]).filter((x,i)=>i%2===0&&x.toLowerCase()===k).length;
 const deny=(status)=>({status});
 if(h.host!==authority||['host','origin','authorization','content-length','transfer-encoding'].some(k=>count(k)>1)||h['transfer-encoding']&&h['content-length'])return deny(403);
 if(!['GET','HEAD','POST','PUT','PATCH'].includes(req.method))return deny(405);
 if(typeof req.url!=='string'||req.url.length>8192||!req.url.startsWith('/')||req.url.startsWith('//')||/[\\\x00-\x20\x7f#]/.test(req.url))return deny(400);
 const rawPath=req.url.split('?')[0];if(!validPath(rawPath))return deny(404);
 const api=rawPath.startsWith('/api/v1/'),write=!['GET','HEAD'].includes(req.method);
 if(write&&!api)return deny(405);
 const site=h['sec-fetch-site'];
 if(h.origin!==undefined&&h.origin!==origin||write&&h.origin!==origin||site&&site!=='same-origin'&&!(site==='none'&&!write)&&!(site==='cross-site'&&!api&&!write&&h['sec-fetch-mode']==='navigate'&&h['sec-fetch-dest']==='document'))return deny(403);
 if(!h.authorization||!/^Basic [A-Za-z0-9+/=]+$/.test(h.authorization)||!timingSafeEqual(hash(h.authorization),Buffer.from(inviteHash,'hex')))return deny(401);
 if(h['content-encoding']&&h['content-encoding']!=='identity')return deny(415);
 if(h['content-length']!==undefined&&(!/^\d+$/.test(h['content-length'])||Number(h['content-length'])>1048576||!write&&Number(h['content-length'])!==0)||!write&&h['transfer-encoding'])return deny(413);
 const headers={host:'127.0.0.1:'+upstreamPort,'accept-encoding':'identity'};
 for(const k of requestHeaders)if(typeof h[k]==='string')headers[k]=h[k];
 if(h.origin!==undefined)headers.origin=local;
 if(site!==undefined)headers['sec-fetch-site']=site==='none'?'none':'same-origin';
 return {status:200,headers,write,local,origin};
}
export function publicResponse(headers,local,origin){const out={'cache-control':'private, no-store','strict-transport-security':'max-age=86400','x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer','permissions-policy':'camera=(), microphone=(), geolocation=()','content-security-policy':"frame-ancestors 'none'; base-uri 'self'; object-src 'none'"};for(const k of responseHeaders)if(headers[k]!==undefined)out[k]=headers[k];if(headers.location){const u=new URL(headers.location,local);if(u.origin!==local||!validPath(u.pathname))throw Error('Unexpected redirect');out.location=origin+u.pathname+u.search;}
 if(headers['set-cookie']){if(!Array.isArray(headers['set-cookie'])||headers['set-cookie'].some(c=>!/^valora_session=[^;]*; Path=\/; HttpOnly; SameSite=Strict; Max-Age=\d+(?:; Secure)?$/.test(c)))throw Error('Unexpected cookie');out['set-cookie']=headers['set-cookie'].map(c=>c.endsWith('; Secure')?c:c+'; Secure');}return out;}
export function createGateway({host,port,inviteHash,upstreamPort,tls}){publicHost(host);betaPort(port);betaPort(upstreamPort);if(port===upstreamPort||!/^[a-f0-9]{64}$/.test(inviteHash))throw Error('Invalid gateway config');let active=0;const server=https.createServer({...tls,minVersion:'TLSv1.2',maxHeaderSize:16384,requestTimeout:30000,headersTimeout:10000},async(req,res)=>{const finish=(status)=>{if(res.headersSent){res.destroy();return;}res.writeHead(status,{'cache-control':'no-store','content-type':'text/plain; charset=utf-8','x-content-type-options':'nosniff',...(status===401?{'www-authenticate':'Basic realm="VALORA Closed Beta", charset="UTF-8"'}:{})});res.end('VALORA Beta — '+status);};let p;try{p=gatewayPolicy(req,{host,port,inviteHash,upstreamPort});}catch{return finish(400)}if(p.status!==200){req.resume();return finish(p.status)}if(active>=32){req.resume();return finish(503)}active++;let upstream;res.once('close',()=>{active--;upstream?.destroy();});try{const chunks=[];let n=0;if(p.write){for await(const c of req){n+=c.length;if(n>1048576){finish(413);return;}chunks.push(c);}p.headers['content-length']=String(n);}upstream=http.request({hostname:'127.0.0.1',port:upstreamPort,path:req.url,method:req.method,headers:p.headers,timeout:60000},r=>{try{res.writeHead(r.statusCode,publicResponse(r.headers,p.local,p.origin));r.on('error',()=>res.destroy());r.pipe(res);}catch{r.destroy();finish(502);}});upstream.on('timeout',()=>upstream.destroy());upstream.on('error',()=>finish(502));upstream.end(p.write?Buffer.concat(chunks):undefined);}catch{finish(400)}});server.maxConnections=64;server.keepAliveTimeout=5000;server.on('upgrade',(_r,s)=>s.destroy());server.on('connect',(_r,s)=>s.destroy());return server;}
export const inviteDigest=password=>hash('Basic '+Buffer.from('tester:'+password).toString('base64')).toString('hex');
