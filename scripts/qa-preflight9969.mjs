// Dependency-free synthetic checks. Does not claim full-stack or formal release acceptance.
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,renameSync,readdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
import {VERSION} from '../src/version.mjs';import {TARGET,testLogCount,assertBuildIdentity} from './release-gate99.mjs';import {createPreflightSummary,finalizePreflight} from './preflight-evidence.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=resolve(process.argv[2]||join(root,'QA_PREFLIGHT',new Date().toISOString().replace(/[:.]/g,'-')));
// Every run owns a fresh output directory; never blend evidence from separate runs.
assertBuildIdentity();mkdirSync(dirname(out),{recursive:true});mkdirSync(out);const summary=createPreflightSummary(VERSION);const results=summary.results;
const checkpoint=()=>{const file=join(out,'SUMMARY.json');writeFileSync(file+'.tmp',JSON.stringify(summary,null,2));renameSync(file+'.tmp',file)};
const update=(name,fields)=>Object.assign(results.find(r=>r.name===name),fields);
checkpoint();let temp;
// Allowlist environment rather than inheriting any database/session configuration or NODE_OPTIONS.
const env={};for(const key of ['PATH','Path','SystemRoot','SYSTEMROOT','WINDIR','TEMP','TMP','TMPDIR','HOME','USERPROFILE','LANG','LC_ALL'])if(process.env[key])env[key]=process.env[key];Object.assign(env,{VALORA_STORAGE:'json',VALORA_MODE:'simulation',VALORA_SESSION_TTL_SECONDS:'28800',VALORA_IDLE_SESSION_SECONDS:'0',VALORA_SESSION_BINDING_MODE:'compatibility',VALORA_DEMO_PASSWORD:'ValoraDemo!2026',NEXT_TELEMETRY_DISABLED:'1',FORCE_COLOR:'0'});
function run(name,args,verify){update(name,{status:'RUNNING',started_at:new Date().toISOString()});checkpoint();console.log('RUNNING',name);const started=Date.now();let status='FAIL',detail='',data='';try{const r=spawnSync(process.execPath,args,{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:32*1024*1024,windowsHide:true});data=(r.stdout||'')+(r.stderr||'');detail=r.error?.message||(r.signal?'Signal: '+r.signal:r.status!==0?'Exit: '+r.status:'');data+='\nExit: '+r.status+(detail?' '+detail:'')+'\n';writeFileSync(join(out,name+'.log'),data);if(r.status===0&&!r.error&&!r.signal){verify?.(data);status='PASS'}}catch(e){detail=e.message;}update(name,{status,detail,elapsed_ms:Date.now()-started});checkpoint();console.log(status,name,detail);return status==='PASS'}
try{
 temp=mkdtempSync(join(tmpdir(),'valora-preflight-'));env.VALORA_DATA_DIR=join(temp,'standard');
 run('unit',['--test',...readdirSync(join(root,'tests')).filter(n=>n.endsWith('.test.mjs')).sort().map(n=>'tests/'+n)],s=>testLogCount(s,TARGET.unit));
 run('performance',['scripts/benchmark.mjs']);
 if(run('seed-standard',['scripts/seed-demo.mjs']))run('standard-integrity',['scripts/validate-standard-seed.mjs']);else update('standard-integrity',{detail:'Seed failed'});
 env.VALORA_DATA_DIR=join(temp,'rich');if(run('seed-rich',['scripts/seed-demo.mjs','--rich']))run('rich-integrity',['scripts/validate-rich-seed.mjs']);else update('rich-integrity',{detail:'Seed failed'});
 for(const [name,path] of [['next','node_modules/next/dist/bin/next'],['typescript','node_modules/typescript/bin/tsc'],['playwright','node_modules/@playwright/test/package.json']])results.push({name:'dependency-'+name,status:existsSync(join(root,path))?'PRESENT':'MISSING',detail:'Presence only; not runtime verification'});
}catch(e){summary.error=e.message;}finally{try{if(temp)rmSync(temp,{recursive:true,force:true,maxRetries:3,retryDelay:200});update('cleanup',{status:temp&&!existsSync(temp)?'PASS':'FAIL',detail:temp?'':'Temporary directory was not created'})}catch(e){update('cleanup',{status:'FAIL',detail:e.message})}
 const passed=finalizePreflight(summary)&&!summary.error;if(!passed)summary.status='PREFLIGHT_FAIL';checkpoint();console.log('Evidence:',out);process.exitCode=passed?0:1;}
