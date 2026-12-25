import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {exactInteger,scopedSum,cashSummaryV20,ledgerSummaryV20,tellerPresentationV20,supportsStockCards,stockAvailablePercent} from '../src/v20-finance-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('financial presentation never rounds large IDR and distinguishes absent from zero',()=>{
 assert.equal(scopedSum([{amount:'900719925474099312345'},{amount:'5'}],r=>r.amount),900719925474099312350n);
 for(const v of [null,undefined,'','1.2',1.5,Number.MAX_SAFE_INTEGER+1])assert.equal(exactInteger(v),null);
 assert.equal(scopedSum([],r=>r.amount),0n);assert.equal(scopedSum(undefined,r=>r.amount),null);assert.equal(scopedSum([{amount:'bad'}],r=>r.amount),null);
});
test('cash summary masks stale values and does not invent pending counts on position tab',()=>{
 const rows=[{amount:'85000000'},{amount:'42000000'}],meta={shifts:[{status:'OPEN'},{status:'CLOSED'}],reconciliations:[]};
 assert.deepEqual(cashSummaryV20(rows,meta),{cash:127000000n,locations:2,shifts:1,pending:null,snapshots:0});
 assert.equal(cashSummaryV20(rows,{...meta,pending:[]}).pending,0);
 assert.ok(Object.values(cashSummaryV20(rows,meta,true)).every(v=>v===null));
});
test('ledger summary calculates exact signed difference and counts only reviewable corrections',()=>{
 const rows=[{lines:[{debit:'900719925474099312345',credit:'900719925474099312346'}]}];
 assert.deepEqual(ledgerSummaryV20(rows,[{status:'REQUESTED'},{status:'APPROVED_PENDING_POLICY'},{status:'REJECTED'}]),{debit:900719925474099312345n,credit:900719925474099312346n,difference:-1n,events:1,corrections:1});
 assert.equal(ledgerSummaryV20(undefined,undefined).difference,null);assert.equal(ledgerSummaryV20([],[]).difference,0n);
 assert.equal(ledgerSummaryV20([{lines:[{debit:'invalid',credit:'0'}]}],[]).difference,null);
});
test('Teller dashboard only exposes authorized new controls and uses scoped counts without conflation',()=>{
 const m=tellerPresentationV20({cash_idr:'0',counts:{all:42,pending:9,draft:3}},{pending_review:2,roleData:{open_shifts:1,recent:[{id:'scoped'}]}},['journal','exchange']);
 assert.equal(m.cash,'0');assert.equal(m.pending,9);assert.equal(m.queue[1].value,2);assert.equal(m.queue[2].value,null);assert.equal(m.queue[2].page,null);assert.equal(m.canStart,true);assert.deepEqual(m.shortcuts,[['journal','Jurnal saya']]);assert.deepEqual(m.recent,[{id:'scoped'}]);
 assert.equal(tellerPresentationV20().canStart,false);
});
test('stock card geometry uses formatted integer quantities and does not manufacture invalid ratios',()=>{
 assert.equal(stockAvailablePercent('1.000','999'),99.9);assert.equal(stockAvailablePercent('900.719.925.474.099.312.345','900.719.925.474.099.312.345'),100);
 for(const [p,a] of [['0','0'],['10','11'],['1.2','1'],['—','1'],['10','-1']])assert.equal(stockAvailablePercent(p,a),null);
 const cols=['Lokasi','Valuta','Pecahan','Grade','Fisik','Reservasi','Tersedia','Kondisi','Detail'];assert.equal(supportsStockCards(cols,[Array(9).fill('x')]),true);assert.equal(supportsStockCards([...cols,'Aksi'],[Array(10).fill('x')]),true);assert.equal(supportsStockCards(cols,[Array(8).fill('x')]),false);
});
test('source adapters retain native transaction callbacks, finance controllers and stock table fallback',()=>{
 const shell=read('app/components/valora.jsx'),role=read('app/components/editions/v20-role-summary.jsx'),teller=read('app/components/editions/v20-teller-desktop.jsx'),fin=read('app/components/editions/v20-finance-workspace.jsx'),table=read('app/components/editions/table.jsx');
 assert.match(role,/desktop&&role==='Teller'/);assert.match(teller,/start\(code\)/);assert.match(teller,/has\(page\)/);assert.match(teller,/go\(q.page\)/);assert.equal((shell.match(/<V20FinanceWorkspace /g)||[]).length,2);assert.equal((shell.match(/<FinanceWorkspace key=/g)||[]).length,2);assert.match(fin,/onSection\('shifts'\)/);assert.match(fin,/onSection\('pending'\)/);assert.match(shell,/<Table stockCards resetKey=/);assert.match(table,/stockAvailable/);assert.match(table,/r\[8\]\}\{r\[9\]/);assert.match(table,/Tampilkan tabel/);
});
