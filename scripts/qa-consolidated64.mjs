// Local synthetic QA only. Credentials passed via environment, never arguments or evidence.
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync,lstatSync,readdirSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {VERSION} from '../src/version.mjs';
import {localPgUrl} from '../src/storage-config.mjs';
import {candidateFingerprint,assertCandidate} from './candidate-source-v20.mjs';
import {verifyFolders} from './release-gate99.mjs';
import {findRunReport,validateRunId,verifyJson,verifyPgRbac,verifySecurity} from './qa-consolidated-evidence64.mjs';
import {securityBrowserEnv} from './security-browser-launch9992.mjs';
const mode=process.argv[2]||'full';if(!['full','json','postgresql','rbac-security'].includes(mode))throw Error('Unknown QA mode');
const id=validateRunId(process.env.VALORA_QA_RUN_ID??randomBytes(16).toString('hex')),out=join('QA_CP64_RESULTS',id);mkdirSync('QA_CP64_RESULTS',{recursive:true});mkdirSync(out);const fingerprint=candidateFingerprint();
const requested={json:['json'],postgresql:['pg-integration','pg-app','pg-gate'], 'rbac-security':['pg-rbac','security'],full:['json','pg-integration','pg-app','pg-gate','pg-rbac','security']}[mode];
const summary={checkpoint:64,version:VERSION,run_id:id,source_fingerprint:fingerprint,mode,stages:requested.map(name=>({name,status:'NOT_RUN'})),exit_code:1,formal_uat:'NOT_RUN',release_accepted:false};
const persist=()=>writeFileSync(join(out,'CP64_SUMMARY.json'),JSON.stringify(summary,null,2));persist();
const env={...securityBrowserEnv(process.env),VALORA_QA_RUN_ID:id,VALORA_SECURITY_RUN_ID:id,NEXT_TELEMETRY_DISABLED:'1',FORCE_COLOR:'0'};
const read=(r,n)=>readFileSync(join(r.dir,n),'utf8'),json=(r,n)=>JSON.parse(read(r,n));
const redact=s=>s.replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi,'[REDACTED_DATABASE_URL]');
function collect(label,base,storage){const r=findRunReport(base,id,storage);const dest=join(out,label);mkdirSync(dest,{recursive:true});for(const n of ['SUMMARY.json','browser-results.json','rich-browser-results.json','rbac-browser-results.json','permission-before-replay.json','permission-after-replay.json','unit-tests.log','postgres.log','build.log','typescript.log','runner-error.log','pg-scale.log','rbac-browser.log','browser.log','rich-browser.log']){if(existsSync(join(r.dir,n))&&lstatSync(join(r.dir,n)).isFile())writeFileSync(join(dest,n),redact(read(r,n)));}for(const n of ['screenshots','rich-screenshots','rbac-screenshots']){const src=join(r.dir,n);if(!existsSync(src)||!lstatSync(src).isDirectory())continue;const dst=join(dest,n);mkdirSync(dst,{recursive:true});for(const e of readdirSync(src,{withFileTypes:true}))if(e.isFile()&&/\.png$/i.test(e.name))copyFileSync(join(src,e.name),join(dst,e.name));}return r;}
async function execute(script){const childEnv={...env};if(script==='scripts/run-qa.mjs'){delete childEnv.VALORA_PG_QA_ADMIN_URL;delete childEnv.VALORA_PG_QA_CONFIRM;}return new Promise(resolve=>{const p=spawn(process.execPath,[script],{env:childEnv,stdio:'inherit',windowsHide:true});p.once('error',()=>resolve(1));p.once('close',c=>resolve(c??1));});}
async function stage(name,fn){const row=summary.stages.find(x=>x.name===name);if(!row)return;row.status='RUNNING';persist();console.log('=== '+name+' ===');try{await fn();row.status='PASS'}catch(e){row.status='FAIL';row.error_type=e.name;console.log('Stage failed: '+name)}persist();}
async function child(script,label,base,storage,verify){const code=await execute(script);const r=collect(label,base,storage);if(code!==0)throw Error('Child failed');verify?.(r);return r;}
try{
 if(mode!=='json'){if(process.env.VALORA_PG_QA_CONFIRM!=='CREATE_DISPOSABLE_LOCAL_DATABASE')throw Error('Disposable confirmation required');env.VALORA_PG_QA_ADMIN_URL=localPgUrl(process.env.VALORA_PG_QA_ADMIN_URL,'admin').href;env.VALORA_PG_QA_CONFIRM='CREATE_DISPOSABLE_LOCAL_DATABASE';}
 for(const n of ['next/dist/bin/next','pg/package.json','typescript/bin/tsc','@playwright/test/package.json'])if(!existsSync(join('node_modules',n)))throw Error('Dependencies missing');
 await stage('json',()=>child('scripts/run-qa.mjs','json','QA_RESULTS','json',r=>verifyJson({app:r.report,unitLog:read(r,'unit-tests.log'),browser:json(r,'browser-results.json'),rich:json(r,'rich-browser-results.json'),rbac:json(r,'rbac-browser-results.json')},id,fingerprint)));
 await stage('pg-integration',()=>child('scripts/qa-pg-windows.mjs','pg-integration','QA_PG_RESULTS'));
 await stage('pg-app',async()=>{const code=await execute('scripts/qa-pg-app.mjs');collect('pg-app','QA_PG_APP_RESULTS');collect('pg-browser','QA_RESULTS','postgresql');if(code!==0)throw Error('PG app failed')});
 await stage('pg-gate',()=>{const app=findRunReport('QA_RESULTS',id,'postgresql'),pg=findRunReport('QA_PG_RESULTS',id),scale=findRunReport('QA_PG_APP_RESULTS',id);const report=verifyFolders(app.dir,pg.dir,scale.dir);writeFileSync(join(out,'PG_GATE.json'),JSON.stringify(report,null,2));});
 await stage('pg-rbac',()=>child('scripts/qa-pg-rbac64.mjs','pg-rbac','QA_CP64_PG_RBAC_RESULTS',undefined,r=>verifyPgRbac(r.report,id,fingerprint)));
 await stage('security',()=>child('scripts/qa-security-pg9991.mjs','security','QA_SECURITY_RESULTS',undefined,r=>verifySecurity(r.report,id,fingerprint)));
 assertCandidate(fingerprint);summary.source_integrity='PASS';summary.exit_code=summary.stages.every(s=>s.status==='PASS')?0:1;
}catch(e){summary.error_type=e.name;summary.exit_code=1;}finally{for(const s of summary.stages)if(s.status==='RUNNING')s.status='BLOCKED';delete env.VALORA_PG_QA_ADMIN_URL;persist();console.log('CP64 evidence: '+out);process.exitCode=summary.exit_code;}
