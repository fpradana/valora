import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes, scryptSync} from 'node:crypto';
import {
  seed, run, governanceCustomerDirectory, governanceCustomerRegisterDirectory,
  governanceCustomerRegisterPreview, governanceCustomerRegisterCommit,
} from '../src/domain.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {governanceLogin, governanceCommand} from '../src/permission-governance-v20.mjs';
import {sessionBinding} from '../src/session-binding9968.mjs';
import {totp} from '../src/mfa9985.mjs';
import {stageSuperAdmin, confirmStagedSuperAdmin, activateStagedSuperAdmin} from '../src/super-admin-provision-v20.mjs';
import {
  validGovernanceCustomerRegisterOptions, validGovernanceCustomerRegisterPreview,
  validGovernanceCustomerRegisterReceipt, governanceRequest,
} from '../src/permission-governance-client-v20.mjs';

const root = {id: 'root', tenant: 'demo', role: 'SuperAdmin', active: true, governance_enabled: true, branch: null, location: null};
process.env.VALORA_RBAC_REHEARSAL = '1';
process.env.VALORA_SUPER_ADMIN_REHEARSAL = '1';
process.env.VALORA_MFA_KEY_HEX = '11'.repeat(32);
delete process.env.DATABASE_URL;

function fixture() {
  const s = seed();
  stagePermissionPolicy(s, 'demo');
  s.org_branches.push(
    {id: 'demo-BDG', tenant: 'demo', branch: 'BDG', name: 'Bandung', active: true},
    {id: 'demo-OLD', tenant: 'demo', branch: 'OLD', name: 'Nonaktif', active: false},
    {id: 'demo-b-SBY', tenant: 'demo-b', branch: 'SBY', name: 'Surabaya B', active: true},
  );
  s.accounts = {root: {...root}};
  const d = governanceCustomerRegisterDirectory(s, root);
  const b = {expected_revision: 1, branch: 'BDG', label: 'Nasabah Baru CP86', type: 'Perorangan', reason: 'Registrasi sintetis cabang BDG'};
  return {s, d, b};
}

test('CP86 directory exposes active tenant branches only and preview is nonmutating', () => {
  const {s, d, b} = fixture();
  assert(validGovernanceCustomerRegisterOptions(d, 'demo', 1));
  assert.deepEqual(d.branches.map(x => x.branch), ['JKT', 'BDG']);
  assert(d.types.includes('Perorangan'));
  const before = structuredClone(s);
  const p = governanceCustomerRegisterPreview(s, root, b);
  assert(validGovernanceCustomerRegisterPreview(p, b, 'demo'));
  assert.deepEqual(s, before);
});

test('CP86 commit generates unique CIF, writes canonical audit, preserves financial state, and blocks snapshot replay', () => {
  const {s, b} = fixture();
  const before = structuredClone(s);
  const p = governanceCustomerRegisterPreview(s, root, b);
  assert.throws(() => governanceCustomerRegisterCommit(s, root, {...b, snapshot: p.snapshot}, false), e => e.code === 'REAUTH_REQUIRED');
  assert.throws(() => governanceCustomerRegisterCommit(s, root, {...b, snapshot: '0'.repeat(64)}, true), e => e.code === 'CUSTOMER_REGISTER_PREVIEW_CONFLICT');
  assert.deepEqual(s, before);

  const saved = governanceCustomerRegisterCommit(s, root, {...b, snapshot: p.snapshot}, true);
  assert(validGovernanceCustomerRegisterReceipt(saved, p));
  assert.equal(saved.customer.branch, 'BDG');
  assert.equal(saved.customer.label, b.label);
  assert.equal(saved.customer.type, b.type);
  assert.match(saved.customer.cif, /^CIF-DEMO-[A-Z0-9-]+$/);
  assert(!Object.hasOwn(saved.customer, 'identity'));

  // Preserves cash, stock, transactions, ledger, and all existing customers.
  for (const k of ['cash', 'stock', 'transactions', 'ledger_entries', 'rates']) {
    assert.deepEqual(s[k], before[k], k);
  }
  assert.equal(s.customers.length, before.customers.length + 1);
  const stored = s.customers.find(c => c.id === saved.customer.id);
  assert.equal(stored.synthetic, true);
  assert.equal(stored.tenant, 'demo');
  assert.equal(stored.branch, 'BDG');
  assert.equal(s.customers.filter(c => c.tenant === 'demo' && c.cif === stored.cif).length, 1);

  // Canonical actor audit recorded.
  const ev = s.events.at(-1);
  assert.equal(ev.kind, 'CUSTOMER_REGISTERED');
  assert.equal(ev.actor, root.id);
  assert.equal(ev.tenant, 'demo');
  assert.equal(ev.branch, 'BDG');
  assert.equal(ev.data.cif, stored.cif);

  // Replaying the same snapshot fails closed because tenant customer state changed.
  assert.throws(() => governanceCustomerRegisterCommit(s, root, {...b, snapshot: p.snapshot}, true), e => e.code === 'CUSTOMER_REGISTER_PREVIEW_CONFLICT');

  // Newly registered customer appears in governance customer directory.
  const list = governanceCustomerDirectory(s, root);
  assert(list.customers.some(c => c.id === saved.customer.id && c.cif === saved.customer.cif));
});

test('CP86 negative: cross-tenant, inactive/duplicate branch, stale revision, invalid fields and legacy role bypass fail closed', () => {
  const {s, b} = fixture();
  for (const patch of [
    {expected_revision: 0},
    {branch: 'OLD'},
    {branch: 'SBY'},
    {branch: ''},
    {label: ''},
    {label: 'x'.repeat(81)},
    {type: 'InvalidType'},
    {reason: '   '},
  ]) {
    assert.throws(() => governanceCustomerRegisterPreview(s, root, {...b, ...patch}));
  }

  // Ordinary POST customers remains blocked for SuperAdmin.
  assert.throws(() => run(s, root, 'POST', 'customers', {label: 'Bypass', type: 'Perorangan', synthetic: true}, {}, 'cp86-bypass-1'), e => e.status === 403);

  // Duplicate branch configuration fails closed.
  s.org_branches.push({id: 'demo-BDG-dup', tenant: 'demo', branch: 'BDG', name: 'Dup', active: true});
  assert.throws(() => governanceCustomerRegisterDirectory(s, root), e => e.code === 'BRANCH_CONFLICT');
});

test('CP86 governance dispatcher enforces exact fields, fresh MFA, and MFA replay protection', () => {
  const s = seed();
  stagePermissionPolicy(s, 'demo');
  const password = 'SuperAdminPassword1234!';
  const decodeBase32 = v => {
    const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bits = [...v].map(c => a.indexOf(c).toString(2).padStart(5, '0')).join('');
    return Buffer.from((bits.match(/[01]{8}/g) ?? []).map(b => parseInt(b, 2)));
  };
  s.accounts = {};
  s.sessions = {};
  let now = Date.now();
  const staged = stageSuperAdmin(s, {tenant: 'demo', username: 'sa-cp86', name: 'Super Admin CP86', password}, now);
  const secret = decodeBase32(staged.enrollment.secret_base32);
  const nextCode = () => { now += 30000; return totp(secret, Math.floor(now / 30000)); };
  confirmStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, token: staged.token, code: nextCode()}, now);
  activateStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, code: nextCode()}, now);

  const logged = governanceLogin(s, {username: 'sa-cp86', password, mfa_code: nextCode()}, '', now);
  assert(logged.token);
  const binding = sessionBinding(logged.token, logged.user);

  const opts = governanceCommand(s, logged.token, binding, 'GET', 'permissions/admin/customer-register', {}, now);
  assert(validGovernanceCustomerRegisterOptions(opts, 'demo', 1));

  const req = {expected_revision: 1, branch: 'JKT', label: 'Nasabah HTTP CP86', type: 'Badan usaha', reason: 'QA HTTP CP86'};
  // Extra field rejected.
  assert.throws(() => governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/customer-register-preview', {...req, cif: 'CIF-FAKE'}, now), e => e.code === 'INVALID_FIELD');

  const p = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/customer-register-preview', req, now);
  assert(validGovernanceCustomerRegisterPreview(p, req, 'demo'));

  const mfa = nextCode();
  const saved = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/customer-register', {...req, snapshot: p.snapshot, password, mfa_code: mfa}, now);
  assert(validGovernanceCustomerRegisterReceipt(saved, p));

  // Fresh preview + reused MFA code denied.
  const p2 = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/customer-register-preview', {...req, label: 'Nasabah Kedua'}, now);
  const replayed = governanceCommand(s, logged.token, binding, 'POST', 'permissions/admin/customer-register', {...req, label: 'Nasabah Kedua', snapshot: p2.snapshot, password, mfa_code: mfa}, now);
  assert(replayed.error);
  assert.equal(replayed.status, 401);
});

test('CP86 client contract calls dedicated governance endpoints', async () => {
  const calls = [];
  const fetcher = async (path, o) => {
    calls.push([path, o.method, o.headers['x-valora-session-binding']]);
    return Response.json({ok: true});
  };
  for (const a of ['customerRegisterOptions', 'customerRegisterPreview', 'customerRegisterSave']) {
    await governanceRequest(a, 'a'.repeat(64), {}, fetcher);
  }
  assert.deepEqual(calls, [
    ['/api/v1/permissions/admin/customer-register', 'GET', 'a'.repeat(64)],
    ['/api/v1/permissions/admin/customer-register-preview', 'POST', 'a'.repeat(64)],
    ['/api/v1/permissions/admin/customer-register', 'POST', 'a'.repeat(64)],
  ]);
});
