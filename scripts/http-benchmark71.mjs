import {spawn} from 'node:child_process';import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';import os from 'node:os';import {VERSION} from '../src/version.mjs';
const stats=times=>{times.sort((a,b)=>a-b);return {samples:times.length,p50_ms:+times[Math.ceil(times.length*.5)-1].toFixed(2),p95_ms:+times[Math.ceil(times.length*.95)-1].toFixed(2),max_ms:+times.at(-1).toFixed(2)}};
const stable=x=>{const {as_of,...v}=x;return v};
export async function httpBenchmark71({token,cases,expectedStorage}){
 // Only a local child process and isolated synthetic DB/folder selected by the caller.
 if(!['postgresql','json-single-process'].includes(expectedStorage)||!Array.isArray(cases)||!cases.length||!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid isolated QA benchmark configuration.');
 if(expectedStorage==='postgresql'&&process.env.VALORA_QA_PG_SCALE!=='ISOLATED_SCALE_ONLY')throw Error('Isolated scale QA only.');
 if(expectedStorage==='json-single-process'&&process.env.VALORA_QA_HTTP_CONFIRM!=='ISOLATED_SYNTHETIC_JSON_ONLY')throw Error('Isolated JSON QA only.');
 const child=spawn(process.execPath,['scripts/demo-server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe'],windowsHide:true});let timer;
 const exited=new Promise(resolve=>child.once('close',resolve));
 try{const base=await new Promise((resolve,reject)=>{let text='';timer=setTimeout(()=>reject(Error('HTTP benchmark server startup timeout')),15000);child.once('error',reject);child.once('exit',()=>reject(Error('HTTP benchmark server stopped')));child.stdout.on('data',d=>{text+=String(d);const match=text.match(/VALORA sandbox: (http:\/\/127\.0\.0\.1:\d+)/);if(match){clearTimeout(timer);resolve(match[1])}});child.stderr.resume()});
 const req=async(path)=>{const r=await fetch(base+'/api/v1/'+path,{headers:{cookie:'valora_session='+token},signal:AbortSignal.timeout(30000)});assert.equal(r.status,200,'HTTP status '+path);return r.json()};
 const h=await req('health');assert.equal(h.version,VERSION);assert.equal(h.storage,expectedStorage);assert.equal(h.mode,'SIMULATION_ONLY');const out={};for(const {path,expected,label} of cases){assert.deepEqual(stable(await req(path)),stable(expected));const times=[];await Promise.all(Array.from({length:5},async()=>{for(let i=0;i<5;i++){const t=performance.now();const result=await req(path);times.push(performance.now()-t);assert.deepEqual(stable(result),stable(expected))}}));out[label]=stats(times)}return {mode:'HTTP API over loopback, 5 concurrent readers x 5 requests per route; no production SLA',machine:{platform:os.platform(),arch:os.arch(),node:process.version,logical_cpu:os.cpus().length,memory_bytes:os.totalmem()},results:out,scope_equivalence:'PASS'};
 }finally{clearTimeout(timer);child.kill();await exited;}
}
