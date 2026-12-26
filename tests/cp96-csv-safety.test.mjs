import test from 'node:test';
import assert from 'node:assert/strict';
import {csvCell72} from '../src/csv-safety72.mjs';
test('CP96 CSV neutralizes formula markers after whitespace and invisible controls',()=>{
 for(const value of ['=1+1','+1','-1','@SUM(A1)','  =1','\u200B=1','\uFEFF+1','\u0000@x','\tplain','\rplain','\nplain'])assert.equal(csvCell72(value),'"\''+value+'"');
});
test('CP96 CSV quotes delimiters and preserves literal text without numeric coercion',()=>{
 for(const value of ['0000123','999999999999999999','A,B','A\nB','  plain','_x0041_'])assert.equal(csvCell72(value),'"'+value+'"');
 assert.equal(csvCell72('A"B'),'"A""B"');
 assert.equal(csvCell72(null),'""');
});
