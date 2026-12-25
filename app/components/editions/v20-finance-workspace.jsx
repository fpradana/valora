'use client';
import React from 'react';
import {Btn,money,n} from '../ui';
import {cashSummaryV20,ledgerSummaryV20} from '../../../src/v20-finance-presentation.mjs';
const show=(v,mon=false)=>v==null?'—':mon?money(v):n(v);
function Band({metrics}){return <section className="v20-finance-band" aria-label="Ringkasan finansial">{metrics.map(([label,v,mon])=><article key={label}><span>{label}</span><strong>{show(v,mon)}</strong></article>)}</section>}
export function V20FinanceWorkspace({theme,page,section,rows,meta,blocked,onSection,children}){
 if(page==='cash'){
  const m=cashSummaryV20(rows,meta,blocked),position=!section||section==='position';
  return <div className="v20-finance-workspace" data-v20-finance="cash" data-v20-position={position}>{position&&<>{theme==='classic'?<Band metrics={[["Kas fisik scope",m.cash,true],["Shift terbuka",m.shifts],["Lokasi",m.locations]]}/>:<div className="v20-finance-split"><section className="v20-manager-panel v20-finance-cash"><p>KAS FISIK / IDR</p><strong className="v20-finance-amount">{show(m.cash,true)}</strong><p>Saldo tercatat · seluruh lokasi berizin</p><Btn theme={theme} secondary onClick={()=>onSection('shifts')}>Lihat shift aktif</Btn></section><section className="v20-manager-panel"><h2>Status operasional</h2><dl className="v20-finance-control"><div><dt>Shift terbuka</dt><dd>{show(m.shifts)}</dd></div><div><dt>Lokasi</dt><dd>{show(m.locations)}</dd></div><div><dt>Snapshot rekonsiliasi</dt><dd>{show(m.snapshots)}</dd></div><div><dt>Pembayaran tertunda</dt><dd>{show(m.pending)}</dd></div></dl><Btn theme={theme} secondary onClick={()=>onSection('pending')}>Buka antrean tunai →</Btn></section></div>}{theme==='classic'&&<p className="v20-finance-note">Snapshot rekonsiliasi: {show(m.snapshots)} · pembayaran tertunda diperiksa pada tab Antrean tunai.</p>}{blocked&&<p role="status" className="v20-finance-note">Ringkasan tidak tersedia. Muat ulang data sebelum melanjutkan.</p>}</>}{children}</div>
 }
 const m=ledgerSummaryV20(blocked?null:rows,blocked?null:meta?.cases);
 return <div className="v20-finance-workspace" data-v20-finance="accounting"><Band metrics={[["Total debit",m.debit,true],["Total kredit",m.credit,true],["Antrean koreksi menunggu review",m.corrections]]}/><section className="v20-finance-ledger-context" aria-label="Kontrol ledger"><div><span>Selisih debit − kredit</span><strong>{show(m.difference,true)}</strong></div><div><span>Event settlement / kas</span><strong>{show(m.events)}</strong></div><div><span>HPP final</span><strong>Dikunci</strong></div></section>{children}</div>
}
