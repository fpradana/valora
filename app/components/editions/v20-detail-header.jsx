'use client';
import React from 'react';
import {Badge,money} from '../ui';
// Summary of the current scoped transaction, not proof of payment or settlement.
export function V20DetailHeading({theme,heading,transaction:t}){
 return <div className="v20-detail-heading" data-v20-edition={theme}>
  {heading}
  <section className="v20-detail-hero" aria-label="Ringkasan nilai rencana transaksi">
   <div className="v20-detail-hero-value"><span>{t.direction==='BNS'?'Rencana tagihan IDR':t.direction==='BNB'?'Rencana pembayaran IDR':'Total rencana IDR'}</span><strong>{t.total_idr==null?'—':money(t.total_idr)}</strong><small>{t.invoice_no||'Draft'} · {t.direction||'—'} · nilai snapshot, bukan realisasi</small></div>
   <dl className="v20-detail-hero-status">{[['Workflow',t.workflow],['Review',t.review],['Pembayaran',t.payment]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value==null?'—':<Badge theme={theme} value={value}/>}</dd></div>)}</dl>
  </section>
 </div>
}
