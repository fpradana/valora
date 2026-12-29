import test from 'node:test';import assert from 'node:assert/strict';
import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
import {collectEvidence,dispositionFor,parseCsv,renderReport} from '../scripts/cp107-evidence.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');

test('CP107 CSV inventory: 47 rows, 622 raw refs, 0 missing, formal UAT NOT_RUN 47/47',()=>{
  const {summary,missing}=collectEvidence(root);
  assert.equal(summary.requirement_count,47);assert.equal(summary.fr_count,31);assert.equal(summary.dg_count,16);
  assert.equal(summary.candidate_refs_raw,622);assert.equal(summary.missing_refs,0);assert.deepEqual(missing,[]);
  assert.deepEqual(summary.formal_uat,{NOT_RUN:47});
  assert.equal(summary.manual_uat_pending,47);
  assert.ok(summary.policy_blocked_official>0&&summary.implemented_synthetic_evidence>0);
});
test('CP107 dispositions never claim formal acceptance; policy/gap rows labelled',()=>{
  const {rows}=collectEvidence(root),byId=Object.fromEntries(rows.map(r=>[r.requirement,r.disposition]));
  assert.ok(rows.every(r=>r.disposition.includes('MANUAL_UAT_PENDING')&&!/PASS|ACCEPTED/.test(r.disposition)));
  assert.match(byId['DG-01'],/POLICY_BLOCKED_OFFICIAL/);
  assert.match(byId['DG-09'],/IMPLEMENTED_SYNTHETIC_EVIDENCE/);
  assert.match(byId['DG-12'],/IMPLEMENTED_SYNTHETIC_EVIDENCE/);
  assert.match(byId['FR-08'],/POLICY_BLOCKED_OFFICIAL/);
  // Trace-only row (no lead, DOMAIN_TRACE_ONLY) must not get evidence label.
  assert.equal(dispositionFor({requirement:'FR-99',historical_assessment:'DOMAIN_TRACE_ONLY',formal_uat:'NOT_RUN',new_evidence_lead:'No row-specific newer evidence assigned yet'},
    {sourceExists:true,testExists:true,supplementalExists:false}),'MANUAL_UAT_PENDING');
});
test('CP107 report deterministic and honest; CSV parser handles quotes',()=>{
  const evidence=collectEvidence(root);
  assert.equal(renderReport(evidence),renderReport(collectEvidence(root)));
  const report=renderReport(evidence);
  assert.match(report,/Formal UAT is NOT_RUN/);assert.match(report,/DG-12/);assert.match(report,/622 raw/);
  assert.deepEqual(parseCsv('"a","b"\n"x, y","q""z"\n'),[{a:'x, y',b:'q"z'}]);
});
