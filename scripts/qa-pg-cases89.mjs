// Exercises the production API dispatcher on PostgreSQL and reads persistence through an independent PgStore.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {randomBytes, randomUUID} from 'node:crypto';
import {dispatch} from '../src/api.mjs';
import {initAuth,createSession} from '../src/auth.mjs';
import {stageCashMovementRequest,previewCashMovementDecision,decideCashMovementRequest} from '../src/finance.mjs';
import {inventoryChain} from '../src/stock-chain9964.mjs';
import {totp,startMfa,confirmMfa} from '../src/mfa9985.mjs';
import {pgPermissionRehearsalEnabled} from '../src/permission-pg-config-v20.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {PgStore} from '../src/pg-store.mjs';
import {
  stageSuperAdmin, confirmStagedSuperAdmin, activateStagedSuperAdmin,
} from '../src/super-admin-provision-v20.mjs';

if (!pgPermissionRehearsalEnabled() || process.env.VALORA_CP89_CHILD !== 'ISOLATED_DATABASE_ONLY') {
  throw Error('Disposable PostgreSQL rehearsal only');
}

const fixtures = new PgStore();
const readback = new PgStore();
const username = 'sa-qa-cp89';
const password = randomBytes(24).toString('hex');
const origin = 'http://127.0.0.1:3000';
const cases = [];
let now = Date.now();
const realNow = Date.now;
let root;
let rootId;
let secret;
let manager;
let teller;
let lastUsedMfa;
let registeredCustomer;
let receivedTransferId;
let rejectedBnsId;

const code = () => totp(secret, Math.floor(now / 30000));
const freshCode = () => {
  now += 30000;
  lastUsedMfa = code();
  return lastUsedMfa;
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

async function check(name, fn) {
  try {
    await fn();
    cases.push({name, status: 'PASS'});
  } catch (error) {
    const frames = [...(error.stack ?? '').matchAll(/qa-pg-cases89\.mjs:(\d+:\d+)/g)];
    cases.push({name, status: 'FAIL', error_type: error.name, source_line: frames[0]?.[1] ?? null, detail: String(error.message ?? '').split('\n')[0].slice(0, 120)});
    throw error;
  }
}

async function submitTellerTx(direction) {
  const rates = await request('GET', 'rates', teller);
  const rate = rates.find(r => r.currency === 'USD' && r.face === '100' && r.grade === 'A');
  assert(rate);
  let t = await request('POST', 'transactions', teller, {direction});
  t = await request('PATCH', 'transactions/' + t.id + '/customer', teller, {expected_version: t.version, customer_id: 'demo-c1', representation: 'SELF'});
  t = await request('PUT', 'transactions/' + t.id + '/lines', teller, {expected_version: t.version, lines: [{rate_id: rate.id, pieces: '3'}]});
  t = await request('PUT', 'transactions/' + t.id + '/payment-plan', teller, {expected_version: t.version, legs: [{method: 'CASH', allocated_idr: t.total_idr}]});
  t = await request('PATCH', 'transactions/' + t.id + '/info', teller, {expected_version: t.version, source_funds: 'Gaji sintetis', purpose: 'Perjalanan sintetis', scenario: 'REVIEW', synthetic: true, complete: true});
  t = await request('POST', 'transactions/' + t.id + '/submit', teller, {expected_version: t.version, confirmed_total_idr: t.total_idr});
  return t;
}

Date.now = () => now;
try {
  await check('fixture-and-governance-login', async () => {
    await fixtures.execute(s => {
      initAuth(s);
      stagePermissionPolicy(s, 'demo');
      s.org_branches.push(
        {id: 'demo-BDG', tenant: 'demo', branch: 'BDG', name: 'Bandung', active: true},
        {id: 'demo-OLD', tenant: 'demo', branch: 'OLD', name: 'Nonaktif', active: false},
        {id: 'demo-b-SBY', tenant: 'demo-b', branch: 'SBY', name: 'Surabaya B', active: true},
      );
      const staged = stageSuperAdmin(s, {tenant: 'demo', username, name: 'Super Admin CP89', password}, now);
      rootId = staged.id;
      secret = decodeBase32(staged.enrollment.secret_base32);
      confirmStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, token: staged.token, code: freshCode()}, now);
      activateStagedSuperAdmin(s, {id: staged.id, tenant: 'demo', password, code: freshCode()}, now);
    }, true);
    root = await request('POST', 'permissions/admin/login', null, {username, password, mfa_code: freshCode()});
    manager = await request('POST', 'auth/login', null, {username: 'manager-01', password: process.env.VALORA_DEMO_PASSWORD});
    teller = await request('POST', 'auth/login', null, {username: 'teller-01', password: process.env.VALORA_DEMO_PASSWORD});
    await request('POST', 'shifts/open', teller, {branch: 'JKT', location: 'L01', actual_idr: '85000000'});
  });

  await check('cp86-customer-register-persist', async () => {
    const before = await readback.execute(s => ({
      cash: structuredClone(s.cash), stock: structuredClone(s.stock),
      transactions: structuredClone(s.transactions), ledger: structuredClone(s.ledger_entries),
    }));
    const opts = await request('GET', 'permissions/admin/customer-register', root);
    assert.deepEqual(opts.branches.map(b => b.branch), ['JKT', 'BDG']);
    const req = {expected_revision: opts.revision, branch: 'BDG', label: 'Nasabah PG CP86', type: 'Perorangan', reason: 'PG persistence CP86'};
    const preview = await request('POST', 'permissions/admin/customer-register-preview', root, req);
    const consumedMfa = freshCode();
    const saved = await request('POST', 'permissions/admin/customer-register', root, {
      ...req, snapshot: preview.snapshot, password, mfa_code: consumedMfa,
    });
    assert.equal(saved.ok, true);
    assert.match(saved.customer.cif, /^CIF-DEMO-[A-Z0-9-]+$/);
    registeredCustomer = {req, preview, customer: saved.customer, consumedMfa};

    const persisted = await readback.execute(s => ({
      customer: s.customers.find(c => c.id === saved.customer.id),
      event: s.events.find(e => e.kind === 'CUSTOMER_REGISTERED' && e.data?.customer_id === saved.customer.id),
      cash: s.cash, stock: s.stock, transactions: s.transactions, ledger: s.ledger_entries,
    }));
    assert.equal(persisted.customer?.cif, saved.customer.cif);
    assert.equal(persisted.customer?.branch, 'BDG');
    assert.equal(persisted.customer?.synthetic, true);
    assert.equal(persisted.event?.actor, rootId);
    assert.deepEqual(persisted.cash, before.cash);
    assert.deepEqual(persisted.stock, before.stock);
    assert.deepEqual(persisted.transactions, before.transactions);
    assert.deepEqual(persisted.ledger, before.ledger);
  });

  await check('cp86-negative-isolation-stale-replay', async () => {
    const {req, preview, consumedMfa} = registeredCustomer;
    await request('POST', 'permissions/admin/customer-register-preview', root, {...req, branch: 'OLD'}, 422, 'INVALID_BRANCH');
    await request('POST', 'permissions/admin/customer-register-preview', root, {...req, branch: 'SBY'}, 422, 'INVALID_BRANCH');
    await request('POST', 'permissions/admin/customer-register-preview', root, {...req, expected_revision: 0}, 409, 'PERMISSION_REVISION_CONFLICT');
    await request('POST', 'permissions/admin/customer-register', root, {
      ...req, snapshot: preview.snapshot, password, mfa_code: freshCode(),
    }, 409, 'CUSTOMER_REGISTER_PREVIEW_CONFLICT');
    const p2 = await request('POST', 'permissions/admin/customer-register-preview', root, {...req, label: 'Nasabah Replay'});
    await request('POST', 'permissions/admin/customer-register', root, {
      ...req, label: 'Nasabah Replay', snapshot: p2.snapshot, password, mfa_code: consumedMfa,
    }, 401);
    await request('POST', 'customers', root, {label: 'Bypass', type: 'Perorangan', synthetic: true}, 401);
  });

  await check('cp87-stock-transfer-receive-persist', async () => {
    const stockRows = await request('GET', 'stock', manager);
    const src = stockRows.find(r => r.branch === 'JKT' && r.location === 'L01' && r.currency === 'USD' && r.face === '100');
    const tr = await request('POST', 'stock/transfers', manager, {
      stock_id: src.id, to_location: 'L02', pieces: '5',
      expected_physical: src.physical, reason: 'PG transfer CP87', evidence: 'DEMO-TRF-PG87',
    });
    const before = await readback.execute(s => ({cash: structuredClone(s.cash), ledger: structuredClone(s.ledger_entries)}));
    const dir = await request('GET', 'permissions/admin/stock-transfers', root);
    const row = dir.transfers.find(t => t.id === tr.id);
    assert(row);
    const req = {expected_revision: dir.revision, transfer_id: row.id, expected_hash: row.record_hash, evidence: 'DEMO-RCV-PG87', reason: 'PG receive CP87'};
    const preview = await request('POST', 'permissions/admin/stock-transfer-preview', root, req);
    assert.equal(preview.stock_after.physical, '29');
    const saved = await request('PUT', 'permissions/admin/stock-transfer-receive', root, {
      ...req, snapshot: preview.snapshot, password, mfa_code: freshCode(),
    });
    assert.equal(saved.transfer.status, 'RECEIVED');
    assert.equal(saved.transfer.receiver, rootId);
    receivedTransferId = tr.id;

    const persisted = await readback.execute(s => ({
      transfer: s.stock_transfers.find(x => x.id === tr.id),
      dst: s.stock.find(x => x.id === tr.target_stock_id),
      ev: s.events.find(e => e.kind === 'SUPER_ADMIN_STOCK_TRANSFER_RECEIVED' && e.data?.transfer_id === tr.id),
      chain: inventoryChain(s, {id: 'manager-01', role: 'Manager', tenant: 'demo', branch: 'JKT'}),
      cash: s.cash, ledger: s.ledger_entries,
    }));
    assert.equal(persisted.transfer.status, 'RECEIVED');
    assert.equal(persisted.transfer.receiver, rootId);
    assert.equal(persisted.dst.physical, '29');
    assert.equal(persisted.ev?.actor, rootId);
    assert.equal(persisted.chain.transfers.find(x => x.id === tr.id).status, 'CHAIN_MATCH');
    assert.deepEqual(persisted.cash, before.cash);
    assert.deepEqual(persisted.ledger, before.ledger);
  });

  await check('cp87-negative-self-approval-stale-replay-and-ceilings', async () => {
    await request('POST', 'permissions/admin/stock-transfer-preview', root, {
      expected_revision: 1, transfer_id: receivedTransferId, expected_hash: '0'.repeat(64),
      evidence: 'DEMO', reason: 'Replay',
    }, 409, 'TRANSFER_BLOCKED');
    await request('POST', 'cash/movements', root, {
      branch: 'JKT', location: 'L01', direction: 'DEPOSIT', amount_idr: '1000',
      expected_idr: '85000000', reason: 'deny', evidence: 'deny',
    }, 401);
  });

  await check('cp88-bns-review-reject-persist', async () => {
    const t = await submitTellerTx('BNS');
    const before = await readback.execute(s => ({cash: structuredClone(s.cash), ledger: structuredClone(s.ledger_entries)}));
    const dir = await request('GET', 'permissions/admin/reviews', root);
    const row = dir.transactions.find(x => x.id === t.id);
    assert(row);
    const req = {expected_revision: dir.revision, transaction_id: row.id, expected_version: row.version, expected_hash: row.record_hash, reason: 'PG BNS reject CP88'};
    const preview = await request('POST', 'permissions/admin/review-reject-preview', root, req);
    assert.equal(preview.stock_releases.length, 1);
    assert.equal(preview.stock_releases[0].reserved_after, '0');
    const saved = await request('PUT', 'permissions/admin/review-reject', root, {
      ...req, snapshot: preview.snapshot, password, mfa_code: freshCode(),
    });
    assert.equal(saved.workflow, 'REJECTED');
    assert.equal(saved.review, 'REJECTED');
    assert.equal(saved.physical, 'RELEASED');
    rejectedBnsId = t.id;

    const persisted = await readback.execute(s => ({
      tx: s.transactions.find(x => x.id === t.id),
      stock: s.stock.find(x => x.id === preview.stock_releases[0].stock_id),
      ev: s.events.find(e => e.transaction_id === t.id && e.kind === 'REVIEW_DECISION'),
      chain: inventoryChain(s, {id: 'manager-01', role: 'Manager', tenant: 'demo', branch: 'JKT'}),
      cash: s.cash, ledger: s.ledger_entries,
    }));
    assert.equal(persisted.tx.workflow, 'REJECTED');
    assert.equal(persisted.stock.reserved, '0');
    assert.equal(persisted.ev?.actor, rootId);
    assert.equal(persisted.ev?.data?.decision, 'REJECT');
    assert.equal(persisted.chain.positions.find(p => p.id === persisted.stock.id).status, 'CHAIN_MATCH');
    assert.deepEqual(persisted.cash, before.cash);
    assert.deepEqual(persisted.ledger, before.ledger);
  });

  await check('cp88-bnb-review-reject-persist', async () => {
    const t = await submitTellerTx('BNB');
    const dir = await request('GET', 'permissions/admin/reviews', root);
    const row = dir.transactions.find(x => x.id === t.id);
    assert(row);
    const req = {expected_revision: dir.revision, transaction_id: row.id, expected_version: row.version, expected_hash: row.record_hash, reason: 'PG BNB reject CP88'};
    const preview = await request('POST', 'permissions/admin/review-reject-preview', root, req);
    assert.deepEqual(preview.stock_releases, []);
    const saved = await request('PUT', 'permissions/admin/review-reject', root, {
      ...req, snapshot: preview.snapshot, password, mfa_code: freshCode(),
    });
    assert.equal(saved.workflow, 'REJECTED');
    assert.equal(saved.physical, 'NOT_RECEIVED');

    const persisted = await readback.execute(s => s.transactions.find(x => x.id === t.id));
    assert.equal(persisted.workflow, 'REJECTED');
    assert.equal(persisted.review, 'REJECTED');
  });

  await check('cp88-negative-self-maker-tkm-stale-replay', async () => {
    await request('POST', 'permissions/admin/review-reject-preview', root, {
      expected_revision: 1, transaction_id: rejectedBnsId, expected_version: 6,
      expected_hash: '0'.repeat(64), reason: 'Replay',
    }, 409, 'REVIEW_BLOCKED');
    const t = await submitTellerTx('BNB');
    const dir = await request('GET', 'permissions/admin/reviews', root);
    const row = dir.transactions.find(x => x.id === t.id);
    const req = {expected_revision: dir.revision, transaction_id: row.id, expected_version: row.version, expected_hash: row.record_hash, reason: 'MFA replay'};
    const p = await request('POST', 'permissions/admin/review-reject-preview', root, req);
    await request('PUT', 'permissions/admin/review-reject', root, {
      ...req, snapshot: p.snapshot, password, mfa_code: lastUsedMfa,
    }, 401);
    await request('POST', 'permissions/admin/review-reject-preview', root, {...req, expected_revision: 0}, 409, 'PERMISSION_REVISION_CONFLICT');
    await request('POST', 'transactions/' + t.id + '/review', root, {expected_version: t.version, decision: 'REJECT', reason: 'bypass'}, 401);
    assert.equal((await readback.integrity()).status, 'PASS');
  });
  if(process.env.VALORA_CP91_PG==='1')await check('cp91-internal-cash-request-persistence-and-replay', async () => {
    const {maker,checker,before}=await readback.execute(s=>({
      maker:Object.values(s.accounts).find(a=>a.role==='Manager'&&a.tenant==='demo'&&a.active)?.id,
      checker:Object.values(s.accounts).find(a=>a.role==='Admin'&&a.tenant==='demo'&&a.active)?.id,
      before:s.cash.find(x=>x.tenant==='demo'&&x.branch==='JKT'&&x.location==='L01').amount,
    }));
    assert(maker&&checker);
    const r=await fixtures.execute(s=>stageCashMovementRequest(s,s.accounts[maker],{synthetic:true,branch:'JKT',location:'L01',direction:'DEPOSIT',amount_idr:'1000',expected_idr:before,reason:'CP91 PG',evidence:'Synthetic'}),true);
    const preview=await readback.execute(s=>previewCashMovementDecision(s,s.accounts[checker],r.id,'APPROVE'));
    await assert.rejects(fixtures.execute(s=>decideCashMovementRequest(s,s.accounts[maker],r.id,'APPROVE',preview),true));
    const results=await Promise.allSettled([fixtures,readback].map(store=>store.execute(s=>decideCashMovementRequest(s,s.accounts[checker],r.id,'APPROVE',preview),true)));
    assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
    const persisted=await readback.execute(s=>({request:s.cash_movement_requests.find(x=>x.id===r.id),cash:s.cash.find(x=>x.tenant==='demo'&&x.branch==='JKT'&&x.location==='L01'),decisions:s.events.filter(e=>e.kind==='CASH_MOVEMENT_DECIDED'&&e.data.request_id===r.id)}));
    assert.equal(persisted.request.status,'APPROVED');
    assert.equal(persisted.request.checker,checker);
    assert.equal(persisted.cash.amount,String(BigInt(before)+1000n));
    assert.equal(persisted.decisions.length,1);
    assert.equal((await readback.integrity()).status,'PASS');
  });
  if(process.env.VALORA_CP91_PG==='1')await check('cp91-http-mfa-atomic-persistence',async()=>{
    const credentials=await fixtures.execute(s=>{
      const enrolled={};
      for(const id of ['manager-01','admin-01']){
        const a=s.accounts[id],session=createSession(s,a,now),pending=startMfa(s,a,session.token,now);
        const secret=decodeBase32(pending.secret_base32);
        assert(confirmMfa(s,a,session.token,totp(secret,Math.floor(now/30000)),now).ok);
        enrolled[id]=secret.toString('hex');
      }
      return enrolled;
    },true);
    const factor=id=>totp(Buffer.from(credentials[id],'hex'),Math.floor(now/30000));
    now+=30000;
    const signIn=id=>request('POST','auth/login',null,{username:id,password:process.env.VALORA_DEMO_PASSWORD,mfa_code:factor(id)});
    const maker=await signIn('manager-01'),checker=await signIn('admin-01');
    const directory=await request('GET','cash/requests',maker);
    const before=await readback.execute(s=>s.cash.find(x=>x.tenant==='demo'&&x.branch==='JKT'&&x.location==='L01').amount);
    const b={expected_revision:directory.revision,branch:'JKT',location:'L01',direction:'WITHDRAW',amount_idr:'1000',expected_idr:before,reason:'CP91 PG HTTP',evidence:'Synthetic',synthetic:true};
    await request('POST','cash/requests/stage/preview',teller,b,403);
    await request('POST','cash/requests/stage/preview',root,b,401);
    const p=await request('POST','cash/requests/stage/preview',maker,b);
    await request('POST','cash/requests/stage',maker,{...b,snapshot:p.snapshot,password:process.env.VALORA_DEMO_PASSWORD,mfa_code:factor('manager-01')},401);
    now+=30000;
    const r=await request('POST','cash/requests/stage',maker,{...b,snapshot:p.snapshot,password:process.env.VALORA_DEMO_PASSWORD,mfa_code:factor('manager-01')});
    const staged=await readback.execute(s=>({cash:s.cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount,request:s.cash_movement_requests.find(x=>x.id===r.id)}));
    assert.equal(staged.cash,before);assert.equal(staged.request.maker,'manager-01');
    const decision={expected_revision:directory.revision,request_id:r.id,decision:'APPROVE'};
    await request('POST','cash/requests/decision/preview',maker,decision,403);
    const review=await request('POST','cash/requests/decision/preview',checker,decision);
    const commit={...decision,snapshot:review.snapshot,password:process.env.VALORA_DEMO_PASSWORD,mfa_code:factor('admin-01')};
    const saved=await request('POST','cash/requests/decision',checker,commit);
    assert.equal(saved.checker,'admin-01');
    await request('POST','cash/requests/decision',checker,commit,409);
    const persisted=await readback.execute(s=>({cash:s.cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount,request:s.cash_movement_requests.find(x=>x.id===r.id)}));
    assert.equal(persisted.cash,String(BigInt(before)-1000n));assert.equal(persisted.request.status,'APPROVED');
    assert.equal((await readback.integrity()).status,'PASS');
  });
  if(process.env.VALORA_CP91_PG==='1')await check('cp105a-concurrent-idempotent-draft-and-rollback',async()=>{
    const key=randomUUID();
    const create=async(direction='BNS')=>{
      const response=await dispatch(new Request(origin+'/api/v1/transactions',{
        method:'POST',headers:{host:'127.0.0.1:3000',origin,'content-type':'application/json','idempotency-key':key,cookie:teller.cookie,'x-valora-session-binding':teller.binding},
        body:JSON.stringify({direction})
      }));
      return {status:response.status,data:await response.json()};
    };
    const snapshot=()=>readback.execute(s=>structuredClone({transactions:s.transactions,cash:s.cash,stock:s.stock,ledger:s.ledger_entries,events:s.events}));
    const before=await snapshot();
    const results=await Promise.all([create(),create(),create()]);
    const successful=results.filter(x=>x.status>=200&&x.status<300);
    assert(successful.length>=1);
    assert(successful.every(x=>x.data.id===successful[0].data.id));
    assert(results.every(x=>x.status>=200&&x.status<300||x.status===409));
    const after=await snapshot();
    assert.equal(after.transactions.length,before.transactions.length+1);
    assert.deepEqual(after.cash,before.cash);
    assert.deepEqual(after.stock,before.stock);
    assert.deepEqual(after.ledger,before.ledger);
    const conflict=await create('BNB');
    assert.equal(conflict.status,409);
    assert.deepEqual(await snapshot(),after);
    await assert.rejects(fixtures.execute(s=>{s.cash[0].amount='1';throw Error('CP105A forced rollback');},true),/CP105A forced rollback/);
    assert.deepEqual(await snapshot(),after);
    assert.equal((await readback.integrity()).status,'PASS');
  });
  if(process.env.VALORA_CP91_PG==='1')await check('cp91-populated-database-migration-replay',async()=>{
    const snapshot=store=>store.execute(s=>structuredClone({requests:s.cash_movement_requests,cash:s.cash,movements:s.cash_movements,ledger:s.ledger_entries,events:s.events,stock:s.stock,transactions:s.transactions}));
    const before=await snapshot(readback);
    assert(before.requests.length>=2);
    assert(before.requests.every(r=>r.status==='APPROVED'));
    const result=spawnSync(process.execPath,['scripts/migrate.mjs'],{env:process.env,timeout:120000});
    assert.equal(result.status,0,'Populated disposable migration replay failed');
    assert.deepEqual(await snapshot(readback),before);
    assert.equal((await readback.integrity()).status,'PASS');
  });
} catch (error) {
  process.exitCode = 1;
  console.error(error?.message || String(error));
} finally {
  Date.now = realNow;
  await Promise.all([fixtures.close(), readback.close()]);
  console.log(JSON.stringify({cases}));
}
