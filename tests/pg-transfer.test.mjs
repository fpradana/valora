import test from 'node:test';import assert from 'node:assert/strict';import {seed,run,profiles} from '../src/domain.mjs';import {initAuth} from '../src/auth.mjs';import {storageMode,localPgUrl,RemoteStorageConfigurationError} from '../src/storage-config.mjs';import {normalizedTransfer,transferEvidence,transferToStore,logicalBackup,logicalRestore,assertPristine} from '../src/pg-transfer.mjs';
class MemoryStore{constructor(s=seed()){this.s=structuredClone(s)}async execute(fn,write=false){const s=structuredClone(this.s),r=await fn(s);if(write)this.s=s;return r}}
test('DEV13 storage selection explicit and fails closed',async()=>{assert.equal(storageMode({}),'json');assert.equal(storageMode({DATABASE_URL:'x'}),'postgresql');assert.throws(()=>storageMode({VALORA_STORAGE:'postgresql'}),/no JSON fallback/);assert.throws(()=>storageMode({VALORA_STORAGE:'json',DATABASE_URL:'x'}),/Conflicting/);assert.throws(()=>storageMode({VALORA_STORAGE:'other'}));
 const {createStore}=await import('../src/runtime-store.mjs');
 const {PgStore}=await import('../src/pg-store.mjs');
 const {DemoStore}=await import('../src/store.mjs');
 const {mkdtempSync,rmSync,existsSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const dir=mkdtempSync(join(tmpdir(),'valora-storage-'));
 const url='postgresql://synthetic:synthetic@db.example.invalid/valora_preview?sslmode=require';
 const preview={VERCEL:'1',VERCEL_ENV:'preview',VALORA_STORAGE:'postgresql',DATABASE_URL:url};
 try{
  for(const env of [{VERCEL_ENV:'preview'},{...preview,VALORA_STORAGE:'json'},{...preview,VALORA_STORAGE:undefined},{...preview,DATABASE_URL:undefined},{...preview,VERCEL_ENV:undefined},{...preview,VERCEL_ENV:'production'},{...preview,VERCEL_ENV:'unknown'},{...preview,VERCEL_ENV:''},...['','not-a-url','http://db.example.invalid/db','postgresql://synthetic@/db','postgresql://db.example.invalid/db','postgresql://synthetic@db.example.invalid/','postgresql://synthetic@db.example.invalid:0/db','postgresql://synthetic@db.example.invalid/db#fragment','postgresql://synthetic:bad%ZZ@db.example.invalid/db','postgresql://synthetic@%2Ftmp/db',url+'&host=other.example.invalid'].map(DATABASE_URL=>({...preview,DATABASE_URL}))]){
   assert.throws(()=>storageMode(env),RemoteStorageConfigurationError);
   await assert.rejects(createStore({...env,VALORA_DATA_DIR:dir}),RemoteStorageConfigurationError);
  }
  assert.equal(existsSync(join(dir,'demo-state.json')),false);
  assert.equal(storageMode({VERCEL:'1',VERCEL_ENV:'development'}),'json');
  assert.ok(await createStore({VALORA_DATA_DIR:dir}) instanceof DemoStore);
  assert.ok(existsSync(join(dir,'demo-state.json')));
  for(const env of [{DATABASE_URL:'postgresql://synthetic@127.0.0.1/valora_dev20_abcdef012345'},preview]){
   assert.equal(storageMode(env),'postgresql');
   const store=await createStore(env);assert.ok(store instanceof PgStore);await store.close();
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('DEV13 transfer URL guards scope, loopback and names',()=>{assert.equal(localPgUrl('postgresql://u:p@127.0.0.1:5432/valora_dev14_abcdef012345').pathname,'/valora_dev14_abcdef012345');assert.throws(()=>localPgUrl('postgresql://u:p@example.com/valora_dev14_abcdef012345'));assert.throws(()=>localPgUrl('postgresql://u:p@127.0.0.1/postgres'));assert.throws(()=>localPgUrl('postgresql://u:p@127.0.0.1/valora_dev14_abcdef012345?sslmode=require'));assert.doesNotThrow(()=>localPgUrl('postgresql://u:p@127.0.0.1/postgres','admin'))});
test('DEV13 normalized transfer preserves credentials, commands, order and financial data, invalidates sessions',()=>{let s=initAuth(seed());const t=run(s,profiles[0],'POST','transactions',{direction:'BNS'},{},'dev13-test');s.sessions.token={user_id:'teller-01'};s.login_limits.test={count:2};const b=logicalBackup(s),r=logicalRestore(b);assert.deepEqual(r.accounts,s.accounts);assert.deepEqual(r.commands,s.commands);assert.equal(r.transactions[0].id,t.id);assert.deepEqual(r.sessions,{});assert.deepEqual(r.login_limits,{});assert.deepEqual(transferEvidence(r),transferEvidence(s));assert.ok(s.sessions.token);assert.throws(()=>logicalRestore({...b,payload:b.payload+' '}),/Checksum/)});
test('DEV13 pristine check protects modified master, stock, cash and accounts',()=>{assert.doesNotThrow(()=>assertPristine(seed()));for(const modify of [s=>s.rates[0].buy='1',s=>s.cash[0].amount='1',s=>s.stock[0].physical='1',s=>initAuth(s),s=>s.counter.demo++]){let s=seed();modify(s);assert.throws(()=>assertPristine(s),/not pristine/)}});
test('DEV13 transfer readback verified and refuses second import',async()=>{let s=seed();run(s,profiles[0],'POST','transactions',{direction:'BNB'},{},'dev13-test');let db=new MemoryStore();assert.deepEqual(await transferToStore(db,s),transferEvidence(s));await assert.rejects(transferToStore(db,s),/not pristine/);assert.deepEqual(await db.execute(transferEvidence),transferEvidence(s));});
test('DEV13 malformed state rejects duplicate records and invalid balance',()=>{let s=seed();s.stock.push(structuredClone(s.stock[0]));assert.throws(()=>normalizedTransfer(s),/Duplicate/);s=seed();s.cash[0].amount='-1';assert.throws(()=>normalizedTransfer(s),/Invariant/);s=seed();s.unknown=[];assert.throws(()=>normalizedTransfer(s),/Unknown/)});
