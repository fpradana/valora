'use client';
import React from 'react';
import {money} from '../ui';
export function V20SettlementSummary({summary}){
 if(!summary)return <p className="v20-settlement-invalid" role="alert">Alokasi tidak dapat diverifikasi. Muat ulang detail sebelum mencatat pembayaran.</p>;
 if(!summary.rows.length)return <p className="v20-settlement-empty">Belum ada alokasi pembayaran. Nilai rencana bukan realisasi.</p>;
 const metrics=[['Total alokasi',summary.allocated],['Realisasi tercatat',summary.realized],['Sisa alokasi',summary.remaining]];
 return <div className="v20-settlement-overview"><dl aria-label="Ringkasan alokasi pembayaran">{metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}</dl>{summary.difference!=='0'&&<p className="v20-settlement-difference">{summary.differenceLabel}: <strong>{money(summary.difference.startsWith('-')?summary.difference.slice(1):summary.difference)}</strong>. Selisih terhadap rencana, bukan saldo terutang.</p>}<p>Realisasi tercatat bukan bukti pembayaran terverifikasi.</p></div>;
}
