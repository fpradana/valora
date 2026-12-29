// Release evidence checks, not an independent attestation or formal UAT.
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {samePermissionSnapshot} from './qa-rbac-evidence50.mjs';
import {VERSION} from '../src/version.mjs';
import {candidateFingerprint,assertCandidate} from './candidate-source-v20.mjs';
export const TARGET=Object.freeze({unit:1668,browser:261,rich:7,pg:52});
// A package/runtime mismatch would invalidate the version attached to every QA report.
export function assertBuildIdentity(packageVersion=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version){
 if(packageVersion!==VERSION)throw Error('Package/runtime version mismatch: '+packageVersion+' vs '+VERSION);
 return VERSION;
}
export function testLogCount(log,expected){
 const fields=['tests','pass','fail','cancelled','skipped','todo'];const found={};
 for(const field of fields){const matches=[...String(log).matchAll(new RegExp('^(?:#|ℹ) '+field+' (\\d+)\\r?$','gm'))];if(matches.length!==1)throw Error('Missing/ambiguous test counter: '+field);found[field]=Number(matches[0][1]);}
 if(found.tests!==expected||found.pass!==expected||fields.slice(2).some(k=>found[k]!==0))throw Error('Unexpected test totals: '+JSON.stringify(found)+'; expected '+expected);
 return found;
}
export const REQUIRED_UI_CASES=Object.freeze([
 'BETARC123 Admin custom calendar filters and growth are read only',
 'BETARC122 Admin calendar trend includes zero days and switches metric read only',
 'BETARC121 journal compliance filters are scoped and reset without writes',
 'DEV9981 keyboard login validation associates all errors without POST',
 'DEV9981 keyboard skip navigation retains URL and history',
 'DEV9981 React administration dialog keyboard focus and clean cancellation',
 'DEV11 KPI compact band label/value visibility',
 'DEV18 scoped branch monitoring UI',
 'DEV9916 review detail and invoice deep links restore filters without URL search disclosure',
 'DEV9937 journal detail and invoice restore structured context and archive return is read only',
 'DEV9996 account contact inline validation and persisted profile edit',
 'DEV9996 underlying filtered metadata XLSX and PDF download',
 'DEV9997 invoice series and monotonic counter persist after refresh',
 'DEV9998 LKU per-currency draft validation and persisted monthly scope',
 'DEV9998 compliance snapshot XLSX PDF practice download preserves official lock',
 'BETA1 feedback validation and tenant review from workspace',
 'BETA2 annual LKU register opens persisted monthly draft',
 'BETARC104 all-unit LKU filter reset and branch-specific drilldown',
 'BETARC105 invoice period and direction scope persist with non-reserving preview',
 'BETARC106 custom invoice pattern persists and previews without reservation',
 'BETARC107 unsaved invoice presentation example and profile fallback persist',
 'BETARC108 unavailable LKU opening shows reason and never populates input',
 'BETARC109 customer monitoring filters and reset stay read only',
 'BETARC110 operational eligibility and explicit profile export',
 'BETARC111 worklist explicit review and scoped compliance context read only',
 'BETARC112 merge selected source fields queue independent KYC review'
]);
export function browserCount(report,expected){
 if(!Array.isArray(report?.tests)||report.tests.length!==expected||!Array.isArray(report.errors)||report.errors.length!==0||report.tests.some(t=>t?.status!=='PASS'||typeof t.name!=='string'||!t.name.trim())||new Set(report.tests.map(t=>t.name)).size!==expected)throw Error('Browser evidence incomplete, duplicate, failed or contains errors; expected '+expected);
 if(expected===TARGET.browser){const names=new Set(report.tests.map(t=>t.name));for(const name of REQUIRED_UI_CASES)if(!names.has(name))throw Error('Missing required UI acceptance case: '+name);}
 return expected;
}
export const APP_REQUIRED=['Copy dependencies (same drive, physical)','Unit / HTTP regression','Seed isolated','Next.js build','TypeScript','Isolated Next.js HTTP health','Playwright browser suite','In-memory performance benchmark','Rich seed integrity','Rich browser dashboard suite','PG standard migration','PG rich migration','PostgreSQL adapter benchmark','PG standard canonical/projection integrity','PG rich canonical/projection integrity','Temporary QA cleanup'];
export const PG_REQUIRED=['Create isolated database','Migrations and backfill','PostgreSQL integration','Reapply migrations with populated disposable data','Create restore database','Restore target migration','Logical backup and restore verification','Remove restore database','Remove created disposable database'];
export const SCALE_REQUIRED=['Create database','Create database','Full-stack runner','Create scale database','Scale migration','10000 drafts + 120 completed mixed benchmark','Remove database','Remove database','Remove database'];
export function requiredStages(rows,required,{key='stage',separate=false}={}){
 if(!Array.isArray(rows))throw Error('Missing stages');const pending=[...required];let separateSeen=false;
 for(const r of rows){if(separate&&r?.[key]==='PostgreSQL integration'&&r.status==='NOT_RUN'&&!separateSeen){separateSeen=true;continue;}const i=pending.indexOf(r?.[key]);if(i<0||r.status!=='PASS')throw Error('Unexpected, duplicate or nonpassing stage: '+r?.[key]+' '+r?.status);pending.splice(i,1)}
 if(pending.length)throw Error('Missing required stages: '+pending.join(', '));if(separate&&!separateSeen)throw Error('Missing separate integration marker');return true;
}
export function verifyRelease({app,pg,scale,unitLog,pgLog,browser,rich,permissionBefore,permissionAfter}){
 assertBuildIdentity();
 const fingerprint=candidateFingerprint();
 for(const r of [app,pg,scale,browser,rich])assertCandidate(r?.source_fingerprint,fingerprint);
 for(const r of [app,pg,scale])if(r?.version!==VERSION||typeof r.run_id!=='string'||!/^[a-f0-9]{32}$/.test(r.run_id)||r.run_id!==app.run_id)throw Error('Wrong version or unmatched QA run');
 if(app.mode!=='ISOLATED_SYNTHETIC'||app.storage!=='postgresql'||pg.mode!=='DISPOSABLE_LOCAL_ONLY'||scale.mode!=='DISPOSABLE_LOCAL_ONLY')throw Error('Wrong QA mode/storage');
 requiredStages(app.results,APP_REQUIRED,{key:'name',separate:true});requiredStages(pg.results,PG_REQUIRED);requiredStages(scale.results,SCALE_REQUIRED);
 const creates=scale.results.filter(r=>['Create database','Create scale database'].includes(r.stage)).map(r=>r.database),drops=scale.results.filter(r=>r.stage==='Remove database').map(r=>r.database);const pattern=new RegExp('^valora_qa'+VERSION.split('.')[1]+'_[a-f0-9]{16}$');const pCreate=pg.results.find(r=>r.stage==='Create isolated database')?.detail,pDrop=pg.results.find(r=>r.stage==='Remove created disposable database')?.detail,pRestore=pg.results.find(r=>r.stage==='Create restore database')?.detail,pRestoreDrop=pg.results.find(r=>r.stage==='Remove restore database')?.detail;
 if(creates.length!==3||new Set([...creates,pCreate,pRestore]).size!==5||![...creates,pCreate,pRestore].every(x=>pattern.test(x||''))||new Set(drops).size!==3||!drops.every(x=>creates.includes(x))||pCreate!==pDrop||pRestore!==pRestoreDrop)throw Error('Disposable database lifecycle mismatch');
 for(const report of [browser,rich])if(report?.version!==VERSION||report?.run_id!==app.run_id)throw Error('Browser evidence version/run mismatch');
 samePermissionSnapshot(permissionBefore,permissionAfter);
 testLogCount(unitLog,TARGET.unit);testLogCount(pgLog,TARGET.pg);browserCount(browser,TARGET.browser);browserCount(rich,TARGET.rich);
 return {version:VERSION,source_fingerprint:fingerprint,run_id:app.run_id,status:'AUTOMATED_QA_PASS',counts:TARGET,total:Object.values(TARGET).reduce((a,b)=>a+b,0),formal_uat:'NOT_RUN',release_accepted:false,note:'Automated evidence structure verified; no independent attestation, manual UAT, or production authorization.'};
}
export function verifyFolders(appDir,pgDir,scaleDir){const txt=(d,f)=>readFileSync(join(d,f),'utf8'),json=(d,f)=>JSON.parse(txt(d,f));return verifyRelease({app:json(appDir,'SUMMARY.json'),pg:json(pgDir,'SUMMARY.json'),scale:json(scaleDir,'SUMMARY.json'),unitLog:txt(appDir,'unit-tests.log'),pgLog:txt(pgDir,'postgres.log'),browser:json(appDir,'browser-results.json'),rich:json(appDir,'rich-browser-results.json'),permissionBefore:json(pgDir,'permission-before-replay.json'),permissionAfter:json(pgDir,'permission-after-replay.json')})}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{if(process.argv.length!==5)throw Error('Usage: npm run qa:release -- <QA_RESULTS/run> <QA_PG_RESULTS/run> <QA_PG_APP_RESULTS/run>');console.log(JSON.stringify(verifyFolders(...process.argv.slice(2)),null,2))}catch(e){console.error('RELEASE QA BLOCKED:',e.message);process.exitCode=1}}
