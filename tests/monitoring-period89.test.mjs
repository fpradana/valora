import test from 'node:test';import assert from 'node:assert/strict';
import {monitoringPeriod,monitoringDateWib,monitoringRanks} from '../src/monitoring-period89.mjs';
import {seed,profiles,run} from '../src/domain.mjs';
test('DEV89 calendar presets respect WIB midnight, Monday, leap dates and year rollover',()=>{
 assert.equal(monitoringDateWib(new Date('2026-12-31T17:00:00Z')),'2027-01-01');
 const p=(k,a)=>monitoringPeriod(k,a);
 assert.deepEqual(p('TODAY','2027-01-01'),{from:'2027-01-01',to:'2027-01-01'});
 assert.deepEqual(p('YESTERDAY','2027-01-01'),{from:'2026-12-31',to:'2026-12-31'});
 assert.deepEqual(p('THIS_WEEK','2027-01-01'),{from:'2026-12-28',to:'2027-01-01'});
 assert.deepEqual(p('LAST_WEEK','2027-01-01'),{from:'2026-12-21',to:'2026-12-27'});
 assert.deepEqual(p('LAST_7','2024-03-01'),{from:'2024-02-24',to:'2024-03-01'});
 assert.deepEqual(p('LAST_30','2024-03-01'),{from:'2024-02-01',to:'2024-03-01'});
 assert.deepEqual(p('THIS_MONTH','2024-02-29'),{from:'2024-02-01',to:'2024-02-29'});
 for(const [k,a] of [['LAST_7','2026-02-29'],['INVALID','2026-12-01'],['CUSTOM','2026-12-01'],['LAST_WEEK','0001-01-01']])assert.equal(p(k,a),null);
});
test('DEV89 rankings preserve exact monetary order, deterministic ties, bound and input; scoped results only',()=>{
 const rows=[{branch:'A',count:2,submitted_idr:'9007199254740993'},{branch:'B',count:3,submitted_idr:'9007199254740992'},{branch:'C',count:3,submitted_idr:'1'},{branch:'D',count:0,submitted_idr:'0'}],before=JSON.stringify(rows);
 assert.deepEqual(monitoringRanks(rows,'submitted_idr').map(r=>r.branch),['A','B','C']);assert.deepEqual(monitoringRanks(rows,'count').map(r=>r.branch),['B','C','A']);assert.equal(monitoringRanks(rows,'submitted_idr')[0].bar_pct,100);assert.equal(JSON.stringify(rows),before);assert.deepEqual(monitoringRanks([],'count'),[]);assert.throws(()=>monitoringRanks(rows,'unknown'));assert.equal(monitoringRanks(Array.from({length:12},(_,i)=>({branch:String(i),count:i+1})),'count').length,10);
 const s=seed(),u=profiles[2],q=monitoringPeriod('LAST_7','2026-12-01');const r=run(s,u,'GET','operations/branches/history',{},q);assert.equal(r.rows.length,7);assert.deepEqual(r.branch_rows.map(x=>x.branch),['JKT']);assert.deepEqual(monitoringRanks(r.branch_rows,'count'),[]);
});
