import test from 'node:test';
import assert from 'node:assert/strict';
import {historyTarget,sameHistoryEntry,rollbackNavigation} from '../src/workspace-history9920.mjs';
import {tableEmptyProps} from '../src/table-empty9973.mjs';
import {createNativeNavigation} from '../src/native-router9966.mjs';
const route=(path,index,browserIndex,key)=>historyTarget({pathname:path,search:''},{valoraIndex:index},browserIndex,key);
const legal=route('/workspace/settings/legal',3,1,'legal-key'),accounts=route('/workspace/settings/accounts',4,2,'accounts-key');
test('DEV9973 stable history key wins over obsolete numeric positions, including duplicate URLs',async()=>{
 const committed={...legal,browserIndex:0,index:0},calls=[];const nav={entries:()=>[{key:legal.browserKey,sameDocument:true,index:1}],traverseTo:key=>{calls.push(key);return {committed:Promise.resolve(),finished:Promise.resolve()}}};
 const action=rollbackNavigation(committed,accounts,nav,{go:()=>assert.fail('must not use delta')});await action.traversal;assert.deepEqual(calls,[legal.browserKey]);assert.ok(sameHistoryEntry(legal,{...legal,index:99,browserIndex:8}));assert.ok(!sameHistoryEntry(legal,{...legal,browserKey:'different'}));
});
test('DEV9973 missing or cross-document committed entry fails closed rather than jumping elsewhere',()=>{
 for(const entries of [[],[{key:legal.browserKey,sameDocument:false}]])assert.throws(()=>rollbackNavigation(legal,accounts,{entries:()=>entries,traverseTo:()=>assert.fail('unexpected traversal')},{go:()=>assert.fail('unexpected delta')}),/unavailable/);
});
test('DEV9973 legacy rollback still reverses direction and handles unknown index without traversal',()=>{
 const calls=[],history={go:d=>calls.push(d)};const old=route('/workspace/settings/legal',3,1),next=route('/workspace/settings/accounts',4,2);assert.deepEqual(rollbackNavigation(old,next,undefined,history),{traversal:null});assert.deepEqual(calls,[-1]);assert.deepEqual(rollbackNavigation(old,{...next,index:null,browserIndex:undefined},undefined,history),{replace:old.pathname,index:3});
});
test('DEV9973 rejected exact traversal surfaces failure and cannot be treated as successful',async()=>{
 const nav={entries:()=>[{key:legal.browserKey,sameDocument:true}],traverseTo:()=>({committed:Promise.reject(Error('cancelled')),finished:Promise.reject(Error('cancelled'))})};await assert.rejects(rollbackNavigation(legal,accounts,nav,{}).traversal,/cancelled/);
});
test('DEV9973 table empty state supports existing text and structured messages without losing default',()=>{
 const text='Tidak ada transfer dalam perjalanan yang lolos pemeriksaan yang tersedia.';assert.deepEqual(tableEmptyProps(text),{sub:text});assert.deepEqual(tableEmptyProps({title:'Kosong',sub:'Coba filter lain'}),{title:'Kosong',sub:'Coba filter lain'});assert.deepEqual(tableEmptyProps(null),{});assert.deepEqual(tableEmptyProps(undefined),{});
});
test('DEV9973 failed rollback quarantines router and prevents further operations until reset',()=>{
 const faults=[];const nav=createNativeNavigation({read:()=>legal,write:()=>assert.fail('unexpected write'),stamp:()=>legal,onFailure:f=>faults.push(f.reason)});nav.quarantine('history-rollback');assert.equal(nav.request('/workspace/customers'),false);assert.deepEqual(faults,['history-rollback']);assert.equal(nav.pending,false);nav.reset();assert.equal(nav.fault,null);
});
