import test from 'node:test';import assert from 'node:assert/strict';
import {validateEnv} from '../src/env-config.mjs';
import {storageMode} from '../src/storage-config.mjs';
const remote={VERCEL:'1',VERCEL_ENV:'preview',VALORA_STORAGE:'postgresql',
 DATABASE_URL:'postgresql://u:p@db.example.invalid/valora?sslmode=require',
 VALORA_SESSION_BINDING_MODE:'required',VALORA_ALLOW_PERSONA:'0',
 VALORA_DEMO_PASSWORD:'a-long-synthetic-password-123',
 VALORA_PREVIEW_ORIGINS:'https://preview.example.invalid'};
test('CP110 local env passes',()=>{
 assert.equal(validateEnv({}).ok,true);
 assert.throws(()=>validateEnv({VALORA_MFA_KEY_HEX:'xyz'}),/32-byte hex/);
});
test('CP110 hosted preview requires strict session/persona/password/origins',()=>{
 assert.equal(validateEnv(remote).remote,true);
 for(const patch of [{VALORA_SESSION_BINDING_MODE:'compatibility'},
   {VALORA_ALLOW_PERSONA:'1'},{VALORA_DEMO_PASSWORD:'ValoraDemo!2026'},
   {VALORA_DEMO_PASSWORD:undefined},{VALORA_PREVIEW_ORIGINS:undefined},
   {VALORA_RBAC_REHEARSAL:'1'},{VALORA_PG_QA_CONFIRM:'1'}])
  assert.throws(()=>validateEnv({...remote,...patch}),e=>e.code==='ENV_CONFIGURATION_INVALID');
});
test('CP110 env errors never echo secret values',()=>{
 try{validateEnv({...remote,VALORA_DEMO_PASSWORD:'short-secret-value'});assert.fail();}
 catch(e){assert.ok(!e.message.includes('short-secret-value'));}
});
test('CP110 remote DATABASE_URL requires TLS sslmode',()=>{
 assert.equal(storageMode(remote),'postgresql');
 for(const url of ['postgresql://u:p@db.example.invalid/valora',
   'postgresql://u:p@db.example.invalid/valora?sslmode=disable',
   'postgresql://u:p@db.example.invalid/valora?sslmode=prefer'])
  assert.throws(()=>storageMode({...remote,DATABASE_URL:url}));
 assert.equal(storageMode({...remote,
  DATABASE_URL:'postgresql://u:p@db.example.invalid/valora?sslmode=verify-full'}),'postgresql');
});
