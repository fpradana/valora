// CP107 reconciliation evidence: deterministic inventory verification.
// Reads docs/CP107_TRACE_RECONCILIATION.csv, verifies every candidate
// source/test file exists, assigns a disposition per documented rules and
// writes docs/CP107_RECONCILIATION_REPORT.md. It NEVER claims formal
// acceptance: formal UAT stays exactly as recorded in the CSV (NOT_RUN).
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const EXPECTED_ROWS=47;
// Official/regulatory surface that cannot be completed without authorized
// policy, schema, thresholds or credentials. Do not invent these.
export const POLICY_BLOCKED={
  'FR-03':'Legal field map / real profile verification not approved',
  'FR-05':'Official rate / JISDOR source not approved',
  'FR-08':'Legal document-type mapping pending (FR-25 doc-type catalogue stays synthetic)',
  'FR-10':'No official watchlist integration',
  'FR-12':'No automatic legal threshold classification',
  'FR-21':'Synthetic reporting only; no official approval',
  'FR-22':'Synthetic reporting only; no official approval',
  'FR-23':'Synthetic reporting only; no official approval',
  'FR-24':'Official JISDOR not enabled',
  'FR-27':'Synthetic SIPESAT-shaped reporting only; no official approval',
  'FR-29':'Synthetic LKU-shaped reporting only; no official approval',
  'FR-31':'Official threshold/TKT metrics not approved',
  'DG-01':'goAML official schema/PPATK submission policy-blocked; internal draft only',
  'DG-02':'SIPESAT/goAML/LKU integration identifiers & credentials not authorized',
};
// Gaps closed as synthetic modules in this batch (verified on disk, not in CSV refs).
export const SUPPLEMENTAL={
  'DG-09':['src/help-manual.mjs','tests/help-manual.test.mjs'],
  'DG-12':['src/import-negative-stock.mjs','tests/import-negative-stock.test.mjs'],
};
export const DISPOSITION_RULES=[
  'IMPLEMENTED_SYNTHETIC_EVIDENCE: >=1 existing source + >=1 existing test candidate AND (historical assessment beyond DOMAIN_TRACE_ONLY, OR a row-specific new-evidence lead, OR a verified supplemental module). Candidate existence alone is trace, not evidence.',
  'POLICY_BLOCKED_OFFICIAL: requirement depends on official schema/threshold/source/credentials (see POLICY_BLOCKED map); synthetic/internal surface may exist, official completion is blocked.',
  'MANUAL_UAT_PENDING: formal_uat is NOT_RUN in the CSV; automated/synthetic evidence is never relabelled as human manual acceptance.',
  'Labels combine with "+". No label means formal acceptance.',
];

export function parseCsv(text){
  const rows=[];let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else quoted=false;}else field+=c;}
    else if(c==='"')quoted=true;
    else if(c===','){row.push(field);field='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);field='';if(row.some(v=>v!==''))rows.push(row);row=[];}
    else field+=c;
  }
  if(field!==''||row.length){row.push(field);if(row.some(v=>v!==''))rows.push(row);}
  const [header,...body]=rows;
  return body.map(values=>Object.fromEntries(header.map((h,i)=>[h,values[i]??''])));
}
const refs=value=>[...new Set(String(value||'').split(';').map(v=>v.trim()).filter(Boolean))];
const rawRefs=value=>String(value||'').split(';').map(v=>v.trim()).filter(Boolean);

export function dispositionFor(row,{sourceExists,testExists,supplementalExists}){
  const labels=[];
  const beyondTrace=!row.historical_assessment.startsWith('DOMAIN_TRACE_ONLY');
  const lead=row.new_evidence_lead&&!row.new_evidence_lead.startsWith('No row-specific');
  if(((sourceExists&&testExists)&&(beyondTrace||lead))||supplementalExists)labels.push('IMPLEMENTED_SYNTHETIC_EVIDENCE');
  if(POLICY_BLOCKED[row.requirement])labels.push('POLICY_BLOCKED_OFFICIAL');
  if(row.formal_uat!=='PASS')labels.push('MANUAL_UAT_PENDING');
  return labels.join('+')||'REVIEW_REQUIRED';
}

export function collectEvidence(root){
  const csvPath=join(root,'docs/CP107_TRACE_RECONCILIATION.csv');
  const rows=parseCsv(readFileSync(csvPath,'utf8'));
  const seen=new Set(),missing=[],perRow=[];
  let rawTotal=0,uniqueTotal=0;
  for(const row of rows){
    if(seen.has(row.requirement))missing.push(`duplicate requirement ${row.requirement}`);
    seen.add(row.requirement);
    const source=refs(row.source_candidates),test=refs(row.test_candidates);
    rawTotal+=rawRefs(row.source_candidates).length+rawRefs(row.test_candidates).length;
    uniqueTotal+=source.length+test.length;
    const missingHere=[...source,...test].filter(p=>!existsSync(join(root,p)));
    missing.push(...missingHere.map(p=>`${row.requirement}: ${p}`));
    const supplemental=SUPPLEMENTAL[row.requirement]||[];
    const supplementalMissing=supplemental.filter(p=>!existsSync(join(root,p)));
    missing.push(...supplementalMissing.map(p=>`${row.requirement} supplemental: ${p}`));
    perRow.push({requirement:row.requirement,title:row.title,
      source_count:source.length,test_count:test.length,missing:missingHere,
      historical_assessment:row.historical_assessment,formal_uat:row.formal_uat,
      new_evidence_lead:row.new_evidence_lead,remaining_review:row.remaining_review,
      supplemental,policy_blocker:POLICY_BLOCKED[row.requirement]||null,
      disposition:dispositionFor(row,{sourceExists:source.some(p=>existsSync(join(root,p))),
        testExists:test.some(p=>existsSync(join(root,p))),
        supplementalExists:supplemental.length>0&&supplementalMissing.length===0})});
  }
  const countBy=fn=>{const m={};for(const r of perRow)m[fn(r)]=(m[fn(r)]||0)+1;return Object.fromEntries(Object.entries(m).sort());};
  const labelCount=label=>perRow.filter(r=>r.disposition.split('+').includes(label)).length;
  return {rows:perRow,missing,summary:{
    requirement_count:perRow.length,expected_rows:EXPECTED_ROWS,
    fr_count:perRow.filter(r=>r.requirement.startsWith('FR-')).length,
    dg_count:perRow.filter(r=>r.requirement.startsWith('DG-')).length,
    candidate_refs_raw:rawTotal,candidate_refs_unique_per_row:uniqueTotal,
    missing_refs:missing.length,
    formal_uat:countBy(r=>r.formal_uat),dispositions:countBy(r=>r.disposition),
    implemented_synthetic_evidence:labelCount('IMPLEMENTED_SYNTHETIC_EVIDENCE'),
    policy_blocked_official:labelCount('POLICY_BLOCKED_OFFICIAL'),
    manual_uat_pending:labelCount('MANUAL_UAT_PENDING'),
    trace_only_manual_uat_pending:perRow.filter(r=>r.disposition==='MANUAL_UAT_PENDING').length,
  }};
}
const esc=v=>String(v??'').replaceAll('|','\\|').replaceAll('\n',' ');
export function renderReport({rows,summary,missing}){
  const lines=[
    '# CP107 Reconciliation Report (SINTA functional parity)','',
    'Generated deterministically by `node scripts/cp107-evidence.mjs` from `docs/CP107_TRACE_RECONCILIATION.csv`.',
    'Inventory + synthetic evidence only. **Formal UAT is NOT_RUN; nothing here is formal acceptance.**','',
    '## Counts','',
    `- Requirements: ${summary.requirement_count}/${summary.expected_rows} (FR ${summary.fr_count}, DG ${summary.dg_count})`,
    `- Candidate refs: ${summary.candidate_refs_raw} raw, ${summary.candidate_refs_unique_per_row} unique per row, ${summary.missing_refs} missing`,
    `- Formal UAT: ${Object.entries(summary.formal_uat).map(([k,v])=>`${k} ${v}`).join(', ')}`,
    `- IMPLEMENTED_SYNTHETIC_EVIDENCE: ${summary.implemented_synthetic_evidence}`,
    `- POLICY_BLOCKED_OFFICIAL: ${summary.policy_blocked_official}`,
    `- MANUAL_UAT_PENDING: ${summary.manual_uat_pending} (trace-only, no synthetic-evidence label: ${summary.trace_only_manual_uat_pending})`,'',
    '## Disposition rules','',...DISPOSITION_RULES.map(r=>`- ${r}`),'',
    '## Policy blockers (official surface; do not invent policy/schema/credentials)','',
    ...Object.entries(POLICY_BLOCKED).map(([id,why])=>`- ${id}: ${why}`),'',
    '## Gaps addressed in this batch','',
    '- DG-09 help/manual: `src/help-manual.mjs` (role-scoped registry, search, notification contract; no fake send infra) + `tests/help-manual.test.mjs`. UI wiring/manual UAT still pending.',
    '- DG-12 import negative stock: `src/import-negative-stock.mjs` (simulation + correction queue; negative posting never permitted) + `tests/import-negative-stock.test.mjs`. Import UI wiring/manual UAT still pending.',
    '- DG-01 goAML: POLICY_BLOCKED_OFFICIAL for official schema/PPATK submission; internal draft only.',
    '- FR-25/FR-08 document types: synthetic catalogue only; legal mapping policy-blocked.','',
    '## Per-row disposition','',
    '| Req | Title | Src | Test | Formal UAT | Disposition | Evidence lead / remaining review |',
    '|---|---|---:|---:|---|---|---|',
    ...rows.map(r=>`| ${r.requirement} | ${esc(r.title)} | ${r.source_count} | ${r.test_count} | ${r.formal_uat} | ${r.disposition} | ${esc(r.new_evidence_lead)} — ${esc(r.remaining_review)}${r.supplemental.length?` Supplemental: ${r.supplemental.join(', ')}.` : ''} |`),
    '','## Missing candidate files','',
    ...(missing.length?missing.map(m=>`- ${m}`):['- None.']),'',
  ];
  return lines.join('\n');
}
export function main(root=join(dirname(fileURLToPath(import.meta.url)),'..')){
  const evidence=collectEvidence(root);
  writeFileSync(join(root,'docs/CP107_RECONCILIATION_REPORT.md'),renderReport(evidence));
  console.log(JSON.stringify(evidence.summary,null,2));
  if(evidence.summary.requirement_count!==EXPECTED_ROWS||evidence.missing.length)process.exitCode=1;
  return evidence;
}
if(process.argv[1]===fileURLToPath(import.meta.url))main();
