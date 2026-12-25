import test from 'node:test';
import assert from 'node:assert/strict';
import {auditEventLabel} from '../src/display-format.mjs';
test('DEV30 friendly audit labels and unknown keys',()=>{assert.equal(auditEventLabel('DRAFT_CREATED'),'Draft dibuat');assert.equal(auditEventLabel('COMPANY_PROFILE_DEMO_CHANGED'),'Profil perusahaan diperbarui');assert.equal(auditEventLabel('__proto__'),'Event sistem')});
