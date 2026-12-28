// Runs only against a newly created local database containing synthetic data.
import pg from 'pg';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {localPgUrl} from '../src/storage-config.mjs';
import {VERSION} from '../src/version.mjs';
import {candidateFingerprint, assertCandidate} from './candidate-source-v20.mjs';

const cp91=process.argv.includes('--cp91');
const expectedCases=cp91?12:8;
const id = process.env.VALORA_QA_RUN_ID ?? randomBytes(16).toString('hex');
if (!/^[a-f0-9]{32}$/.test(id)) throw Error('Invalid QA run ID');
const db = 'valora_qa' + VERSION.split('.')[1] + '_' + randomBytes(8).toString('hex');
const out = join('QA_CP89_PG_RESULTS', id);
mkdirSync('QA_CP89_PG_RESULTS', {recursive: true});
mkdirSync(out);
const fingerprint = candidateFingerprint();
const report = {
  checkpoint: cp91?91:89, version: VERSION, run_id: id, source_fingerprint: fingerprint,
  mode: 'DISPOSABLE_PG_CP89', migration: 'NOT_RUN', cases: [], cleanup: 'NOT_RUN',
  release_accepted: false,
};
let pool;
let created = false;
let recoveryDb;
let recoveryCreated=false;
let phase = 'setup';
try {
  if (process.env.VALORA_PG_QA_CONFIRM !== 'CREATE_DISPOSABLE_LOCAL_DATABASE') {
    throw Error('Confirmation required');
  }
  const admin = localPgUrl(process.env.VALORA_PG_QA_ADMIN_URL, 'admin');
  pool = new pg.Pool({connectionString: admin.href, max: 1, connectionTimeoutMillis: 5000});
  await pool.query('CREATE DATABASE ' + db);
  created = true;
  const target = new URL(admin);
  target.pathname = '/' + db;
  const env = {
    ...process.env,
    DATABASE_URL: target.href,
    VALORA_STORAGE: 'postgresql',
    VALORA_MODE: 'simulation',
    VALORA_SESSION_BINDING_MODE: 'required',
    VALORA_ALLOW_PERSONA: '0',
    VALORA_PG_RBAC_REHEARSAL: '0',
    VALORA_RBAC_REHEARSAL: '0',
    VALORA_SUPER_ADMIN_REHEARSAL: '0',
    VALORA_DEMO_PASSWORD: randomBytes(24).toString('hex'),
    VALORA_MFA_KEY_HEX: randomBytes(32).toString('hex'),
    VALORA_MFA_LEGACY_KEY_HEX: '',
    VALORA_MFA_PREVIOUS_KEYS_JSON: '',
    VALORA_SESSION_TTL_SECONDS: '28800',
    VALORA_IDLE_SESSION_SECONDS: '0',
  };
  delete env.VALORA_PG_QA_ADMIN_URL;
  delete env.VALORA_TEST_DATABASE_URL;
  delete env.VALORA_DATA_DIR;

  phase = 'migration';
  const migration = spawnSync(process.execPath, ['scripts/migrate.mjs'], {env, timeout: 120000});
  report.migration = migration.status === 0 ? 'PASS' : 'FAIL';
  if (migration.status !== 0) { const diagnostic=String(migration.stderr??''); report.migration_diagnostic={exit_status:migration.status,signal:migration.signal??null,error_types:[...new Set(diagnostic.match(/\b(?:TypeError|ReferenceError|SyntaxError|RangeError|AssertionError|Error)\b/g)??[])],source_locations:[...new Set(diagnostic.match(/(?:src|scripts)\/[a-zA-Z0-9_.-]+\.mjs:\d+:\d+/g)??[])].slice(0,8)}; throw Error('Migration failed'); }

  phase = 'cases';
  const result = spawnSync(process.execPath, ['scripts/qa-pg-cases89.mjs'], {
    encoding: 'utf8', timeout: 240000,
    env: {
      ...env, VALORA_CP91_PG:cp91?'1':'0', VALORA_CP89_CHILD: 'ISOLATED_DATABASE_ONLY', VALORA_PG_RBAC_REHEARSAL: '1',
      VALORA_RBAC_REHEARSAL: '1', VALORA_SUPER_ADMIN_REHEARSAL: '1',
    },
  });
  const lines = (result.stdout || '').trim().split(/\r?\n/).filter(Boolean);
  const summary = JSON.parse(lines.at(-1));
  report.cases = summary.cases;
  if (result.status !== 0 || report.cases.length !== expectedCases || report.cases.some(c => c.status !== 'PASS')) {
    throw Error('Incomplete runtime cases');
  }
  if(cp91){
    phase='recovery';
    recoveryDb='valora_qa'+VERSION.split('.')[1]+'_'+randomBytes(8).toString('hex');
    await pool.query('CREATE DATABASE '+recoveryDb);
    recoveryCreated=true;
    const recoveryUrl=new URL(admin);recoveryUrl.pathname='/'+recoveryDb;
    const recovery=spawnSync(process.execPath,['scripts/migrate.mjs'],{env:{...env,DATABASE_URL:recoveryUrl.href},timeout:120000});
    assert.equal(recovery.status,0,'Recovery target migration failed');
    const rehearsal=spawnSync(process.execPath,['scripts/qa-pg-recovery105.mjs'],{env:{...env,VALORA_CP105_RECOVERY_URL:recoveryUrl.href,VALORA_CP105_CHILD:'ISOLATED_DATABASES_ONLY'},encoding:'utf8',timeout:120000});
    report.recovery=JSON.parse((rehearsal.stdout||'').trim().split(/\r?\n/).at(-1));
    assert.equal(rehearsal.status,0,'Recovery rehearsal failed');
    assert.equal(report.recovery.status,'PASS');
    phase='concurrency_exit';
    const race=spawnSync(process.execPath,['--test','--test-reporter=tap','--test-name-pattern=DEV29 competing BNB|DEV96 batched canonical','tests/postgres.integration.mjs'],{env:{...env,VALORA_TEST_DATABASE_URL:recoveryUrl.href,DATABASE_URL:recoveryUrl.href},encoding:'utf8',timeout:180000});
    const tap=race.stdout||'';
    console.log(tap);
    report.concurrency_exit={status:race.status===0?'PASS':'FAIL',passed:Number(tap.match(/^# pass (\d+)$/m)?.[1]||0),failed:Number(tap.match(/^# fail (\d+)$/m)?.[1]||0)};
    assert.equal(race.status,0,'Concurrency exit failed');
    assert.equal(report.concurrency_exit.passed,2,'Both targeted cases must execute');
    assert.equal(report.concurrency_exit.failed,0);
  }
} catch (error) {
  report.failure_phase = phase;
  report.error_type = error.name;
  process.exitCode = 1;
} finally {
  if(recoveryCreated){
    try{await pool.query('DROP DATABASE '+recoveryDb);report.recovery_cleanup='PASS';}
    catch{report.recovery_cleanup='FAIL';report.remaining_recovery_database=recoveryDb;process.exitCode=1;}
  }
  if (created) {
    try {
      await pool.query('DROP DATABASE ' + db);
      report.cleanup = 'PASS';
    } catch {
      report.cleanup = 'FAIL';
      report.remaining_database = db;
      process.exitCode = 1;
    }
  }
  if (pool) await pool.end();
  try {
    assertCandidate(fingerprint);
    report.source_integrity = 'PASS';
  } catch {
    report.source_integrity = 'FAIL';
    process.exitCode = 1;
  }
  report.exit_code = process.exitCode ?? 0;
  writeFileSync(join(out, 'SUMMARY.json'), JSON.stringify(report, null, 2) + '\n');
  const passed = report.cases.filter(c => c.status === 'PASS').length;
  console.log(`CP${cp91?91:89} PG ${passed}/${expectedCases} PASS, migration ${report.migration}, cleanup ${report.cleanup}. ${out}`);
}
