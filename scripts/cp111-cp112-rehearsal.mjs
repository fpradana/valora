// CP111/CP112 automated rehearsal — evidence only.
// This NEVER writes formal UAT/manual status and cannot substitute human
// sign-off. Formal status stays NOT_RUN until human reviewers decide.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const BANNER='Rehearsal only. Not manual QA, not UAT, not human sign-off. Formal status unchanged.';
export const HOST_CHECKS=Object.freeze(['trusted-tls-dns-firewall',
 'production-browser-navigation-assets','invitation-session-cookie-binding',
 'role-isolation-mfa-logout','bns-bnb-review-invoice-download','lku-feedback-exports',
 'backup-restore-reset-isolation','dependency-and-host-security-review',
 'synthetic-only-and-invite-revocation','operator-release-approval']);
const POLICY_UAT=new Set(['UAT-21','UAT-A01','UAT-A02','UAT-A03','UAT-A20',
 'UAT-A22','UAT-A23','UAT-A24','TST-007','TST-027','TST-050','TST-051','TST-052']);

export function classifyManual(row){
 if(row.status==='POLICY_BLOCKED')return {class:'P',tier:'negative-gate'};
 return {class:'B',tier:'browser-api'};
}
export function classifyUat(row){
 if(POLICY_UAT.has(row.id))return {class:'P',tier:'negative-gate'};
 if(['UNIT','DB','API','SEC','REPORT','OPS','QA','Technical'].includes(row.role))
  return {class:'A',tier:'unit-api'};
 if(row.role==='UX')return {class:'B+',tier:'browser'};
 return {class:'B',tier:'browser-api'};
}
export function buildMap(fixture){
 const rows=[
  ...fixture.manual_pages.map(r=>({id:r.id,source:'CP111',...classifyManual(r),
    priority:r.priority,refs:(r.support||[]).map(s=>s.name||s)})),
  ...fixture.uat.map(r=>({id:r.id,source:'CP112',...classifyUat(r),
    priority:r.priority,refs:(r.support||[]).map(s=>s.name||s)})),
  ...HOST_CHECKS.map(id=>({id,source:'HOST',class:'HOST',
    tier:id==='operator-release-approval'?'none':'blocked-no-target',priority:'P0',refs:[]})),
 ];
 return rows;
}
export function validateMap(rows){
 const problems=[];
 if(rows.length!==416)problems.push(`expected 416 rows, got ${rows.length}`);
 const seen=new Set();
 for(const r of rows){
  if(seen.has(r.id))problems.push(`duplicate id ${r.id}`);
  seen.add(r.id);
  const text=JSON.stringify(r);
  if(/"reviewer"|APPROVED_|"status"\s*:\s*"PASS"/.test(text))
   problems.push(`row ${r.id} carries sign-off fields`);
  if(r.class==='P'&&r.tier!=='negative-gate')problems.push(`policy row ${r.id} must be negative-gate only`);
 }
 return problems;
}
export function staleRefs(rows,corpus){
 const stale=[];
 for(const r of rows)for(const ref of r.refs)
  if(typeof ref==='string'&&ref&&!corpus.includes(ref))stale.push({id:r.id,ref});
 return stale;
}
export function rehearsalReport(rows,stale,candidateSha='unknown'){
 return {kind:'AUTOMATED_REHEARSAL_EVIDENCE',banner:BANNER,candidate_sha:candidateSha,
  environment:'synthetic-disposable',
  formal_status:{cp111:'NOT_RUN 188/188',cp112:'NOT_RUN 218/218',hosting:'NOT_RUN 10/10'},
  human_signoff:null,
  summary:{rows:rows.length,
   rehearsable:rows.filter(r=>['A','B','B+'].includes(r.class)).length,
   policy_negative_gate:rows.filter(r=>r.class==='P').length,
   host_blocked:rows.filter(r=>r.class==='HOST').length,
   stale_refs:stale.length,
   unlinked:rows.filter(r=>r.source!=='HOST'&&r.refs.length===0).length},
  stale_refs:stale,
  rows:rows.map(r=>({...r,rehearsal:r.class==='HOST'?'REHEARSAL_BLOCKED':'NOT_AUTOMATED'}))};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
 const fixture=JSON.parse(readFileSync(join(root,'scripts/fixtures/acceptance97.json'),'utf8'));
 const corpus=[...readdirSync(join(root,'tests')),...readdirSync(join(root,'scripts'))]
  .filter(f=>/\.(mjs|cjs)$/.test(f))
  .map(f=>{try{return readFileSync(join(root,f.startsWith('qa-')||f.endsWith('.mjs')&&!f.includes('test')?'scripts':'tests',f),'utf8')}catch{return ''}})
  .join('\n');
 const rows=buildMap(fixture);
 const problems=validateMap(rows);
 if(problems.length){console.error(problems.join('\n'));process.exit(1);}
 const report=rehearsalReport(rows,staleRefs(rows,corpus),
  process.env.VALORA_CANDIDATE_SHA||'unknown');
 const out=join(root,'QA_RESULTS','rehearsal-trace');mkdirSync(out,{recursive:true});
 writeFileSync(join(out,'rehearsal.json'),JSON.stringify(report,null,2));
 writeFileSync(join(out,'rehearsal.md'),
  `# ${BANNER}\n\nFormal: CP111 ${report.formal_status.cp111}, CP112 ${report.formal_status.cp112}, hosting ${report.formal_status.hosting}.\n\n`+
  Object.entries(report.summary).map(([k,v])=>`- ${k}: ${v}`).join('\n')+'\n');
 console.log(BANNER);console.log(JSON.stringify(report.summary));
}
