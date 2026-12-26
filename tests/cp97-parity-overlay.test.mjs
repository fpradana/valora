import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAcceptance,validateAcceptance} from '../scripts/acceptance97.mjs';
const overlay=JSON.parse(readFileSync(new URL('../scripts/fixtures/parity-overlay-cp97.json',import.meta.url),'utf8'));
function validate(m,o){validateAcceptance(m);assert.equal(o.schema,1);assert.match(o.tested_source,/^[a-f0-9]{40}$/);assert.match(o.cp97d_tested_source,/^[a-f0-9]{40}$/);assert.ok(Array.isArray(o.records)&&o.records.length>0);const seen=new Set();for(const r of o.records){const base=m.manual_pages.find(x=>x.id===r.id);assert.ok(base&&!seen.has(r.id));seen.add(r.id);assert.equal(r.historical_status,base.status);assert.equal(r.formal_uat,'NOT_RUN');assert.equal(r.assessment,'SUPPORT_ONLY');assert.ok(Array.isArray(r.evidence)&&r.evidence.length&&r.evidence.every(x=>['CP95B','CP96B'].includes(x)||(x==='CP97D'&&['19-144','19-146'].includes(r.id))));}}
test('CP97 overlay preserves historical acceptance and formal UAT',()=>validate(readAcceptance(),overlay));
test('CP97 rejects unknown or duplicate records and unsupported status promotion',()=>{for(const patch of [{id:'99-999'},{historical_status:'AVAILABLE_SIM'},{formal_uat:'PASS'},{assessment:'FULL_PARITY'},{evidence:['UNVERIFIED']},{evidence:['CP97D']}]){const o=structuredClone(overlay);Object.assign(o.records[0],patch);assert.throws(()=>validate(readAcceptance(),o));}const o=structuredClone(overlay);o.records.push(o.records[0]);assert.throws(()=>validate(readAcceptance(),o));});
