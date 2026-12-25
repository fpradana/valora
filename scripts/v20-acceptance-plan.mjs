// Read-only acceptance preparation; this is NOT a release review or an attestation.
import {readAcceptance,validateAcceptance} from './acceptance97.mjs';
import {HOST_CHECKS} from './beta-release.mjs';
import {VERSION} from '../src/version.mjs';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {candidateFingerprint} from './candidate-source-v20.mjs';
export {candidateFingerprint};
const blank={status:'NOT_RUN',reviewer:'',evidence:'',note:''};
export function prepareAcceptance(trace=readAcceptance(),fingerprint=candidateFingerprint()){
 const baseline=validateAcceptance(trace);
 const manual=trace.manual_pages.map(r=>({id:r.id,priority:r.priority,module:r.module,title:r.title,page:r.page,historical_status:r.status,allowed_outcomes:r.status==='POLICY_BLOCKED'?['APPROVED_SIM_LIMIT']:['PASS','APPROVED_ALTERNATIVE'],steps:r.manual_steps,source_trace:r.source_trace,historical_gap:r.gap_original,...blank}));
 const uat=trace.uat.map(r=>({id:r.id,priority:r.priority,role:r.role,title:r.title,steps:r.steps,expected:r.expected,allowed_outcomes:['PASS'],...blank}));
 const hosting=HOST_CHECKS.map(id=>({id,allowed_outcomes:['PASS'],...blank}));
 const counts=rows=>rows.reduce((out,r)=>(out[r.priority||'UNSPECIFIED']=(out[r.priority||'UNSPECIFIED']||0)+1,out),{});
 return {format:'VALORA_V20_ACCEPTANCE_WORKLIST_1',version:VERSION,source_fingerprint:fingerprint,status:'NOT_RUN',release_accepted:false,note:'Worklist for human review only. Historical references are not current evidence. No automatic transfer to PRIVATE-RELEASE.json.',inventory:{manual:baseline.manual_pages,instructions:baseline.manual_instructions,uat:baseline.uat_scenarios,hosting:hosting.length,manual_priorities:counts(manual),uat_priorities:counts(uat)},manual,uat,hosting};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{if(process.argv.length!==3)throw Error('Usage: node scripts/v20-acceptance-plan.mjs <new-output.json>');const plan=prepareAcceptance();writeFileSync(process.argv[2],JSON.stringify(plan,null,2)+'\n',{flag:'wx',mode:0o600});console.log(JSON.stringify({status:plan.status,inventory:plan.inventory,source_fingerprint:plan.source_fingerprint}));}catch(e){console.error('ACCEPTANCE PLAN:',e.code||e.message);process.exitCode=1;}}
