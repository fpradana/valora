// Exercises the production API dispatcher and reads persistence through another PgStore.
import assert from 'node:assert/strict';
import {randomBytes, randomUUID} from 'node:crypto';
import {dispatch} from '../src/api.mjs';
import {initAuth} from '../src/auth.mjs';
import {totp} from '../src/mfa9985.mjs';
import {pgPermissionRehearsalEnabled} from '../src/permission-pg-config-v20.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {PgStore} from '../src/pg-store.mjs';
import {
  stageSuperAdmin, confirmStagedSuperAdmin, activateStagedSuperAdmin,
} from '../src/super-admin-provision-v20.mjs';

if (!pgPermissionRehearsalEnabled() || process.env.VALORA_CP84_CHILD !== 'ISOLATED_DATABASE_ONLY') {
  throw Error('Disposable PostgreSQL rehearsal only');
}

const fixtures = new PgStore();
const readback = new PgStore();
const username = 'sa-qa-cp84';
const password = randomBytes(24).toString('hex');
const origin = 'http://127.0.0.1:3000';
const branch = 'JKT';
const location = 'L02';
const cases = [];
let now = Date.now();
const realNow = Date.now;
let root;
let rootId;
let secret;
let manager;
const outOfScope = {};
const code = () => totp(secret, Math.floor(now / 30000));
const freshCode = () => {
  now += 30000;
  return code();
};

function decodeBase32(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...value].map(char => alphabet.indexOf(char).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/[01]{8}/g) ?? []).map(byte => parseInt(byte, 2)));
}

async function request(method, path, session, body, expected = 200, expectedCode) {
  const response = await dispatch(new Request(origin + '/api/v1/' + path, {
    method,
    headers: {
      host: '127.0.0.1:3000',
      origin,
      'content-type': 'application/json',
      'idempotency-key': randomUUID(),
      ...(session ? {cookie: session.cookie, 'x-valora-session-binding': session.binding} : {}),
    },
    ...(body === undefined ? {} : {body: JSON.stringify(body)}),
  }));
  const data = await response.json();
  assert.equal(response.status, expected, method + ' ' + path + ' returned ' + (data.code ?? response.status));
  if (expectedCode) assert.equal(data.code, expectedCode);
  if (data.session_binding && response.headers.has('set-cookie')) {
    assert.match(data.session_binding, /^[a-f0-9]{64}$/);
    return {
      cookie: response.headers.get('set-cookie').split(';')[0],
      binding: data.session_binding,
    };
  }
  return data;
}

async function check(name, test) {
  try {
    await test();
    cases.push({name, status: 'PASS'});
  } catch (error) {
    const frames = [...(error.stack ?? '').matchAll(/qa-pg-bank-cases84\.mjs:(\d+:\d+)/g)];
    const source_line = frames.find(frame => Number(frame[1].split(':')[0]) >= 130)?.[1]
      ?? frames[0]?.[1] ?? null;
    cases.push({name, status: 'FAIL', error_type: error.name, source_line,
      ...(error.code === 'ERR_ASSERTION' && Number.isInteger(error.actual)
        && Number.isInteger(error.expected) ? {actual: error.actual, expected: error.expected} : {})});
    throw error;
  }
}

const get = (path, session = root) => request('GET', path, session);

async function operator(action, expected = 200, expectedCode) {
  const directory = await get('permissions/admin/operator');
  const target = directory.locations.find(row => row.branch === branch && row.location === location);
  assert(target);
  const body = {
    expected_revision: directory.revision,
    expected_version: directory.assignment.version,
    action,
    branch: action === 'RELEASE' ? null : branch,
    location: action === 'RELEASE' ? null : location,
    actual_idr: ['OPEN', 'CLOSE'].includes(action) ? target.amount : null,
    reason: 'CP84 BANK QA',
  };
  const preview = await request('POST', 'permissions/admin/operator-preview', root, body, expected, expectedCode);
  if (expected !== 200) return preview;
  return request('PUT', 'permissions/admin/operator', root, {
    ...body, snapshot: preview.snapshot, password, mfa_code: freshCode(),
  });
}

async function makerBody(action, row = null, details = null) {
  const directory = await get('permissions/admin/maker');
  return {
    expected_revision: directory.revision, expected_context_version: directory.assignment.version,
    action, transaction_id: row?.id ?? null, expected_version: row?.version ?? null,
    details, reason: 'CP84 BANK QA',
  };
}

const previewMaker = (body, status, reason) =>
  request('POST', 'permissions/admin/maker-preview', root, body, status, reason);

async function commitMaker(body) {
  const preview = await previewMaker(body);
  return (await request('PUT', 'permissions/admin/maker', root, {
    ...body, snapshot: preview.snapshot, password, mfa_code: freshCode(),
  })).transaction;
}

const snapshot = () => readback.execute(s => ({
  cash: s.cash, stock: s.stock, ledger: s.ledger_entries, transactions: s.transactions, shifts: s.shifts,
  evidence: s.events.filter(event => event.transaction_id),
}));
const settlement = (s, id) => s.events.find(event => event.transaction_id === id && event.kind === 'SETTLEMENT_RECORDED');

Date.now = () => now;
try {
  await check('Synthetic policy, scoped identities and MFA provisioning', async () => {
    await fixtures.execute(s => {
      initAuth(s);
      stagePermissionPolicy(s, 'demo');
      stagePermissionPolicy(s, 'demo-b');
      s.org_branches.push({id: 'demo-BDG', tenant: 'demo', branch: 'BDG', name: 'Synthetic QA branch', active: true});
      const template = s.accounts['manager-01'];
      const restricted = {
        'qa-bank-tenant': {tenant: 'demo-b'},
        'qa-bank-branch': {branch: 'BDG'},
        'qa-bank-location': {location: 'L01'},
      };
      for (const [id, scope] of Object.entries(restricted)) {
        s.accounts[id] = {...template, ...scope, id, username: id};
      }
      const staged = stageSuperAdmin(s, {tenant: 'demo', username, name: 'CP84 BANK QA', password}, now);
      rootId = staged.id;
      secret = decodeBase32(staged.enrollment.secret_base32);
      const creds = {id: rootId, tenant: 'demo', password};
      assert(confirmStagedSuperAdmin(s, {...creds, token: staged.token, code: code()}, now).ok);
      const activationCode = freshCode();
      assert(activateStagedSuperAdmin(s, {...creds, code: activationCode}, now).ok);
    }, true);
    const login = username => request('POST', 'auth/login', null, {
      username, password: process.env.VALORA_DEMO_PASSWORD,
    });
    manager = await login('manager-01');
    for (const scope of ['tenant', 'branch', 'location']) {
      outOfScope[scope] = await login('qa-bank-' + scope);
    }
    outOfScope.admin = await login('admin-01');
  });

  for (const direction of ['BNS', 'BNB']) {
    let row;
    let shiftId;
    let amount;
    let initial;
    let paid;
    let handover;
    let proof;

    await check(direction + ' own shift and independent transaction approval', async () => {
      root = await request('POST', 'permissions/admin/login', null, {
        username, password, mfa_code: freshCode(),
      });
      initial = await snapshot();
      await operator('ASSIGN');
      const opened = await operator('OPEN');
      shiftId = opened.shift.id;
      assert.equal(opened.shift.operator, rootId);
      row = await commitMaker(await makerBody('CREATE', null, {
        direction, customer_id: 'demo-c1', rate_id: 'demo-USD-100-A', pieces: '1',
        method: 'BANK', source_funds: 'Synthetic QA', purpose: 'Synthetic QA',
      }));
      row = await commitMaker(await makerBody('SUBMIT', row));
      const approval = {expected_version: row.version, decision: 'APPROVE', reason: 'Independent BANK QA'};
      const path = 'transactions/' + row.id + '/review';
      await request('POST', path, outOfScope.admin, approval, 403, 'RBAC_REHEARSAL_DENIED');
      row = await request('POST', path, manager, approval);
      assert.equal(row.review, 'APPROVED');
      amount = row.total_idr;
      assert(BigInt(amount) > 0n);
    });

    await check(direction + ' exact BANK clearing, stale context and settlement replay', async () => {
      const reference = 'SIM-BANK:CP84-' + direction;
      const body = await makerBody('SETTLE', row, {
        evidence: reference, cash_received_idr: null, change_idr: null,
      });
      const before = await snapshot();
      for (const patch of [{evidence: 'bank-reference'}, {cash_received_idr: '0'}, {change_idr: '0'}]) {
        await previewMaker({...body, details: {...body.details, ...patch}}, 422, 'INVALID_FIELD');
      }
      const preview = await previewMaker(body);
      assert.equal(preview.impact.cash_before, preview.impact.cash_after);
      const payload = {...body, snapshot: preview.snapshot, password};
      const maker = 'permissions/admin/maker';
      await request('PUT', maker, root, {...payload, mfa_code: code()}, 401, 'MFA_INVALID');
      const fresh = freshCode();
      await request('PUT', maker, root, {...payload, mfa_code: fresh,
        expected_context_version: body.expected_context_version - 1}, 409, 'STALE_VERSION');
      assert.deepEqual(await snapshot(), before);
      paid = (await request('PUT', maker, root, {...payload, mfa_code: fresh})).transaction;
      assert.equal(paid.payment, 'VERIFIED');
      await request('PUT', maker, root, {...payload, mfa_code: freshCode()}, 409, 'STALE_VERSION');
      const after = await snapshot();
      assert.deepEqual(after.cash, initial.cash);
      assert.deepEqual(after.stock, before.stock);
      const pay = settlement({events: after.evidence}, row.id);
      assert(pay);
      assert.equal(pay.actor, rootId);
      const approval = after.evidence.filter(e => e.transaction_id === row.id && e.kind === 'REVIEW_DECISION');
      assert.equal(approval.length, 1);
      assert.equal(approval[0].actor, 'manager-01');
      assert.equal(approval[0].data.decision, 'APPROVE');
      assert.equal(pay.data.method, 'BANK');
      assert.equal(pay.data.amount_idr, amount);
      assert.equal(pay.data.evidence, reference);
      assert.equal(pay.data.cash_received_idr, null);
      assert.equal(pay.data.change_idr, null);
      assert(!Object.hasOwn(pay.data, 'cash_balance'));
      const entries = after.ledger.filter(entry => entry.transaction_id === row.id || entry.event_id === pay.id);
      assert.equal(after.ledger.length, before.ledger.length + 1);
      assert.equal(entries.length, 1);
      const [entry] = entries;
      assert.deepEqual(
        {tenant: entry.tenant, branch: entry.branch, location: entry.location, transaction: entry.transaction_id,
          event: entry.event_id, at: entry.at, kind: entry.kind, policy: entry.policy},
        {tenant: 'demo', branch, location, transaction: row.id, event: pay.id, at: pay.at,
          kind: 'SETTLEMENT_RECORDED', policy: 'SIMULATION_CLEARING_ONLY'},
      );
      const accounts = direction === 'BNS' ? ['BANK_CLEARING', 'FX_SETTLEMENT_CLEARING']
        : ['FX_SETTLEMENT_CLEARING', 'BANK_CLEARING'];
      assert.deepEqual(entry.lines, [
        {account: accounts[0], debit: amount, credit: '0'},
        {account: accounts[1], debit: '0', credit: amount},
      ]);
    });

    await check(direction + ' physical handover rejects corrupt clearing evidence', async () => {
      const body = await makerBody('HANDOVER', paid, {evidence: 'CP84 synthetic handover'});
      const changeClearingAccount = (account) => fixtures.execute(s => {
        const entry = s.ledger_entries.find(entry => entry.transaction_id === row.id);
        entry.lines[direction === 'BNS' ? 0 : 1].account = account;
      }, true);
      await changeClearingAccount('CASH_PHYSICAL');
      try {
        const corrupted = await snapshot();
        await previewMaker(body, 409, 'PAYMENT_BLOCKED');
        assert.deepEqual(await snapshot(), corrupted);
      } finally {
        await changeClearingAccount('BANK_CLEARING');
      }
      const before = await snapshot();
      handover = await commitMaker(body);
      assert.equal(handover.workflow, 'FINANCIAL_REVIEW');
      assert.equal(handover.physical, 'HANDED_OVER');
      const after = await snapshot();
      assert.deepEqual(after.cash, initial.cash);
      assert.deepEqual(after.ledger, before.ledger);
      const t = after.transactions.find(t => t.id === row.id);
      assert.equal(t.journal, 'PENDING_POLICY');
      const position = initial.stock.find(s => s.tenant === 'demo' && s.branch === branch
        && s.location === location && s.rate_id === t.lines[0].rate_id);
      assert(position);
      const delta = direction === 'BNS' ? -1n : 1n;
      assert.deepEqual(after.stock, initial.stock.map(s => s.id === position.id
        ? {...s, physical: String(BigInt(s.physical) + delta)} : s));
      const hand = after.evidence.find(e => e.transaction_id === row.id && e.kind === 'PHYSICAL_RECORDED');
      assert.equal(hand.actor, rootId);
      assert.equal(hand.data.direction, direction);
    });

    await check(direction + ' independent acknowledgment, scope, invalid evidence and replay', async () => {
      const directoryPath = 'accounting/operational-reviews';
      const directory = await get(directoryPath, manager);
      proof = directory.rows.find(t => t.id === row.id);
      assert(directory.can_review && proof);
      assert.equal(proof.method, 'BANK');
      assert.equal(proof.cash_delta, '0');
      assert.equal(proof.stock_delta, direction === 'BNS' ? '-1' : '1');
      const body = {expected_revision: directory.revision, expected_version: proof.version,
        fingerprint: proof.fingerprint, reason: 'Independent BANK QA', evidence: 'Synthetic proof inspected'};
      const path = 'transactions/' + row.id + '/operational-review';
      await operator('CLOSE', 409, 'ACTIVE_WORK');
      await operator('RELEASE', 409, 'ACTIVE_WORK');
      const before = await snapshot();
      for (const scope of ['tenant', 'branch', 'location']) {
        const session = outOfScope[scope];
        assert.deepEqual((await get(directoryPath, session)).rows, [], scope);
        await request('POST', path, session, body, 403, 'RBAC_REHEARSAL_DENIED');
      }
      await request('GET', directoryPath, outOfScope.admin, undefined, 403, 'RBAC_REHEARSAL_DENIED');
      await request('POST', path, outOfScope.admin, body, 403, 'RBAC_REHEARSAL_DENIED');
      await request('POST', path, root, body, 401, 'SESSION_EXPIRED');
      await request('POST', path, manager, {...body, fingerprint: '0'.repeat(64)}, 409, 'STALE_VERSION');
      assert.deepEqual(await snapshot(), before);

      const setEvidence = evidence => fixtures.execute(s => {settlement(s, row.id).data.evidence = evidence;}, true);
      const original = before.evidence.find(e => e.transaction_id === row.id && e.kind === 'SETTLEMENT_RECORDED');
      await setEvidence('invalid bank evidence');
      try {
        assert.deepEqual((await get(directoryPath, manager)).rows, []);
        await request('POST', path, manager, body, 409, 'OPERATIONAL_REVIEW_BLOCKED');
        await operator('CLOSE', 409, 'ACTIVE_WORK');
      } finally {
        await setEvidence(original.data.evidence);
      }
      assert.deepEqual(await snapshot(), before);
      const acknowledgment = await request('POST', path, manager, body);
      assert.equal(acknowledgment.operational_review, 'ACKNOWLEDGED');
      assert.equal(acknowledgment.journal, 'PENDING_POLICY');
      // request() supplies a new idempotency key, so this exercises domain replay.
      await request('POST', path, manager, body, 409, 'OPERATIONAL_REVIEW_BLOCKED');
      const after = await snapshot();
      const events = after.evidence.filter(e => e.transaction_id === row.id
        && e.kind === 'SUPER_ADMIN_OPERATIONAL_RECONCILED');
      assert.equal(events.length, 1);
      assert.equal(events[0].id, acknowledgment.id);
      assert.equal(events[0].actor, 'manager-01');
      assert.equal(events[0].data.fingerprint, proof.fingerprint);
      assert.deepEqual({...after, evidence: after.evidence.filter(e => e.id !== acknowledgment.id)}, before);
    });

    await check(direction + ' shift closes and assignment releases with zero cash movement', async () => {
      const closed = await operator('CLOSE');
      assert.equal(closed.shift.id, shiftId);
      assert.equal(closed.shift.status, 'CLOSED');
      const released = await operator('RELEASE');
      assert.equal(released.assignment.branch, null);
      assert.equal(released.assignment.location, null);
      await readback.execute(s => {
        const shift = s.shifts.find(shift => shift.id === shiftId);
        assert.equal(shift.status, 'CLOSED');
        assert.equal(shift.operator, rootId);
        assert.equal(shift.closing_idr, shift.opening_idr);
        const account = s.accounts[rootId];
        assert.deepEqual(account.operator_assignment, released.assignment);
        assert.equal(account.branch, null);
        assert.equal(account.location, null);
        assert.deepEqual(s.cash, initial.cash);
        assert.equal(s.ledger_entries.length, initial.ledger.length + 1);
        assert.equal(s.transactions.find(t => t.id === row.id).journal, 'PENDING_POLICY');
        assert.equal(s.cash_movements.length, 0);
      });
      assert.equal((await readback.integrity()).status, 'PASS');
    });
  }
} catch {
  process.exitCode = 1;
} finally {
  Date.now = realNow;
  await Promise.all([fixtures.close(), readback.close()]);
  console.log(JSON.stringify({cases}));
}
