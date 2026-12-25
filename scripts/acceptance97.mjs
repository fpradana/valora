import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const expect=(ok,msg)=>{if(!ok)throw new Error('Acceptance trace: '+msg)};
const runCounts={LOCAL_096:294,WIN084_UNIT:272,WIN084_BROWSER:146,WIN084_RICH:7,WIN084_PG:33};
const parityCounts={PARTIAL:114,POLICY_BLOCKED:33,DIFFERENT_CONTROL:23,AVAILABLE_SIM:18};
export function readAcceptance(){return JSON.parse(readFileSync(new URL('./fixtures/acceptance97.json',import.meta.url),'utf8'))}
export function validateAcceptance(m){
 expect(m?.schema===1&&m.audit_version==='0.97.0'&&m.source_version==='0.96.0','invalid provenance');
 for(const k of ['manual_sha256','windows_qa_sha256','windows_pg_log_sha256','local_log_sha256'])expect(/^[a-f0-9]{64}$/.test(m[k]||''),'missing digest '+k);
 expect(Object.keys(m.evidence_runs||{}).length===Object.keys(runCounts).length,'unexpected evidence run');
 const names=new Map();for(const [id,n] of Object.entries(runCounts)){const r=m.evidence_runs?.[id];expect(r?.version===(id==='LOCAL_096'?'0.96.0':'0.84.0 HF1'),'wrong run version '+id);expect(Array.isArray(r.tests)&&r.tests.length===n&&r.tests.every(x=>typeof x==='string'&&x.trim()),'wrong run count '+id);names.set(id,new Set(r.tests));expect(names.get(id).size===n,'duplicate test name '+id)}
 function support(r){expect(Array.isArray(r.support),'missing support '+r.id);const seen=new Set();for(const x of r.support){expect(names.get(x.run)?.has(x.test),'unrecorded evidence '+r.id);const key=x.run+'\0'+x.test;expect(!seen.has(key),'duplicate link '+r.id);seen.add(key)}}
 expect(Array.isArray(m.manual_pages)&&m.manual_pages.length===188,'manual coverage');const ids=new Set(),pages=new Set(),counts={};let instructions=0,linked=0;
 for(const r of m.manual_pages){expect(/^\d{2}-\d{3}$/.test(r.id)&&Number(r.id.slice(3))===r.page&&r.page>=5&&r.page<=211&&!ids.has(r.id)&&!pages.has(r.page),'duplicate/invalid manual identity '+r.id);ids.add(r.id);pages.add(r.page);expect(typeof r.title==='string'&&r.title.trim()&&r.module&&r.source_trace&&r.review_note,'incomplete page '+r.id);expect(Object.hasOwn(parityCounts,r.status)&&r.formal_uat==='NOT_RUN','unverified acceptance '+r.id);counts[r.status]=(counts[r.status]||0)+1;expect(Array.isArray(r.manual_steps)&&[3,4].includes(r.manual_steps.length)&&r.manual_steps.every((s,i)=>typeof s==='string'&&s.startsWith(`${i+1}. `)),'invalid instructions '+r.id);instructions+=r.manual_steps.length;support(r);expect(r.status!=='POLICY_BLOCKED'||!r.support.length,'policy evidence cannot imply acceptance '+r.id);if(r.support.length)linked++}
 for(const [k,v] of Object.entries(parityCounts))expect(counts[k]===v,'baseline status altered '+k);
 expect(instructions===750,'instruction count');expect(Array.isArray(m.uat)&&m.uat.length===218,'UAT count');const uids=new Set();let ulinked=0;for(const r of m.uat){expect(typeof r.id==='string'&&r.id.trim()&&!uids.has(r.id)&&r.title&&r.steps&&r.expected,'incomplete UAT '+r.id);uids.add(r.id);expect(r.status==='NOT_RUN','unverified UAT '+r.id);support(r);if(r.support.length)ulinked++}
 return {status:'TRACE_VALID',manual_pages:188,manual_instructions:instructions,manual_with_support:linked,uat_scenarios:218,uat_with_support:ulinked,formal_uat_pass:0,parity:counts,evidence_runs:runCounts,note:'Historical supporting evidence only. Not proof of current Windows QA or formal UAT.'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(validateAcceptance(readAcceptance()),null,2));
