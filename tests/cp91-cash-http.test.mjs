import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
import {DemoStore} from '../src/store.mjs';
import {initAuth,createSession} from '../src/auth.mjs';
import {startMfa,confirmMfa,totp} from '../src/mfa9985.mjs';
import {stagePermissionPolicy,reviseStagedPolicy} from '../src/permission-storage-v20.mjs';
const dir=mkdtempSync(join(tmpdir(),'valora-cp91-'));
const password='Synthetic CP91 password';
Object.assign(process.env,{VALORA_DATA_DIR:dir,VALORA_STORAGE:'json',VALORA_MODE:'simulation',VALORA_SESSION_BINDING_MODE:'required',VALORA_RBAC_REHEARSAL:'1',VALORA_SUPER_ADMIN_REHEARSAL:'0',VALORA_PG_RBAC_REHEARSAL:'0',VALORA_DEMO_PASSWORD:password,VALORA_MFA_KEY_HEX:randomBytes(32).toString('hex')});
delete process.env.DATABASE_URL;
const {dispatch}=await import('../src/api.mjs');
const store=new DemoStore(dir);
after(()=>rmSync(dir,{recursive:true,force:true}));
function decode(value){let bits='';for(const c of value)bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0');return Buffer.from(bits.match(/.{8}/g).map(x=>parseInt(x,2)))}
const secrets={};
let now=Date.now();const originalNow=Date.now;
after(()=>{Date.now=originalNow});
Date.now=()=>now;
const code=id=>totp(secrets[id],Math.floor(now/30000));
store.execute(s=>{initAuth(s);stagePermissionPolicy(s,'demo');stagePermissionPolicy(s,'demo-b');for(const id of ['manager-01','admin-01']){const a=s.accounts[id],session=createSession(s,a,now),pending=startMfa(s,a,session.token,now);secrets[id]=decode(pending.secret_base32);assert(confirmMfa(s,a,session.token,code(id),now).ok)}},true);
now+=30000;
async function request(method,path,session,body,status=200,key=randomUUID()){const r=await dispatch(new Request('http://localhost:3000/api/v1/'+path,{method,headers:{'content-type':'application/json','idempotency-key':key,...(session?{cookie:session.cookie,...(session.binding?{'x-valora-session-binding':session.binding}:{})}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})}));const data=await r.json();assert.equal(r.status,status,`${method} ${path} ${data.code??''}`);return {data,cookie:r.headers.get('set-cookie')?.split(';')[0]};}
async function signIn(id){const r=await request('POST','auth/login',null,{username:id,password,...(secrets[id]?{mfa_code:code(id)}:{})});return {cookie:r.cookie,binding:r.data.session_binding};}
const finance=s=>structuredClone([s.cash,s.stock,s.transactions,s.ledger_entries,s.cash_movements]);
test('CP91 HTTP canonical maker/checker, fresh MFA, revision, snapshots, replay and atomic cash',async()=>{
 const maker=await signIn('manager-01'),checker=await signIn('admin-01'),teller=await signIn('teller-01');
 const directory=(await request('GET','cash/requests',maker)).data;
 const body={expected_revision:directory.revision,branch:'JKT',location:'L01',direction:'DEPOSIT',amount_idr:'1000',expected_idr:'85000000',reason:'Synthetic',evidence:'QA',synthetic:true};
 const before=store.read();
 await request('POST','cash/requests/stage/preview',teller,body,403);
 await request('GET','cash/requests',{cookie:maker.cookie},undefined,428);
 await request('POST','cash/requests/stage/preview',maker,{...body,location:'OTHER'},404);
 await request('POST','cash/requests/stage/preview',maker,{...body,expected_revision:0},409);
 await request('POST','cash/requests/stage/preview',maker,{...body,actor:'admin-01'},422);
 const stage=(await request('POST','cash/requests/stage/preview',maker,body)).data;
 assert.deepEqual(store.read(),before);
 const stageCommit={...body,snapshot:stage.snapshot,password,mfa_code:code('manager-01')};
 await request('POST','cash/requests/stage',maker,{...stageCommit,snapshot:'0'.repeat(64)},409);
 await request('POST','cash/requests/stage',maker,stageCommit,401);
 now+=30000;
 stageCommit.mfa_code=code('manager-01');
 await request('POST','cash/requests/stage',checker,stageCommit,409);
 const stageKey=randomUUID();
 const r=(await request('POST','cash/requests/stage',maker,stageCommit,200,stageKey)).data;
 assert.deepEqual((await request('POST','cash/requests/stage',maker,stageCommit,200,stageKey)).data,r);
 assert.deepEqual((await request('GET','commands/'+stageKey,maker)).data,{state:'SUCCEEDED',resource_id:r.id});
 await request('POST','cash/requests/stage',maker,{...stageCommit,reason:'changed'},409,stageKey);
 assert.equal(r.maker,'manager-01');assert.deepEqual(finance(store.read()),finance(before));
 await request('POST','cash/requests/stage',maker,stageCommit,409);
 const review={expected_revision:directory.revision,request_id:r.id,decision:'APPROVE'};
 await request('POST','cash/requests/decision/preview',maker,review,403);
 const p=(await request('POST','cash/requests/decision/preview',checker,review)).data;
 const commit={...review,snapshot:p.snapshot,password,mfa_code:code('admin-01')};
 const decisionKey=randomUUID();
 const approved=(await request('POST','cash/requests/decision',checker,commit,200,decisionKey)).data;
 assert.deepEqual((await request('POST','cash/requests/decision',checker,commit,200,decisionKey)).data,approved);
 assert.equal((await request('GET','commands/'+decisionKey,checker)).data.state,'SUCCEEDED');
 assert.equal(approved.checker,'admin-01');assert.equal(approved.status,'APPROVED');assert.equal(store.read().cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount,'85001000');assert.equal(store.read().ledger_entries.length,1);
 const after=store.read();await request('POST','cash/requests/decision',checker,commit,409);assert.deepEqual(store.read(),after);
});


test('CP91 stale balance, active scope and rejected request leave financial state intact',async()=>{
 now+=30000;
 const maker=await signIn('manager-01'),checker=await signIn('admin-01');
 const d=(await request('GET','cash/requests',maker)).data;
 const balance=store.read().cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount;
 const b={expected_revision:d.revision,branch:'JKT',location:'L01',direction:'WITHDRAW',amount_idr:'1',expected_idr:balance,reason:'Synthetic rejection',evidence:'QA',synthetic:true};
 const p=(await request('POST','cash/requests/stage/preview',maker,b)).data;
 now+=30000;
 const r=(await request('POST','cash/requests/stage',maker,{...b,snapshot:p.snapshot,password,mfa_code:code('manager-01')})).data;
 const review={expected_revision:d.revision,request_id:r.id,decision:'APPROVE'};
 const preview=(await request('POST','cash/requests/decision/preview',checker,review)).data;
 await request('POST','cash/movements',maker,{branch:b.branch,location:b.location,direction:'DEPOSIT',amount_idr:'1',expected_idr:balance,reason:'QA stale',evidence:'QA'});
 const before=finance(store.read());
 await request('POST','cash/requests/decision',checker,{...review,snapshot:preview.snapshot,password,mfa_code:code('admin-01')},409);
 store.execute(s=>{s.org_locations.find(x=>x.tenant==='demo'&&x.location==='L01').active=false},true);
 assert.equal((await request('GET','cash/requests',checker)).data.positions.some(x=>x.branch==='JKT'&&x.location==='L01'),false);
 await request('POST','cash/requests/decision/preview',checker,{...review,decision:'REJECT'},403);
 store.execute(s=>{s.org_locations.find(x=>x.tenant==='demo'&&x.location==='L01').active=true},true);
 const reject={...review,decision:'REJECT'};
 const q=(await request('POST','cash/requests/decision/preview',checker,reject)).data;
 assert.equal((await request('POST','cash/requests/decision',checker,{...reject,snapshot:q.snapshot,password,mfa_code:code('admin-01')})).data.status,'REJECTED');
 assert.deepEqual(finance(store.read()),before);
});


test('CP91 foreign tenant, unenrolled MFA and legacy-mode gates',async()=>{
 store.execute(s=>{
  const {mfa,...base}=s.accounts['manager-01'];
  s.accounts['manager-b']={...base,id:'manager-b',username:'manager-b',tenant:'demo-b'};
 },true);
 const user=await signIn('manager-b');
 const dir=(await request('GET','cash/requests',user)).data;
 assert.equal(dir.can_reauthenticate,false);assert.deepEqual(dir.requests,[]);
 const foreign=store.read().cash_movement_requests.find(x=>x.tenant==='demo');
 await request('POST','cash/requests/decision/preview',user,{expected_revision:dir.revision,request_id:foreign.id,decision:'APPROVE'},404);
 const b={expected_revision:dir.revision,branch:'JKT',location:'L01',direction:'DEPOSIT',amount_idr:'1',expected_idr:'85000000',reason:'Synthetic',evidence:'QA',synthetic:true};
 const preview=(await request('POST','cash/requests/stage/preview',user,b)).data;
 const before=store.read();
 await request('POST','cash/requests/stage',user,{...b,snapshot:preview.snapshot,password,mfa_code:'123456'},403);
 assert.deepEqual(store.read(),before);
 process.env.VALORA_RBAC_REHEARSAL='0';
 try{await request('GET','cash/requests',user,undefined,404)}finally{process.env.VALORA_RBAC_REHEARSAL='1'}
});


test('CP91 changed policy invalidates preview and Viewer cannot mutate',async()=>{
 now+=30000;
 const maker=await signIn('manager-01');
 const d=(await request('GET','cash/requests',maker)).data;
 const balance=store.read().cash.find(x=>x.tenant==='demo'&&x.location==='L01').amount;
 const b={expected_revision:d.revision,branch:'JKT',location:'L01',direction:'DEPOSIT',amount_idr:'1',expected_idr:balance,reason:'QA',evidence:'QA',synthetic:true};
 const p=(await request('POST','cash/requests/stage/preview',maker,b)).data;
 store.execute(s=>{s.accounts.root={id:'root',tenant:'demo',role:'SuperAdmin',active:true};const role=structuredClone(s.permission_policies.demo.roles.Teller);role.features.cash='VIEWER';reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',d.revision,'Teller',role)},true);
 await request('POST','cash/requests/stage',maker,{...b,snapshot:p.snapshot,password,mfa_code:code('manager-01')},409);
 store.execute(s=>{const policy=s.permission_policies.demo,role=structuredClone(policy.roles.Manager);role.features.cash='VIEWER';reviseStagedPolicy(s,{id:'root',reauthenticated:true},'demo',policy.revision,'Manager',role)},true);
 now+=30000;
 const viewer=await signIn('manager-01');const latest=(await request('GET','cash/requests',viewer)).data;
 await request('POST','cash/requests/stage/preview',viewer,{...b,expected_revision:latest.revision},403);
});
