import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {candidate,buildRouteMap,toCsv,reportCodes} from '../scripts/map-v20-routes.mjs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
test('V2.0 route inventory retains all 2188 unique frame IDs and exact edition counts',()=>{
 const rows=buildRouteMap(root);assert.equal(rows.length,2188);
 assert.deepEqual(['Classic','Purity','Aura'].map(e=>rows.filter(r=>r.edition===e).length),[728,730,730]);
 assert.equal(new Set(rows.map(r=>r.figma_node)).size,2188);
 assert.equal(rows.filter(r=>r.mapping_evidence==='CONTEXT_READ').length,82);
 assert.equal(rows.filter(r=>r.mapping_evidence==='UNVERIFIED').length,9);
 assert.ok(rows.filter(r=>r.mapping_evidence==='UNVERIFIED').every(r=>r.screen==='Akses ditolak'&&!r.route_candidate));
 assert.equal(toCsv(rows),readFileSync(new URL('../docs/figma-v20/route-map.csv',import.meta.url),'utf8').replaceAll('\r\n','\n'));
});
test('V2.0 candidates distinguish report details and snapshot, validation and transaction stages',()=>{
 for(const code of reportCodes)assert.equal(candidate('Manager — Laporan '+code),'reports/[reportCode]');
 for(const [label,path] of Object.entries({'Manager — Report snapshot':'reports/snapshot/[id]','Report — Ekspor internal':'reports/snapshot/[id]','BNS — Threshold review':'exchange/draft/[id]/informasi-dokumen','BNB — Validasi':'exchange/draft/[id]/pembayaran','Cash — Adjustment review':'cash/reconciliation','Inventory — Count saved':'stock/count','Import — Hasil parsial':'imports/batch/[id]','Posisi inventaris':'stock/position','Posisi kas & shift':'cash/position','Compliance — KYC note entry':'kyc-review/request/[id]','Akses ditolak':null}))assert.equal(candidate(label),path,label);
});
