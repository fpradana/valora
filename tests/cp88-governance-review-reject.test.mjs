import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes, scryptSync} from 'node:crypto';
import {
  seed, profiles, run, governanceReviewDirectory,
  governanceReviewRejectPreview, governanceReviewRejectCommit,
} from '../src/domain.mjs';
import {inventoryChain} from '../src/stock-chain9964.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {governanceLogin, governanceCommand} from '../src/permission-governance-v20.mjs';
import {sessionBinding} from '../src/session-binding9968.mjs';
import {totp} from '../src/mfa9985.mjs';
import {stageSuperAdmin, confirmStagedSuperAdmin, activateStagedSuperAdmin} from '../src/super-admin-provision-v20.mjs';
import {
  validGovernanceReviews, validGovernanceReviewRejectPreview,
  validGovernanceReviewRejectReceipt, governanceRequest,
} from '../src/permission-governance-client-v20.mjs';

const root = {id: 'root', tenant: 'demo', role: 'SuperAdmin', active: true, governance_enabled: true, branch: null, location: null};
const teller = profiles.find(p => p.id === 'teller-01');
const manager = profiles.find(p => p.id === 'manager-01');
process.env.VALORA_RBAC_REHEARSAL = '1';
process.env.VALORA_SUPER_ADMIN_REHEARSAL = '1';
process.env.VALORA_MFA_KEY_HEX = '33'.repeat(32);
delete process.env.DATABASE_URL;

function createSubmittedTx(s, direction, suffix) {
  const rate = s.rates.find(r => r.tenant === 'demo' && r.branch === 'JKT' && r.currency === 'USD' && r.face === '100');
  let t = run(s, teller, 'POST', 'transactions', {direction}, {}, 'cp88-c-' + suffix);
  t = run(s, teller, 'PATCH', 'transactions/' + t.id + '/customer', {expected_version: t.version, customer_id: 'demo-c1', representation: 'SELF'}, {}, 'cp88-u-' + suffix);
  t = run(s, teller, 'PUT', 'transactions/' + t.id + '/lines', {expected_version: t.version, lines: [{rate_id: rate.id, pieces: '3'}]}, {}, 'cp88-l-' + suffix);
  t = run(s, teller, 'PUT', 'transactions/' + t.id + '/payment-plan', {expected_version: t.version, legs: [{method: 'CASH', allocated_idr: t.total_idr}]}, {}, 'cp88-p-' + suffix);
  t = run(s, teller, 'PATCH', 'transactions/' + t.id + '/info', {expected_version: t.version, source_funds: 'Gaji sintetis', purpose: 'Perjalanan sintetis', scenario: 'REVIEW', synthetic: true, complete: true}, {}, 'cp88-i-' + suffix);
  t = run(s, teller, 'POST', 'transactions/' + t.id + '/submit', {expected_version: t.version, confirmed_total_idr: t.total_idr}, {}, 'cp88-s-' + suffix);
  return t;
}

function fixture(direction = 'BNS') {
  const s = seed();
  stagePermissionPolicy(s, 'demo');
  s.accounts = {root: {...root}, [teller.id]: {...teller, active: true}, [manager.id]: {...manager, active: true}};
  const t = createSubmittedTx(s, direction, direction);
  const d = governanceReviewDirectory(s, root);
  const row = d.transactions.find(x => x.id === t.id);
  const b = {expected_revision: 1, transaction_id: row.id, expected_version: row.version, expected_hash: row.record_hash, reason: 'Penolakan independen CP88'};
  return {s, t, d, row, b};
}

test('CP88 BNS reject preview is nonmutating and commit releases reservation with CHAIN_MATCH and unchanged cash/ledger', () => {
  const {s, t, d, row, b} = fixture('BNS');
  assert(validGovernanceReviews(d, 'demo', 1));
  const before = structuredClone(s);
  const p = governanceReviewRejectPreview(s, root, b);
  assert(validGovernanceReviewRejectPreview(p, b, 'demo', row));
  assert.equal(p.stock_releases.length, 1);
  assert.equal(p.stock_releases[0].reserved_before, '3');
  assert.equal(p.stock_releases[0].reserved_after, '0');
  assert.deepEqual(s, before);

  assert.throws(() => governanceReviewRejectCommit(s, root, {...b, snapshot: p.snapshot}, false), e => e.code === 'REAUTH_REQUIRED');
  assert.throws(() => governanceReviewRejectCommit(s, root, {...b, snapshot: '0'.repeat(64)}, true), e => e.code === 'REVIEW_PREVIEW_CONFLICT');
  assert.deepEqual(s, before);

  const saved = governanceReviewRejectCommit(s, root, {...b, snapshot: p.snapshot}, true);
  assert(validGovernanceReviewRejectReceipt(saved, p));
  assert.equal(saved.workflow, 'REJECTED');
  assert.equal(saved.review, 'REJECTED');
  assert.equal(saved.physical, 'RELEASED');

  const stock = s.stock.find(r => r.id === p.stock_releases[0].stock_id);
  assert.equal(stock.reserved, '0');
  assert.equal(stock.physical, '24');
  assert.deepEqual(s.cash, before.cash);
  assert.deepEqual(s.ledger_entries, before.ledger_entries);

  const ev = s.events.at(-1);
  assert.equal(ev.kind, 'REVIEW_DECISION');
  assert.equal(ev.actor, root.id);
  assert.equal(ev.data.decision, 'REJECT');
  assert.equal(ev.data.stock_movements.length, 1);

  const chain = inventoryChain(s, manager);
  const pos = chain.positions.find(x => x.id === stock.id);
  assert.equal(pos.status, 'CHAIN_MATCH');
  assert.deepEqual(pos.issues, []);

  // Replay fails closed.
  assert.throws(() => governanceReviewRejectCommit(s, root, {...b, snapshot: p.snapshot}, true), e => e.code === 'REVIEW_BLOCKED');
});

test('CP88 BNB reject succeeds with empty stock_releases and preserves cash, stock, and ledger', () => {
  const {s, row, b} = fixture('BNB');
  const before = structuredClone(s);
  const p = governanceReviewRejectPreview(s, root, b);
  assert(validGovernanceReviewRejectPreview(p, b, 'demo', row));
  assert.deepEqual(p.stock_releases, []);
  const saved = governanceReviewRejectCommit(s, root, {...b, snapshot: p.snapshot}, true);
  assert(validGovernanceReviewRejectReceipt(saved, p));
  assert.equal(saved.physical, 'NOT_RECEIVED');
  assert.deepEqual(s.stock, before.stock);
  assert.deepEqual(s.cash, before.cash);
  assert.deepEqual(s.ledger_entries, before.ledger_entries);
});

test('CP88 negative: self-created tx, TKM, cross-tenant, stale version/hash/revision, and legacy review route fail closed', () => {
  const {s, t, b} = fixture('BNS');
  for (const patch of [
    {expected_revision: 0},
    {expected_version: b.expected_version - 1},
    {expected_hash: 'f'.repeat(64)},
    {reason: '  '},
  ]) {
    assert.throws(() => governanceReviewRejectPreview(s, root, {...b, ...patch}));
  }

  // Self-created transaction cannot be rejected by Super Admin.
  const stored = s.transactions.find(x => x.id === t.id);
  stored.creator = root.id;
  assert.equal(governanceReviewDirectory(s, root).transactions.length, 0);
  assert.throws(() => governanceReviewRejectPreview(s, root, b), e => e.code === 'REVIEW_BLOCKED');
  stored.creator = teller.id;

  // TKM-flagged transaction stays excluded.
  stored.tkm_active = true;
  stored.tkm_indicators = ['SIM-IND'];
  assert.equal(governanceReviewDirectory(s, root).transactions.length, 0);
  stored.tkm_active = false;
  stored.tkm_indicators = [];

  // Cross-tenant excluded.
  stored.tenant = 'demo-b';
  assert.equal(governanceReviewDirectory(s, root).transactions.length, 0);
  stored.tenant = 'demo';

  // Legacy POST transactions/:id/review remains blocked for SuperAdmin.
  assert.throws(() => run(s, root, 'POST', 'transactions/' + t.id + '/review', {expected_version: t.version, decision: 'REJECT', reason: 'bypass'}, {}, 'cp88-deny-legacy'), e => e.status === 403);
});

test('CP88 governance dispatcher enforces fresh MFA and MFA replay protection', () => {
  const {s, b} = fixture('BNS');
  const t2 = createSubmittedTx(s, 'BNB', 'BNB2');
  const password = 'SuperAdminPassword1234!';
  const decodeBase32 = v => {
    const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bits = [...v].map(c => a.indexOf(c).toString(2).padStart(5, '0')).join('');
    return Buffer.from((bits.match(/[01]{8}/g) ?? []).map(b => parseInt(b, 2)));
  };
  delete s.accounts.root;
  s.sessions = {};
  let now = Date.now();
  const staged = stageSuperAdmin(s, {tenant: 'demo', username: 'sa-cp88', name: 'Super Admin CP88', password}, now);
  const secret = decodeBase32(staged.enrollment.secret_base32);
  const nextCode = () => { now += 30000; return totp(secret, Math.floor(now / 30000)); };
  confirmStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, token: staged.token, code: nextCode()}, now);
  activateStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, code: nextCode()}, now);

  const logged = governanceLogin(s, {username: 'sa-cp88', password, mfa_code: nextCode()}, '', now);
  const binding = sessionBinding(logged.token, logged.user);

  const p = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/review-reject-preview', b, now);
  const mfa = nextCode();
  const saved = governanceCommand(s, logged.token, binding, 'PUT', 'permissions/admin/review-reject', {...b, snapshot: p.snapshot, password, mfa_code: mfa}, now);
  assert(validGovernanceReviewRejectReceipt(saved, p));

  const dir2 = governanceCommand(s, logged.token, binding, 'GET', 'permissions/admin/reviews', {}, now);
  const row2 = dir2.transactions.find(x => x.id === t2.id);
  const b2 = {expected_revision: 1, transaction_id: row2.id, expected_version: row2.version, expected_hash: row2.record_hash, reason: 'Reject 2'};
  const p2 = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/review-reject-preview', b2, now);
  const replayed = governanceCommand(s, logged.token, binding, 'PUT', 'permissions/admin/review-reject', {...b2, snapshot: p2.snapshot, password, mfa_code: mfa}, now);
  assert(replayed.error);
  assert.equal(replayed.status, 401);
});

test('CP88 client contract calls dedicated governance endpoints', async () => {
  const calls = [];
  const fetcher = async (path, o) => {
    calls.push([path, o.method, o.headers['x-valora-session-binding']]);
    return Response.json({ok: true});
  };
  for (const a of ['reviewRejectPreview', 'reviewRejectSave']) {
    await governanceRequest(a, 'c'.repeat(64), {}, fetcher);
  }
  assert.deepEqual(calls, [
    ['/api/v1/permissions/admin/review-reject-preview', 'POST', 'c'.repeat(64)],
    ['/api/v1/permissions/admin/review-reject', 'PUT', 'c'.repeat(64)],
  ]);
});
