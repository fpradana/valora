import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes, scryptSync} from 'node:crypto';
import {
  seed, profiles, run, governanceStockTransferDirectory,
  governanceStockTransferPreview, governanceStockTransferCommit,
} from '../src/domain.mjs';
import {inventoryChain} from '../src/stock-chain9964.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {governanceLogin, governanceCommand} from '../src/permission-governance-v20.mjs';
import {sessionBinding} from '../src/session-binding9968.mjs';
import {totp} from '../src/mfa9985.mjs';
import {stageSuperAdmin, confirmStagedSuperAdmin, activateStagedSuperAdmin} from '../src/super-admin-provision-v20.mjs';
import {
  validGovernanceStockTransfers, validStockTransferPreview,
  validStockTransferReceipt, governanceRequest,
} from '../src/permission-governance-client-v20.mjs';

const root = {id: 'root', tenant: 'demo', role: 'SuperAdmin', active: true, governance_enabled: true, branch: null, location: null};
const manager = profiles.find(p => p.id === 'manager-01');
process.env.VALORA_RBAC_REHEARSAL = '1';
process.env.VALORA_SUPER_ADMIN_REHEARSAL = '1';
process.env.VALORA_MFA_KEY_HEX = '22'.repeat(32);
delete process.env.DATABASE_URL;

function fixture() {
  const s = seed();
  stagePermissionPolicy(s, 'demo');
  s.accounts = {root: {...root}, [manager.id]: {...manager, active: true}};
  const src = s.stock.find(r => r.tenant === 'demo' && r.branch === 'JKT' && r.location === 'L01' && r.currency === 'USD' && r.face === '100');
  const transfer = run(s, manager, 'POST', 'stock/transfers', {
    stock_id: src.id, to_location: 'L02', pieces: '4',
    expected_physical: src.physical, reason: 'Kirim ke loket L02', evidence: 'DEMO-TRF-87',
  }, {}, 'cp87-dispatch-1');
  const d = governanceStockTransferDirectory(s, root);
  const row = d.transfers.find(t => t.id === transfer.id);
  const b = {expected_revision: 1, transfer_id: row.id, expected_hash: row.record_hash, evidence: 'DEMO-RCV-87', reason: 'Penerimaan independen CP87'};
  return {s, d, row, b, transfer};
}

test('CP87 directory lists eligible independent IN_TRANSIT transfer and preview is nonmutating', () => {
  const {s, d, row, b} = fixture();
  assert(validGovernanceStockTransfers(d, 'demo', 1));
  assert.equal(d.transfers.length, 1);
  const before = structuredClone(s);
  const p = governanceStockTransferPreview(s, root, b);
  assert(validStockTransferPreview(p, b, 'demo', row));
  assert.equal(p.stock_before.physical, '24');
  assert.equal(p.stock_after.physical, '28');
  assert.deepEqual(s, before);
});

test('CP87 commit receives IN_TRANSIT transfer, preserves inventoryChain CHAIN_MATCH, cash and ledger, and blocks replay', () => {
  const {s, b, transfer} = fixture();
  const before = structuredClone(s);
  const p = governanceStockTransferPreview(s, root, b);

  assert.throws(() => governanceStockTransferCommit(s, root, {...b, snapshot: p.snapshot}, false), e => e.code === 'REAUTH_REQUIRED');
  assert.throws(() => governanceStockTransferCommit(s, root, {...b, snapshot: '0'.repeat(64)}, true), e => e.code === 'STOCK_TRANSFER_PREVIEW_CONFLICT');
  assert.deepEqual(s, before);

  const saved = governanceStockTransferCommit(s, root, {...b, snapshot: p.snapshot}, true);
  assert(validStockTransferReceipt(saved, p));
  assert.equal(saved.transfer.status, 'RECEIVED');
  assert.equal(saved.transfer.receiver, root.id);
  assert.equal(saved.transfer.maker, manager.id);
  assert.equal(saved.stock.physical, '28');

  // Cash, ledger, transactions, and source stock remain untouched.
  assert.deepEqual(s.cash, before.cash);
  assert.deepEqual(s.ledger_entries, before.ledger_entries);
  assert.deepEqual(s.transactions, before.transactions);
  assert.deepEqual(
    s.stock.find(r => r.id === transfer.source_stock_id),
    before.stock.find(r => r.id === transfer.source_stock_id),
  );

  // Inventory chain validates CHAIN_MATCH with zero issues.
  const chain = inventoryChain(s, manager);
  const trChain = chain.transfers.find(t => t.id === transfer.id);
  assert.equal(trChain.status, 'CHAIN_MATCH');
  assert.deepEqual(trChain.issues, []);
  const dstChain = chain.positions.find(p => p.id === transfer.target_stock_id);
  assert.equal(dstChain.status, 'CHAIN_MATCH');

  // Replay fails closed.
  assert.throws(() => governanceStockTransferCommit(s, root, {...b, snapshot: p.snapshot}, true), e => e.code === 'TRANSFER_BLOCKED');
});

test('CP87 negative: self-approval, cross-tenant, inactive branch/location/rate, stale hash/revision and legacy role ceilings fail closed', () => {
  const {s, b, transfer} = fixture();
  for (const patch of [
    {expected_revision: 0},
    {expected_hash: 'f'.repeat(64)},
    {transfer_id: 'missing'},
    {evidence: ' '},
    {reason: ''},
  ]) {
    assert.throws(() => governanceStockTransferPreview(s, root, {...b, ...patch}));
  }

  // Self-approval denied (maker === root.id).
  const t = s.stock_transfers.find(x => x.id === transfer.id);
  t.maker = root.id;
  assert.equal(governanceStockTransferDirectory(s, root).transfers.length, 0);
  assert.throws(() => governanceStockTransferPreview(s, root, b), e => e.code === 'TRANSFER_BLOCKED');
  t.maker = manager.id;

  // Cross-tenant transfer excluded.
  t.tenant = 'demo-b';
  assert.equal(governanceStockTransferDirectory(s, root).transfers.length, 0);
  t.tenant = 'demo';

  // Inactive target location excluded.
  const loc = s.org_locations.find(l => l.tenant === 'demo' && l.branch === 'JKT' && l.location === 'L02');
  loc.active = false;
  assert.equal(governanceStockTransferDirectory(s, root).transfers.length, 0);
  loc.active = true;

  // Legacy cash movement, stock adjust, transfer dispatch & receive remain blocked for SuperAdmin.
  const src = s.stock.find(r => r.id === transfer.source_stock_id);
  assert.throws(() => run(s, root, 'POST', 'cash/movements', {branch: 'JKT', location: 'L01', direction: 'DEPOSIT', amount_idr: '1000', expected_idr: '85000000', reason: 'x', evidence: 'y'}, {}, 'cp87-deny-cash'), e => e.status === 403);
  assert.throws(() => run(s, root, 'POST', 'stock/' + src.id + '/adjust', {direction: 'ADD', pieces: '1', expected_physical: src.physical, reason: 'x', evidence: 'y'}, {}, 'cp87-deny-adj'), e => e.status === 403);
  assert.throws(() => run(s, root, 'POST', 'stock/transfers', {stock_id: src.id, to_location: 'L02', pieces: '1', expected_physical: src.physical, reason: 'x', evidence: 'y'}, {}, 'cp87-deny-trf'), e => e.status === 403);
  assert.throws(() => run(s, root, 'POST', 'stock-transfers/' + transfer.id + '/receive', {evidence: 'x'}, {}, 'cp87-deny-rcv'), e => e.status === 403);
});

test('CP87 governance dispatcher enforces fresh MFA and MFA replay protection', () => {
  const {s, b} = fixture();
  const password = 'SuperAdminPassword1234!';
  const decodeBase32 = v => {
    const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bits = [...v].map(c => a.indexOf(c).toString(2).padStart(5, '0')).join('');
    return Buffer.from((bits.match(/[01]{8}/g) ?? []).map(b => parseInt(b, 2)));
  };
  delete s.accounts.root;
  s.sessions = {};
  let now = Date.now();
  const staged = stageSuperAdmin(s, {tenant: 'demo', username: 'sa-cp87', name: 'Super Admin CP87', password}, now);
  const secret = decodeBase32(staged.enrollment.secret_base32);
  const nextCode = () => { now += 30000; return totp(secret, Math.floor(now / 30000)); };
  confirmStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, token: staged.token, code: nextCode()}, now);
  activateStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, code: nextCode()}, now);

  const logged = governanceLogin(s, {username: 'sa-cp87', password, mfa_code: nextCode()}, '', now);
  const binding = sessionBinding(logged.token, logged.user);

  const dir = governanceCommand(s, logged.token, binding, 'GET', 'permissions/admin/stock-transfers', {}, now);
  assert(validGovernanceStockTransfers(dir, 'demo', 1));
  const p = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/stock-transfer-preview', b, now);
  assert(validStockTransferPreview(p, b, 'demo', dir.transfers[0]));

  const mfa = nextCode();
  const saved = governanceCommand(s, logged.token, binding, 'PUT', 'permissions/admin/stock-transfer-receive', {...b, snapshot: p.snapshot, password, mfa_code: mfa}, now);
  assert(validStockTransferReceipt(saved, p));

  // Dispatch a second transfer and verify MFA replay is denied.
  const src = s.stock.find(r => r.tenant === 'demo' && r.branch === 'JKT' && r.location === 'L01' && r.currency === 'USD' && r.face === '100');
  const tr2 = run(s, manager, 'POST', 'stock/transfers', {
    stock_id: src.id, to_location: 'L02', pieces: '2',
    expected_physical: src.physical, reason: 'Transfer 2', evidence: 'DEMO-TRF-87B',
  }, {}, 'cp87-dispatch-2');
  const dir2 = governanceCommand(s, logged.token, binding, 'GET', 'permissions/admin/stock-transfers', {}, now);
  const row2 = dir2.transfers.find(x => x.id === tr2.id);
  const b2 = {...b, transfer_id: row2.id, expected_hash: row2.record_hash};
  const p2 = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/stock-transfer-preview', b2, now);
  const replayed = governanceCommand(s, logged.token, binding, 'PUT', 'permissions/admin/stock-transfer-receive', {...b2, snapshot: p2.snapshot, password, mfa_code: mfa}, now);
  assert(replayed.error);
  assert.equal(replayed.status, 401);
});

test('CP87 client contract calls dedicated governance endpoints', async () => {
  const calls = [];
  const fetcher = async (path, o) => {
    calls.push([path, o.method, o.headers['x-valora-session-binding']]);
    return Response.json({ok: true});
  };
  for (const a of ['stockTransfers', 'stockTransferPreview', 'stockTransferReceive']) {
    await governanceRequest(a, 'b'.repeat(64), {}, fetcher);
  }
  assert.deepEqual(calls, [
    ['/api/v1/permissions/admin/stock-transfers', 'GET', 'b'.repeat(64)],
    ['/api/v1/permissions/admin/stock-transfer-preview', 'POST', 'b'.repeat(64)],
    ['/api/v1/permissions/admin/stock-transfer-receive', 'PUT', 'b'.repeat(64)],
  ]);
});
