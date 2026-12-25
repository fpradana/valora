import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classifyPermissionRoute,rehearsalDecision} from '../src/permission-runtime-v20.mjs';
import {permissionMutationAllowed} from '../src/permission-workspace-v20.mjs';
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


test('Supervisory cash and stock mutations share the domain role ceiling with the UI',()=>{
 const routes=[
  ['cash','cash/movements'],
  ['stock','stock/adjust/bulk'],
  ['stock','stock/position-1/adjust'],
  ['stock','stock/transfers'],
  ['stock','stock-transfers/transfer-1/receive'],
 ];
 for(const role of ['Teller','Manager','Admin','Compliance','Owner']){
  const user={...actor,role};
  const s={counter:{demo:0},accounts:{[user.id]:user},transactions:[]};
  stagePermissionPolicy(s,'demo');
  // Keep policy/history in sync while installing a synthetic grant for this test.
  for(const policy of [s.permission_policies.demo,s.permission_history[0].policy]){
   policy.roles[role].features.cash='EDITOR';
   policy.roles[role].features.stock='EDITOR';
  }
  const configured=s.permission_policies.demo.roles[role];
  const session={permission_mode:'REHEARSAL',user,permission:{configured}};
  for(const [feature,path] of routes){
   const supervisor=['Manager','Admin'].includes(role);
   assert.equal(classifyPermissionRoute('POST',path).feature,feature);
   assert.deepEqual(rehearsalDecision(s,user,'POST',path),{
    allowed:supervisor,reason:supervisor?'POLICY_ALLOWS':'LEGACY_ROLE_REQUIRED',
   });
   assert.equal(permissionMutationAllowed(session,'POST',path),supervisor);
   const viewer={...session,permission:{configured:{...configured,features:{...configured.features,[feature]:'VIEWER'}}}};
   assert.equal(permissionMutationAllowed(viewer,'POST',path),false);
  }
 }
});

test('Manager accounting Viewer can read the queue but acknowledgment requires Editor and approval',()=>{
 const path='transactions/tx-1/operational-review';
 for(const [role,level,approve,read,write] of [
  ['Manager','NONE',false,false,false],
  ['Manager','VIEWER',false,true,false],
  ['Manager','EDITOR',false,true,false],
  ['Manager','EDITOR',true,true,true],
  ['Admin','EDITOR',true,false,false],
 ]){
  const user={...actor,role};
  const s={counter:{demo:0},accounts:{[user.id]:user},transactions:[record]};
  stagePermissionPolicy(s,'demo');
  for(const policy of [s.permission_policies.demo,s.permission_history[0].policy]){
   policy.roles[role].features.accounting=level;
   policy.roles[role].advanced['accounting.approve']=approve;
  }
  const session={permission_mode:'REHEARSAL',user,permission:{configured:s.permission_policies.demo.roles[role]}};
  assert.equal(rehearsalDecision(s,user,'GET','accounting/operational-reviews').allowed,read);
  assert.equal(rehearsalDecision(s,user,'POST',path).allowed,write);
  assert.equal(permissionMutationAllowed(session,'POST',path),write);
 }
});


test('Classic accounting uses the same permission-checked Manager acknowledgment panel',()=>{
 const shell=readFileSync(new URL('../app/components/valora.jsx',import.meta.url),'utf8');
 const finance=readFileSync(new URL('../app/components/finance.jsx',import.meta.url),'utf8');
 const classic=shell.match(/<V20FinanceWorkspace theme="classic"[^\n]+<\/V20FinanceWorkspace>/)?.[0];
 assert.match(classic??'',/page==='accounting'&&role==='Manager'&&session.permission_mode==='REHEARSAL'&&<OperationalReviewPanel/);
 assert.match(classic,/correctionAllowed=\{canUseAdvancedPermission\(session,'accounting','accounting\.approve'\)\}/);
 assert.match(finance,/export function OperationalReviewPanel/);
 assert.match(finance,/!correctionAllowed\|\|!directory\.can_review/);
});
