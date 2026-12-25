import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSupplementedWorkspace,workspaceRecoveryState,isWorkspaceSessionFailure} from '../src/v20-workspace-recovery.mjs';
import {refreshAcknowledgedFinance} from '../src/finance-read9927.mjs';
import {refreshAcknowledgedCompliance} from '../src/compliance-read9926.mjs';
import {refreshAcknowledgedCustomer} from '../src/v20-customer-interaction.mjs';

test('settings snapshot waits for required tab supplement, retries GET only',async()=>{
 const calls=[];let fail=true;const api=async p=>{calls.push(p);if(p==='document-types'&&fail)throw Error('offline');return p==='document-types'?[{id:'doc'}]:{branches:[]}};
 await assert.rejects(readSupplementedWorkspace(api,'settings','documents'),/offline/);fail=false;
 assert.deepEqual(await readSupplementedWorkspace(api,'settings','documents'),{data:{branches:[],document_types:[{id:'doc'}]}});
 assert.deepEqual(calls,['admin/workspace','document-types','admin/workspace','document-types']);
});
test('accounting snapshot refuses missing correction read or malformed arrays',async()=>{
 const calls=[];let fail=true;const api=async p=>{calls.push(p);if(p==='corrections'&&fail)throw Error('unavailable');return []};
 await assert.rejects(readSupplementedWorkspace(api,'accounting'),/unavailable/);fail=false;
 assert.deepEqual(await readSupplementedWorkspace(api,'accounting'),{data:[],meta:{cases:[]}});
 assert.deepEqual(calls,['accounting/entries','corrections','accounting/entries','corrections']);await assert.rejects(readSupplementedWorkspace(async()=>({}),'accounting'),/Format ledger/);
});
test('scope fence aborts supplementary read before publishing old workspace',async()=>{
 let checks=0;const paths=[];const api=async p=>{paths.push(p);return []};
 await assert.rejects(readSupplementedWorkspace(api,'accounting',null,()=>{if(++checks===1)throw new DOMException('scope','AbortError')}),{name:'AbortError'});assert.deepEqual(paths,['accounting/entries']);
 await assert.rejects(readSupplementedWorkspace(api,'accounting',null,()=>{if(++checks===3)throw new DOMException('scope','AbortError')}),{name:'AbortError'});
});
test('acknowledged write notice survives repeated GET retry failure but not a different workspace',()=>{
 const previous={page:'accounting',status:'error',acknowledged:true};const loading=workspaceRecoveryState(previous,{page:'accounting',status:'loading'});assert.equal(loading.acknowledged,true);
 const error=workspaceRecoveryState(loading,{page:'accounting',status:'error'});assert.equal(error.acknowledged,true);assert.equal(workspaceRecoveryState(error,{page:'settings',status:'error'}).acknowledged,undefined);assert.equal(workspaceRecoveryState(null,{page:'accounting',status:'error'}).acknowledged,undefined);
});
test('all refresh adapters propagate scope change instead of announcing a saved operation in another scope',async()=>{
 for(const e of [Object.assign(Error('scope'),{status:409,code:'SESSION_SCOPE_CHANGED'}),Object.assign(Error('expired'),{status:401}),new DOMException('cancel','AbortError')]){
  assert.equal(isWorkspaceSessionFailure(e),true);const fail=async()=>{throw e};await assert.rejects(refreshAcknowledgedFinance(fail),v=>v===e);await assert.rejects(refreshAcknowledgedCompliance(fail),v=>v===e);await assert.rejects(refreshAcknowledgedCustomer(fail,()=>assert.fail('wrong scope')),v=>v===e);
 }
 assert.equal(isWorkspaceSessionFailure(Error('network')),false);
});
test('both edition branches route compliance and ledger refresh through acknowledged read recovery',()=>{
 const shell=readFileSync(new URL('../app/components/valora.jsx',import.meta.url),'utf8');const finance=readFileSync(new URL('../app/components/finance.jsx',import.meta.url),'utf8');
 assert.equal((shell.match(/reload=\{reloadScopedAfterWrite\}/g)||[]).length,4);assert.equal((shell.match(/readBlocked=\{financeReadBlocked\}/g)||[]).length>=2,true);assert.match(shell,/readSupplementedWorkspace\(api,p,targetTab,checkRead\)/);assert.match(finance,/disabled=\{readBlocked\|\|!correctionAllowed\|\|x.status!=='REQUESTED'\}/);
});
