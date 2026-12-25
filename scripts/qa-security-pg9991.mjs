import {securityRunId} from './security-run-id58.mjs';
import {copyQaCandidate,candidateFingerprint,assertCandidate} from './candidate-source-v20.mjs';
// Independent full-stack security suite. Never use existing application database or .env.local.
import {spawn} from 'node:child_process';import {randomBytes} from 'node:crypto';import {mkdirSync,mkdtempSync,cpSync,existsSync,rmSync,writeFileSync,realpathSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import net from 'node:net';import {setTimeout as sleep} from 'node:timers/promises';import {VERSION} from '../src/version.mjs';import {localPgUrl} from '../src/storage-config.mjs';import {HTTP_CASES,BROWSER_CASES,httpClient,runHttpCases,PASSWORD,SecurityAssertion} from './security-cases9991.mjs';import {runBrowserCases} from './security-browser9991.mjs';import {launchSecurityBrowser,BROWSER_ENV_KEYS} from './security-browser-launch9992.mjs';import {SECURITY_STAGES,verifySecurityEvidence} from './security-gate9991.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),runId=securityRunId(),out=join(root,'QA_SECURITY_RESULTS',new Date().toISOString().replace(/[:.]/g,'-')+'-'+runId.slice(0,8));mkdirSync(out,{recursive:true});
const report={version:VERSION,source_fingerprint:candidateFingerprint(root),run_id:runId,mode:'DISPOSABLE_PG_SECURITY_ONLY',storage:'postgresql',binding:'required',idle_seconds:60,ttl_seconds:900,formal_uat:'NOT_RUN',production_accepted:false,database:null,browser_launch:[],browser_phase:'NOT_STARTED',browser_steps:[],stages:SECURITY_STAGES.map(name=>({name,status:'NOT_RUN'})),cases:[...HTTP_CASES,...BROWSER_CASES].map(name=>({name,status:'NOT_RUN'}))};
const persist=()=>writeFileSync(join(out,'SUMMARY.json'),JSON.stringify(report,null,2));persist();
const env={};for(const k of BROWSER_ENV_KEYS)if(process.env[k])env[k]=process.env[k];Object.assign(env,{VALORA_STORAGE:'postgresql',VALORA_MODE:'simulation',VALORA_SESSION_TTL_SECONDS:'900',VALORA_IDLE_SESSION_SECONDS:'60',VALORA_SESSION_BINDING_MODE:'required',VALORA_MFA_KEY_HEX:randomBytes(32).toString('hex'),VALORA_DEMO_PASSWORD:PASSWORD,NEXT_TELEMETRY_DISABLED:'1',FORCE_COLOR:'0'});
let temp,app,pool,server,browser,created=false;const record=(rows,name,status,detail)=>{const r=rows.find(x=>x.name===name);r.status=status;if(detail)r.detail=detail;console.log(status,name,detail||'');persist();};
// Raw stdout/stderr, browser traces and payloads are intentionally not retained. Only fixed
// scenario diagnostics (or error class) are emitted; secrets never appear in CLI arguments.
const safe=e=>e instanceof SecurityAssertion?e.message:(e?.name==='TimeoutError'?'TimeoutError':'Operation failed; inspect named stage locally');
async function stage(name,fn){try{const result=await fn();record(report.stages,name,'PASS');return result}catch(e){record(report.stages,name,'FAIL',safe(e));throw e;}}
async function check(name,fn){try{await fn();record(report.cases,name,'PASS')}catch(e){record(report.cases,name,'FAIL',safe(e));throw e;}}
function killTree(p){if(!p||p.exitCode!==null||p.signalCode!==null)return Promise.resolve();return new Promise(resolve=>{if(process.platform==='win32'){const k=spawn('taskkill.exe',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});k.once('error',()=>{p.kill();resolve()});k.once('close',resolve)}else{p.kill();resolve()}})}
async function stop(p){if(!p||p.exitCode!==null||p.signalCode!==null)return;const closed=new Promise(resolve=>p.once('close',resolve));await killTree(p);await Promise.race([closed,sleep(10000)]);if(p.exitCode===null&&p.signalCode===null)throw Error('Child did not stop');}
async function execute(args,timeout){const p=spawn(process.execPath,args,{cwd:app,env,stdio:'ignore',windowsHide:true});let timedOut=false;const timer=setTimeout(()=>{timedOut=true;void killTree(p)},timeout);try{const code=await new Promise((resolve,reject)=>{p.once('error',reject);p.once('close',resolve)});if(timedOut||code!==0)throw new SecurityAssertion(timedOut?'Child timeout':`Child exit ${code??'signal'}`);}finally{clearTimeout(timer)}}
const freePort=()=>new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port))})});
try{
 await stage(SECURITY_STAGES[0],async()=>{if(process.env.VALORA_PG_QA_CONFIRM!=='CREATE_DISPOSABLE_LOCAL_DATABASE')throw new SecurityAssertion('Explicit disposable QA confirmation required');localPgUrl(process.env.VALORA_PG_QA_ADMIN_URL,'admin');for(const name of ['next/dist/bin/next','typescript/bin/tsc','@playwright/test/package.json','pg/package.json'])if(!existsSync(join(root,'node_modules',name)))throw new SecurityAssertion('Install dependencies first');temp=mkdtempSync(join(dirname(root),'.valora-qa-security-'));app=join(temp,'project');mkdirSync(app);assertCandidate(copyQaCandidate(root,app),report.source_fingerprint);cpSync(join(root,'node_modules'),join(app,'node_modules'),{recursive:true,dereference:true});env.VALORA_DATA_DIR=join(temp,'data');});
 await stage(SECURITY_STAGES[1],async()=>{const admin=localPgUrl(process.env.VALORA_PG_QA_ADMIN_URL,'admin');const {default:pg}=await import('pg');pool=new pg.Pool({connectionString:admin.href,connectionTimeoutMillis:5000,max:1});const db='valora_qa99_'+randomBytes(8).toString('hex');await pool.query('CREATE DATABASE '+db);created=true;report.database=db;admin.pathname='/'+db;env.DATABASE_URL=localPgUrl(admin.href,'qa').href;});
 await stage(SECURITY_STAGES[2],()=>execute(['scripts/migrate.mjs'],180000));await stage(SECURITY_STAGES[3],()=>execute(['scripts/seed-demo.mjs'],180000));await stage(SECURITY_STAGES[4],()=>execute(['node_modules/next/dist/bin/next','build'],300000));await stage(SECURITY_STAGES[5],()=>execute(['node_modules/typescript/bin/tsc','--noEmit'],120000));
 const port=await freePort(),url='http://127.0.0.1:'+port;
 await stage(SECURITY_STAGES[6],async()=>{server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{cwd:app,env,stdio:'ignore',windowsHide:true});let spawnFailed=false;server.once('error',()=>{spawnFailed=true});for(let i=0;i<120;i++){if(spawnFailed||server.exitCode!==null||server.signalCode!==null)throw new SecurityAssertion('Next server exited');let r;try{r=await fetch(url+'/api/v1/health',{signal:AbortSignal.timeout(1500)})}catch{}if(r?.ok){const h=await r.json();if(h.version!==VERSION||h.storage!=='postgresql'||h.mode!=='SIMULATION_ONLY'||h.session_binding_mode!=='required'||h.session_ttl_seconds!==900||h.idle_session_seconds!==60)throw new SecurityAssertion('Unexpected security server configuration');return}await sleep(500)}throw new SecurityAssertion('Security health timeout');});
 const actors=await stage(SECURITY_STAGES[7],()=>runHttpCases(httpClient(url),check));
 await stage(SECURITY_STAGES[8],async()=>{
  delete process.env.DEBUG;delete process.env.PWDEBUG;
  const phase=value=>{report.browser_phase=value;persist();};
  phase('IMPORT_PLAYWRIGHT');let chromium;
  try{({chromium}=await import('@playwright/test'));}catch{throw new SecurityAssertion('PLAYWRIGHT_IMPORT_FAILED');}
  phase('LAUNCH_BROWSER');browser=await launchSecurityBrowser(chromium,env,attempt=>{report.browser_launch.push(attempt);console.log('Browser launch',attempt.engine,attempt.status,attempt.code);persist();});
  phase('RUN_SCENARIOS');
  try{await runBrowserCases(browser,url,actors,check,entry=>{report.browser_steps.push(entry);console.log('Browser checkpoint',entry.id,entry.status,entry.code||'');persist();})}catch(error){phase('SCENARIO_FAILED');throw error;}finally{if(report.browser_phase!=='SCENARIO_FAILED')phase('CLOSE_BROWSER');await browser.close();browser=null;}
  phase('COMPLETE');
 });
 await stage(SECURITY_STAGES[9],()=>execute(['scripts/check-pg-integrity.mjs','--qa'],180000));
}catch{process.exitCode=1}finally{
 if(browser)try{await browser.close()}catch{process.exitCode=1}
 if(server)try{await stage('Stop server',()=>stop(server))}catch{process.exitCode=1}
 if(created)try{await stage('Drop disposable database',()=>pool.query('DROP DATABASE '+report.database))}catch{process.exitCode=1;console.log('Disposable DB remains:',report.database)}
 if(pool)try{await pool.end()}catch{process.exitCode=1}
 if(app)try{assertCandidate(candidateFingerprint(app),report.source_fingerprint);}catch{process.exitCode=1;report.source_fingerprint=null;}
 if(temp)try{await stage('Remove isolated source',async()=>rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:300}))}catch{process.exitCode=1}
 try{verifySecurityEvidence(report,runId);if(process.exitCode!==1)report.status='SECURITY_QA_PASS'}catch{process.exitCode=1}
 if(report.status!=='SECURITY_QA_PASS')report.status='SECURITY_QA_FAIL_OR_BLOCKED';persist();console.log('Security report:',out);}
