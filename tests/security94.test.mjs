import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import http from 'node:http';
import {boundedJson,guardQuery,localRequestOrigin} from '../src/request-security.mjs';
const bodyRequest=(body,headers={})=>new Request('http://localhost/api/v1/demo/login',{method:'POST',headers:{'content-type':'application/json',...headers},body});
test('DEV94 rejects malformed encoding, control query, nonfinite nested JSON and inconsistent declared body length',async()=>{
 for(const q of ['?q=%FF','?q=%EF%BF%BD','?%EF%BF%BD=x','?q=%GG','?q=%00','?q=%0a','?=x','?a=x&%61=y'])assert.throws(()=>guardQuery(new URL('http://localhost/api/v1/customers'+q)),e=>e.code==='INVALID_QUERY',q);
 guardQuery(new URL('http://localhost/api/v1/customers?q=Jos%C3%A9+Demo'));
 for(const body of ['{"a":1e999}','{"a":[-1e999]}'])await assert.rejects(boundedJson(bodyRequest(body),1000),e=>e.code==='INVALID_JSON');
 await assert.rejects(boundedJson(bodyRequest('{}',{'content-length':'3'}),1000),e=>e.code==='INVALID_JSON');
 await assert.rejects(boundedJson(bodyRequest('{}',{'content-encoding':'gzip'}),1000),e=>e.code==='UNSUPPORTED_MEDIA_TYPE');
 assert.deepEqual(await boundedJson(bodyRequest('{"rows":[["José",123]]}',{'content-encoding':'identity'}),1000),{rows:[['José',123]]});
});
test('DEV94 API read/write host and origin boundaries, ambiguous paths and public read isolation',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'valora94-'));process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;delete process.env.VALORA_STORAGE;const {dispatch}=await import('../src/api.mjs');
 try{
 const url='http://localhost:3000/api/v1/health';
 for(const host of ['evil.example:3000','localhost:99999','localhost:3001','localhost:3000, evil.example','127.0.0.1.evil.example:3000']){
 for(const method of ['GET','POST'])assert.equal((await dispatch(new Request(url,{method,headers:{host}}))).status,403,host);
 }
 assert.equal((await dispatch(new Request('http://evil.example:3000/api/v1/health'))).status,403);
 for(const headers of [{origin:'http://evil.example'},{'sec-fetch-site':'cross-site'},{'sec-fetch-site':'same-site'}])assert.equal((await dispatch(new Request(url,{headers}))).status,403);
 for(const path of ['/api/v1//health','/api/v1/%68ealth','/api/v1/health%2fother','/outside'])assert.equal((await dispatch(new Request('http://localhost:3000'+path))).status,400,path);
 assert.equal((await dispatch(new Request(url,{headers:{host:'127.0.0.1:3000','sec-fetch-site':'none'}}))).status,200);
 for(const query of ['?q=%FF','?q=%EF%BF%BD']){for(const route of ['health','customers']){const r=await dispatch(new Request('http://localhost:3000/api/v1/'+route+query));assert.equal(r.status,400,route+query);assert.equal((await r.json()).code,'INVALID_QUERY');}}
 assert.equal((await dispatch(new Request('http://localhost:3000/api/v1/customers?q=Demo'))).status,401);
 const badBody=await dispatch(new Request('http://localhost:3000/api/v1/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:'{"username":"demo","extra":1e999}'}));assert.equal(badBody.status,400);assert.equal((await badBody.json()).code,'INVALID_JSON');
 assert.equal(localRequestOrigin(new URL('https://localhost:3000'),'127.0.0.1:3000'),'https://127.0.0.1:3000');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('DEV94 loopback HTTP server denies foreign Host before serving static assets or persona endpoint',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'valora94-server-'));const child=spawn(process.execPath,['scripts/demo-server.mjs'],{env:{...process.env,PORT:'0',VALORA_DATA_DIR:dir,DATABASE_URL:'',VALORA_STORAGE:'json'},stdio:['ignore','pipe','pipe']});
 try{const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('server timeout')),5000);child.stdout.on('data',x=>{const m=String(x).match(/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(timeout);resolve(Number(m[1]))}});child.once('error',reject);child.once('exit',()=>{clearTimeout(timeout);reject(Error('server exited'))})});
 const call=(path,host)=>new Promise((resolve,reject)=>{http.get({hostname:'127.0.0.1',port,path,headers:{host}},r=>{r.resume();r.on('end',()=>resolve(r.statusCode))}).on('error',reject)});
 for(const path of ['/','/valora.js','/api/v1/demo/profiles'])assert.equal(await call(path,'foreign.example:'+port),403);
 assert.equal(await call('/','localhost:'+(port===12345?12346:12345)),403);assert.equal(await call('/','127.0.0.1:'+port),200);assert.equal(await call('/api/v1/demo/profiles','localhost:'+port),200);
 }finally{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}rmSync(dir,{recursive:true,force:true})}
});
