import {VERSION} from '../src/version.mjs';
import {assertCandidate} from './candidate-source-v20.mjs';
import {HTTP_CASES,BROWSER_CASES} from './security-cases9991.mjs';
export const SECURITY_STAGES=Object.freeze(['Isolated source and dependencies','Create disposable database','Migrate database','Seed synthetic data','Production build','TypeScript','Strict security health','HTTP security scenarios','Browser security scenarios','PostgreSQL integrity','Stop server','Drop disposable database','Remove isolated source']);
export function verifySecurityEvidence(report,runId){
 assertCandidate(report?.source_fingerprint);
 if(!/^[a-f0-9]{32}$/.test(runId||'')||report?.run_id!==runId||report.version!==VERSION||report.mode!=='DISPOSABLE_PG_SECURITY_ONLY'||report.storage!=='postgresql'||report.binding!=='required'||report.idle_seconds!==60||report.ttl_seconds!==900||report.formal_uat!=='NOT_RUN'||report.production_accepted!==false||!/^valora_qa99_[a-f0-9]{16}$/.test(report.database||''))throw Error('Security evidence identity or configuration mismatch');
 for(const [rows,names] of [[report.stages,SECURITY_STAGES],[report.cases,[...HTTP_CASES,...BROWSER_CASES]]]){if(!Array.isArray(rows)||rows.length!==names.length||new Set(rows.map(r=>r.name)).size!==names.length||names.some(n=>!rows.some(r=>r.name===n&&r.status==='PASS')))throw Error('Security evidence missing, failed, duplicated or incomplete');}
 return true;
}
