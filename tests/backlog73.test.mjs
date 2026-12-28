import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {mkdtempSync,readFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {auditEventLabel} from '../src/display-format.mjs';
import {seed,run,profiles} from '../src/domain.mjs';import {initAuth,createSession,authenticate,sessionToken} from '../src/auth.mjs';import {encodeState,decodeState} from '../src/state-codec.mjs';import {seedHistory} from '../src/rich-seed.mjs';
const [T,T2,M,O,C,A,B]=profiles;const post=(s,u,p,b)=>run(s,u,'POST',p,b,{},randomUUID()),get=(s,u,p,q={})=>run(s,u,'GET',p,{},q),err=(f,c)=>assert.throws(f,e=>e.code===c);
const profile={synthetic:true,expected_version:0,identity_type:'NIK',identity_ref:'DEMO-REF-73',nationality:'Indonesia',occupation:'Demo',region:'Demo',address:'Demo',birth_date:'1995-01-01',birth_place:'Demo',gender:'UNSPECIFIED',reason:'QA demo'};
test('DEV73 KYC maker can withdraw only own pending version, no profile or balance mutation, history survives codec',()=>{const s=seed();const a=post(s,T,'customers/demo-c1/kyc',profile);const p='kyc-requests/'+a.id+'/withdraw',b={expected_version:1,reason:'Salah input sintetis'};err(()=>post(s,T2,p,b),'SCOPE_DENIED');err(()=>post(s,B,p,b),'NOT_FOUND');err(()=>post(s,T,p,{...b,expected_version:2}),'STALE_VERSION');err(()=>post(s,T,p,{...b,reason:''}),'FIELD_REQUIRED');const before=structuredClone({cash:s.cash,stock:s.stock,ledger:s.ledger_entries,customers:s.customers});assert.equal(post(s,T,p,b).status,'CANCELLED');err(()=>post(s,T,p,{...b,expected_version:2}),'REVIEW_BLOCKED');err(()=>post(s,M,'kyc-requests/'+a.id+'/review',{expected_version:2,decision:'APPROVE',reason:'QA'}),'REVIEW_BLOCKED');const next=post(s,T,'customers/demo-c1/kyc',profile);assert.notEqual(next.id,a.id);const {rows,meta}=encodeState(s);const view=get(decodeState(rows,meta),T,'customers/demo-c1/kyc');assert.equal(view.profile_version,0);assert.equal(view.requests.find(x=>x.id===a.id).withdraw_reason,b.reason);assert.ok(!JSON.stringify(view).includes(profile.identity_ref));assert.deepEqual({cash:s.cash,stock:s.stock,ledger:s.ledger_entries,customers:s.customers},before);assert.equal(s.events.filter(e=>e.kind==='KYC_REQUEST_WITHDRAWN').length,1);assert.equal(auditEventLabel('KYC_REQUEST_WITHDRAWN'),'Pengajuan KYC ditarik')});
test('DEV73 account status stale form is rejected and sessions are revoked only for target',()=>{const s=seed();initAuth(s);const x=createSession(s,s.accounts[T.id]),y=createSession(s,s.accounts[T2.id]);const path='admin/accounts/'+T.id+'/status';let b={synthetic:true,expected_active:true,active:false,reason:'QA'};err(()=>post(s,M,path,b),'SCOPE_DENIED');err(()=>post(s,{...A,tenant:B.tenant},path,b),'NOT_FOUND');post(s,A,path,b);assert.equal(authenticate(s,x.token),null);assert.ok(authenticate(s,y.token));err(()=>post(s,A,path,b),'STALE_VERSION');post(s,A,path,{...b,expected_active:false,active:true});assert.equal(authenticate(s,x.token),null);assert.equal(s.accounts[T.id].active,true);});
test('DEV73 duplicate location codes require branch on rename; no cash/stock mutation',()=>{const s=seed();s.org_locations.push({...s.org_locations.find(x=>x.tenant===A.tenant&&x.location==='L01'),id:'qa73-other-location',branch:'TGR',name:'Demo Tangerang'});const before=structuredClone({cash:s.cash,stock:s.stock});const p='admin/locations/L01/rename',b={synthetic:true,expected_name:'Demo Tangerang',name:'Demo Loket Baru'};err(()=>post(s,A,p,b),'AMBIGUOUS_LOCATION');post(s,A,p,{...b,branch:'TGR'});assert.equal(s.org_locations.find(x=>x.tenant===A.tenant&&x.branch==='TGR').name,b.name);assert.notEqual(s.org_locations.find(x=>x.tenant===A.tenant&&x.branch==='JKT'&&x.location==='L01').name,b.name);assert.deepEqual({cash:s.cash,stock:s.stock},before);});
test('DEV73 cash history sort globally before pagination, exact signed BigInt, invalid sort and scope rejected',()=>{const s=seed();seedHistory(s);const c=s.cash.find(x=>x.tenant===M.tenant&&x.branch===M.branch&&x.location==='L01');for(const amount of ['1000','2000'])post(s,M,'cash/movements',{branch:c.branch,location:c.location,direction:'DEPOSIT',amount_idr:amount,expected_idr:c.amount,reason:'QA',evidence:'DEMO-QA'});for(const delta of [-10n,20n])post(s,M,'cash/reconcile',{branch:c.branch,location:c.location,expected_idr:c.amount,actual_idr:String(BigInt(c.amount)+delta)});for(const [p,key] of [['shifts','opening_idr'],['cash/movements','amount_idr'],['cash/reconciliations','variance_idr']]){const a=get(s,M,p);assert.ok(a.length>0,p);const expected=[...a].sort((a,b)=>BigInt(a[key])<BigInt(b[key])?1:BigInt(a[key])>BigInt(b[key])?-1:0);const q={sort:key+'_desc',limit:'1',page:'1'};assert.deepEqual(get(s,M,p,q).items,expected.slice(0,1));assert.deepEqual(get(s,M,p,{...q,page:'2'}).items,expected.slice(1,2));assert.equal(get(s,M,p,q).total,a.length);assert.equal(get(s,M,p,{...q,branch:'TGR'}).total,0);err(()=>get(s,M,p,{sort:'hash_asc'}),'INVALID_SORT');err(()=>get(s,C,p,q),'SCOPE_DENIED');}});
test('DEV73 ambiguous cookies fail closed and malformed tokens never authenticate',()=>{const t='a'.repeat(64),r=c=>new Request('http://localhost',{headers:{cookie:c}});assert.equal(sessionToken(r('other=1; valora_session='+t)),t);assert.equal(sessionToken(r('valora_session='+t+'; valora_session='+t)),'');assert.equal(sessionToken(r('valora_session=bad')),'');});
test('DEV73 HTTP origin guard, loopback compatibility, HTTPS cookies and CP100J-A preview policy',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'valora73-http-'));process.env.VALORA_DATA_DIR=dir;delete process.env.DATABASE_URL;
 const {dispatch}=await import('../src/api.mjs');
 const login=(url,headers={})=>dispatch(new Request(url+'/api/v1/auth/login',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify({username:T.id,password:process.env.VALORA_DEMO_PASSWORD||'ValoraDemo!2026'})}));
 const saved=Object.fromEntries(['VERCEL_ENV','VERCEL','VALORA_PREVIEW_ORIGINS','VALORA_MODE','VALORA_STORAGE','DATABASE_URL'].map(key=>[key,process.env[key]]));
 const restore=()=>{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete process.env[key];else process.env[key]=value}};
 try{
  for(const site of ['same-site','cross-site','none'])assert.equal((await login('http://127.0.0.1:3000',{'sec-fetch-site':site})).status,403);
  let r=await login('http://localhost:3000',{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000','sec-fetch-site':'same-origin'});
  assert.equal(r.status,200);assert.doesNotMatch(r.headers.get('set-cookie'),/; Secure/);
  const secure=await login('https://localhost:3000',{origin:'https://localhost:3000','sec-fetch-site':'same-origin'});
  assert.equal(secure.status,200);assert.match(secure.headers.get('set-cookie'),/; Secure/);
  const cookie=secure.headers.get('set-cookie').split(';')[0];
  assert.equal((await dispatch(new Request('https://localhost:3000/api/v1/me',{headers:{cookie:cookie+'; '+cookie}}))).status,401);

  const first='https://valora-example-preview.vercel.app',second='https://valora-other-preview.vercel.app',unknown='https://valora-unknown.vercel.app';
  const host=new URL(first).host,headers={host,origin:first,'sec-fetch-site':'same-origin','x-forwarded-host':host,'x-forwarded-proto':'https'};
  const health=(url=first,h={host})=>dispatch(new Request(url+'/api/v1/health',{headers:h}));
  const denied=async(response,label)=>{const result=await response;assert.equal(result.status,403,label);assert.equal((await result.json()).code,'ORIGIN_DENIED',label)};
  process.env.VALORA_MODE='simulation';process.env.VERCEL_ENV='preview';process.env.VALORA_PREVIEW_ORIGINS=first+', '+second;
  const {guardLocalRequest}=await import('../src/request-security.mjs');
  const validOrigin=(url,h,method='GET')=>assert.doesNotThrow(()=>guardLocalRequest(new Request(url,{method,headers:h}),new URL(url)));
  validOrigin(first+'/api/v1/health',{host});
  validOrigin(second+'/api/v1/health',{host:new URL(second).host,'sec-fetch-site':'none'});
  validOrigin(first+'/api/v1/auth/login',headers,'POST');
  validOrigin(first+'/api/v1/me',{host,'sec-fetch-site':'same-origin'});
  const beforeDenied=readFileSync(join(dir,'demo-state.json'));
  const storageDenied=async(response)=>{const result=await response;assert.equal(result.status,503);assert.equal((await result.json()).code,'STORAGE_CONFIGURATION_INVALID')};
  await storageDenied(health());await storageDenied(login(first,headers));
  await storageDenied(dispatch(new Request(first+'/api/v1/demo/profiles',{headers:{host}})));
  process.env.VALORA_STORAGE='postgresql';process.env.DATABASE_URL='postgresql://synthetic:synthetic@db.example.invalid/valora_preview';
  await storageDenied(health()); // An existing local JSON store cannot serve preview traffic.
  delete process.env.VALORA_STORAGE;delete process.env.DATABASE_URL;
  for(const [label,url,h] of [
   ['unknown deployment',unknown,{...headers,host:new URL(unknown).host}],
   ['HTTP',first.replace('https:','http:'),headers],
   ['spoofed Host',first,{...headers,host:'evil.example.test'}],
   ['ambiguous Host',first,{...headers,host:host+', evil.example.test'}],
   ['missing Host',first,{'x-forwarded-host':host}],
   ['allowed forwarded host cannot override URL',unknown,headers],
   ['conflicting forwarded host',first,{...headers,'x-forwarded-host':'evil.example.test'}],
   ['conflicting forwarded proto',first,{...headers,'x-forwarded-proto':'http'}],
   ['foreign Origin on read',first,{...headers,origin:second}],
   ['cross-site read',first,{...headers,'sec-fetch-site':'cross-site'}],
  ])await denied(health(url,h),label);
  for(const [label,h] of [
   ['HTTP Origin',{...headers,origin:first.replace('https:','http:')}],
   ['foreign Origin',{...headers,origin:'https://evil.example.test'}],['other allowlisted Origin',{...headers,origin:second}],
   ['missing Origin',{host,'sec-fetch-site':'same-origin'}],['missing Fetch Metadata',{host,origin:first}],
   ['cross-site POST',{...headers,'sec-fetch-site':'cross-site'}],['same-site POST',{...headers,'sec-fetch-site':'same-site'}],['none POST',{...headers,'sec-fetch-site':'none'}],
  ])await denied(login(first,h),label);
  for(const value of [undefined,'',first+',',first+',http://insecure.example.test',first+',https://*.vercel.app',first+',https://bad..test',first+',https://user@evil.example.test',first+',https://evil.example.test/path',first+',https://evil.example.test?x=1']){
   if(value===undefined)delete process.env.VALORA_PREVIEW_ORIGINS;else process.env.VALORA_PREVIEW_ORIGINS=value;
   await denied(health(),'invalid allowlist '+String(value));
  }
  assert.deepEqual(readFileSync(join(dir,'demo-state.json')),beforeDenied);
  // Malformed preview configuration must not change the existing loopback contract.
  process.env.VERCEL_ENV='development';
  assert.equal((await login('http://localhost:3000')).status,200);
  process.env.DATABASE_URL='postgresql://synthetic@127.0.0.1/valora_dev20_abcdef012345';
  const localHealth=await health('http://localhost:3000',{});assert.equal(localHealth.status,200);assert.equal((await localHealth.json()).storage,'json-single-process');
  delete process.env.DATABASE_URL;
  process.env.VALORA_PREVIEW_ORIGINS=first;process.env.VERCEL_ENV='production';await denied(health(),'production Vercel environment');await storageDenied(health('http://localhost:3000',{}));
  delete process.env.VERCEL_ENV;await denied(health(),'missing preview environment');
  process.env.VERCEL_ENV='preview';process.env.VALORA_MODE='production';const blocked=await health();assert.equal(blocked.status,503);assert.equal((await blocked.json()).code,'DEMO_ONLY');
 }finally{restore();rmSync(dir,{recursive:true,force:true})}
});
