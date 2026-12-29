import test from 'node:test';import assert from 'node:assert/strict';
import {MANUAL_VERSION,MANUAL_UPDATED_AT,NOTIFICATION_DELIVERY,getManualSection,listManualSections,manualForContext,manualManifest,searchManual,validateNotification} from '../src/help-manual.mjs';
const err=(fn,code)=>assert.throws(fn,e=>e.code===code);

test('DG-09 manifest carries version/updated date and role-scoped sections',()=>{
  const m=manualManifest('teller');
  assert.equal(m.version,MANUAL_VERSION);assert.equal(m.updated_at,MANUAL_UPDATED_AT);assert.equal(m.role,'Teller');
  assert.ok(m.sections.every(s=>s.roles.includes('Teller')&&s.version===MANUAL_VERSION&&s.updated_at===MANUAL_UPDATED_AT&&s.open_in_new_tab));
  assert.ok(listManualSections('Owner').some(s=>s.id==='owner-monitoring'));
});
test('DG-09 role isolation: compliance-only sections hidden from teller (list, get, search, context)',()=>{
  assert.ok(!listManualSections('Teller').some(s=>s.id.startsWith('compliance-')));
  assert.equal(getManualSection('Teller','compliance-goaml-draft'),null);
  assert.equal(getManualSection('Teller','does-not-exist'),null);
  assert.deepEqual(searchManual('Teller','goAML'),[]);
  assert.deepEqual(manualForContext('Teller','goaml'),[]);
  assert.equal(getManualSection('Compliance','compliance-goaml-draft').id,'compliance-goaml-draft');
  assert.ok(searchManual('Compliance','goaml').some(s=>s.id==='compliance-goaml-draft'));
  assert.ok(manualForContext('Manager','review').some(s=>s.id==='manager-review'));
  assert.deepEqual(manualForContext('Teller','review'),[]);
});
test('DG-09 search/context/role negative cases',()=>{
  err(()=>listManualSections('SuperAdmin'),'INVALID_ROLE');
  err(()=>listManualSections(),'INVALID_ROLE');
  err(()=>searchManual('Teller','x'),'SEARCH_TOO_SHORT');
  err(()=>manualForContext('Teller',''),'INVALID_FIELD');
  assert.ok(searchManual('Teller','stok minus').some(s=>s.id==='teller-import-stock'));
});
test('DG-09 notification contract validates type/severity/roles without send infra',()=>{
  const n=validateNotification({type:'negative_stock_simulation',recipient_roles:['teller','Manager'],title:'Grup stok minus',reference:'IMP-DEMO-1'});
  assert.deepEqual(n,{type:'negative_stock_simulation',severity:'warning',recipient_roles:['Teller','Manager'],
    title:'Grup stok minus',reference:'IMP-DEMO-1',channel:'in_app_only',delivery:NOTIFICATION_DELIVERY});
  assert.match(NOTIFICATION_DELIVERY,/NOT_IMPLEMENTED/);
  err(()=>validateNotification({type:'email_blast',recipient_roles:['Teller'],title:'x'}),'INVALID_NOTIFICATION_TYPE');
  err(()=>validateNotification({type:'system_notice',severity:'urgent',recipient_roles:['Teller'],title:'x'}),'INVALID_SEVERITY');
  err(()=>validateNotification({type:'compliance_review',recipient_roles:['Teller'],title:'x'}),'SCOPE_DENIED');
  err(()=>validateNotification({type:'system_notice',recipient_roles:[],title:'x'}),'INVALID_FIELD');
  err(()=>validateNotification({type:'system_notice',recipient_roles:['Teller'],title:' '}),'INVALID_FIELD');
});
