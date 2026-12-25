import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyPermissionRoute,rehearsalDecision} from '../src/permission-runtime-v20.mjs';
import {stagePermissionPolicy} from '../src/permission-storage-v20.mjs';
import {draftPermissionPolicy,evaluatePermission} from '../src/dynamic-permissions-v20.mjs';

const actor={id:'manager-01',role:'Manager',tenant:'demo',branch:'JKT',location:'L01',active:true};
const record={id:'tx-1',tenant:'demo',branch:'JKT',location:'L01',creator:'teller-01'};
const policy=draftPermissionPolicy('demo');

test('CP82 financial and approval routes remain explicitly classified',()=>{
 for(const path of ['transactions/tx-1/legs/leg-1/settlements','transactions/tx-1/handover','transactions/tx-1/cancel']){
  const route=classifyPermissionRoute('POST',path);
  assert.equal(route.financial,true);assert.equal(route.recordId,'tx-1');assert.equal(route.level,'EDITOR');
 }
 const route=classifyPermissionRoute('POST','transactions/tx-1/operational-review');
 assert.equal(route.action,'accounting.approve');assert.equal(route.transactionAdvanced,true);
 for(const [method,path] of [['GET','transactions/tx-1/handover'],['POST','transactions/tx-1/unclassified'],['POST','transactions/tx-1/handover/extra']])assert.equal(classifyPermissionRoute(method,path),null);
});

test('CP82 accounting approval denies self-review and foreign scope',()=>{
 assert.equal(evaluatePermission(policy,actor,'accounting.approve',{record}).allowed,true);
 for(const patch of [{creator:actor.id},{tenant:'demo-b'},{branch:'BDG'},{location:'L02'}])assert.equal(evaluatePermission(policy,actor,'accounting.approve',{record:{...record,...patch}}).allowed,false);
 assert.equal(evaluatePermission(policy,actor,'accounting.approve',{}).allowed,false);
 for(const level of ['NONE','VIEWER']){
  const p=structuredClone(policy);p.roles.Manager.features.accounting=level;
  assert.equal(evaluatePermission(p,actor,'accounting.approve',{record}).allowed,false);
 }
 const p=structuredClone(policy);p.roles.Manager.advanced['accounting.approve']=false;
 assert.equal(evaluatePermission(p,actor,'accounting.approve',{record}).allowed,false);
});

test('CP82 runtime rejects unclassified routes, forged identity and foreign records',()=>{
 const s={counter:{demo:0},accounts:{[actor.id]:actor},transactions:[record]};
 stagePermissionPolicy(s,'demo');
 assert.equal(rehearsalDecision(s,actor,'POST','transactions/tx-1/operational-review').allowed,true);
 assert.equal(rehearsalDecision(s,actor,'POST','transactions/tx-1/unclassified').allowed,false);
 assert.equal(rehearsalDecision(s,{...actor,role:'Admin'},'POST','transactions/tx-1/operational-review').allowed,false);
 s.transactions=[{...record,tenant:'demo-b'}];
 assert.equal(rehearsalDecision(s,actor,'POST','transactions/tx-1/operational-review').allowed,false);
});
