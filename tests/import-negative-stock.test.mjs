import test from 'node:test';import assert from 'node:assert/strict';
import {simulateImportNegativeStock} from '../src/import-negative-stock.mjs';
const err=(fn,code)=>assert.throws(fn,e=>e.code===code);

test('DG-12 simulation flags negative-after per group/denomination and queues correction',()=>{
  const r=simulateImportNegativeStock({reference:'IMP-DEMO-1',reason:'Import sintetis',
    positions:[{group:'JKT',currency:'USD',denomination:'100',pieces:'5',unit_value_idr:'1600000'},
               {group:'JKT',currency:'USD',denomination:'50',pieces:'10'}],
    lines:[{group:'JKT',currency:'USD',denomination:100,direction:'BNS',pieces:'8',reference:'LINE-1',reason:'Penjualan import melebihi stok'},
           {group:'JKT',currency:'USD',denomination:50,direction:'BNB',pieces:'2'}]});
  assert.equal(r.simulation_only,true);assert.equal(r.posting_permitted,false);assert.equal(r.negative_posting_permitted,false);
  const usd100=r.groups.find(g=>g.denomination==='100');
  assert.deepEqual([usd100.before_pieces,usd100.delta_pieces,usd100.after_pieces,usd100.negative_after,usd100.shortfall_pieces],['5','-8','-3',true,'3']);
  assert.deepEqual([usd100.before_value_idr,usd100.delta_value_idr,usd100.after_value_idr],['8000000','-12800000','-4800000']);
  assert.equal(r.groups.find(g=>g.denomination==='50').after_pieces,'12');
  assert.equal(r.correction_queue.length,1);
  assert.equal(r.correction_queue[0].status,'PENDING_CORRECTION');
  assert.equal(r.correction_queue[0].reference,'IMP-DEMO-1');
  assert.deepEqual(r.correction_queue[0].line_references,['LINE-1']);
  assert.match(r.correction_queue[0].reason,/melebihi stok/);
  assert.deepEqual(r.summary,{group_count:2,negative_group_count:1,has_negative:true,total_shortfall_pieces:'3'});
});
test('DG-12 exact BigInt arithmetic beyond Number precision; inputs not mutated',()=>{
  const input={reference:'IMP-BIG',positions:[{group:'SBY',currency:'EUR',denomination:'500',pieces:'9007199254740993',unit_value_idr:'9007199254740993'}],
    lines:[{group:'SBY',currency:'EUR',denomination:'500',delta_pieces:'-9007199254740994'}]};
  const before=JSON.stringify(input),r=simulateImportNegativeStock(input);
  assert.equal(r.groups[0].after_pieces,'-1');
  assert.equal(r.groups[0].before_value_idr,String(9007199254740993n*9007199254740993n));
  assert.equal(JSON.stringify(input),before);
});
test('DG-12 unknown position starts at zero; aggregate duplicate positions/lines',()=>{
  const r=simulateImportNegativeStock({reference:'IMP-2',
    positions:[{group:'JKT',currency:'SGD',denomination:'10',pieces:'1'},{group:'JKT',currency:'SGD',denomination:'10',pieces:'2'}],
    lines:[{group:'JKT',currency:'SGD',denomination:'10',direction:'BNS',pieces:'3'},
           {group:'BDG',currency:'SGD',denomination:'10',direction:'BNS',pieces:'1'}]});
  assert.equal(r.groups.find(g=>g.group==='JKT').after_pieces,'0');
  const bdg=r.groups.find(g=>g.group==='BDG');
  assert.equal(bdg.known_position,false);assert.equal(bdg.negative_after,true);
  assert.equal(r.correction_queue[0].reason,'Simulasi import stok minus (DG-12)');
});
test('DG-12 negative cases rejected',()=>{
  const base={reference:'IMP-X',lines:[{group:'JKT',currency:'USD',denomination:'100',direction:'BNS',pieces:'1'}]};
  err(()=>simulateImportNegativeStock({...base,reference:''}),'INVALID_FIELD');
  err(()=>simulateImportNegativeStock({...base,lines:[]}),'INVALID_LINE');
  err(()=>simulateImportNegativeStock({...base,lines:[{...base.lines[0],pieces:'1.5'}]}),'INVALID_INTEGER');
  err(()=>simulateImportNegativeStock({...base,lines:[{...base.lines[0],pieces:1.5}]}),'INVALID_INTEGER');
  err(()=>simulateImportNegativeStock({...base,lines:[{...base.lines[0],direction:'XXX'}]}),'INVALID_DIRECTION');
  err(()=>simulateImportNegativeStock({...base,lines:[{...base.lines[0],pieces:'0'}]}),'INVALID_LINE');
  err(()=>simulateImportNegativeStock({...base,lines:[{group:'JKT',currency:'USD',denomination:'100',delta_pieces:'0'}]}),'INVALID_LINE');
  err(()=>simulateImportNegativeStock({...base,lines:[{...base.lines[0],delta_pieces:'-1'}]}),'AMBIGUOUS_LINE');
  err(()=>simulateImportNegativeStock({...base,positions:[{group:'JKT',currency:'USD',denomination:'100',pieces:'-1'}]}),'INVALID_POSITION');
  err(()=>simulateImportNegativeStock({...base,positions:[{group:'JKT',currency:'USD',denomination:'0',pieces:'1'}]}),'INVALID_DENOMINATION');
  err(()=>simulateImportNegativeStock({...base,positions:[{group:'JKT',currency:'USD',denomination:'100',pieces:'1',unit_value_idr:'10'}],
    lines:[{...base.lines[0],unit_value_idr:'11'}]}),'CONFLICTING_UNIT_VALUE');
});
