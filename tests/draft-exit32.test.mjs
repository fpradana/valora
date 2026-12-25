import test from 'node:test';
import assert from 'node:assert/strict';
import {runDraftExit} from '../src/draft-save.mjs';

// Model the synchronous non-reentrant gate used by Valora.call, with errors
// propagated here so failure ordering can be asserted.
function harness(){let busy=false,entered=0;return {async call(fn){if(busy)return;busy=true;entered++;try{return await fn()}finally{busy=false}},get busy(){return busy},get entered(){return entered}}}
test('DEV32 save and exit runs once under non-reentrant gate, persists before navigation',async()=>{const h=harness(),events=[];let release;const held=new Promise(r=>release=r);const save=async()=>{events.push('save');await held;events.push('persisted')};const exit=async()=>{assert.equal(h.busy,true);events.push('exit')};const run=runDraftExit(h.call,save,exit);assert.deepEqual(events,['save']);await runDraftExit(h.call,save,exit);assert.equal(h.entered,1);release();await run;assert.deepEqual(events,['save','persisted','exit']);assert.equal(h.busy,false)});
test('DEV32 failed save retains editor and releases gate for retry',async()=>{const h=harness();let exits=0;await assert.rejects(runDraftExit(h.call,async()=>{throw Error('API save failed')},async()=>{exits++}),/API save failed/);assert.equal(exits,0);assert.equal(h.busy,false);await runDraftExit(h.call,async()=>{},async()=>{exits++});assert.equal(exits,1);assert.equal(h.entered,2)});
test('DEV32 navigation failure after save propagates, does not replay mutation automatically',async()=>{const h=harness();let saves=0;await assert.rejects(runDraftExit(h.call,async()=>{saves++},async()=>{throw Error('reload failed')}),/reload failed/);assert.equal(saves,1);assert.equal(h.busy,false)});
