import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fieldAccessibility,mergeIdRefs} from '../src/field-accessibility9974.mjs';
test('DEV9974 composed field preserves caller and child descriptions and appends inline feedback without duplicate IDs',()=>{
 const {attributes}=fieldAccessibility({props:{'aria-describedby':'context  shared'},child:{'aria-describedby':'shared child'},uid:'f',label:'Nominal',error:'Invalid',helper:'IDR'});
 assert.equal(attributes['aria-describedby'],'context shared child f-error f-help');assert.equal(attributes['aria-invalid'],true);assert.equal(attributes['aria-label'],'Nominal');
});
test('DEV9974 external invalid state and field key survive child composition',()=>{
 const {attributes}=fieldAccessibility({child:{id:'original','aria-invalid':'grammar','data-field-key':'amount','aria-label':'Nominal IDR'},uid:'generated',label:'Nominal'});
 assert.equal(attributes.id,'original');assert.equal(attributes['aria-invalid'],'grammar');assert.equal(attributes['data-field-key'],'amount');assert.equal(attributes['aria-label'],'Nominal IDR');
});
test('DEV9974 native required state is consistent with explicit false override and child required',()=>{
 assert.equal(fieldAccessibility({child:{required:true},uid:'f'}).attributes.required,true);
 const f=fieldAccessibility({child:{required:true},required:false,uid:'f'});assert.equal(f.mandatory,false);assert.equal(f.attributes.required,undefined);
 assert.equal(fieldAccessibility({required:true,uid:'f'}).attributes['aria-required'],true);
});
test('DEV9974 empty ID references and cleared errors do not leave stale generated references',()=>{
 assert.equal(mergeIdRefs('',false,null,undefined,'  '),undefined);
 assert.equal(fieldAccessibility({uid:'f',error:'wrong'}).attributes['aria-describedby'],'f-error');
 assert.equal(fieldAccessibility({uid:'f'}).attributes['aria-describedby'],undefined);
});
