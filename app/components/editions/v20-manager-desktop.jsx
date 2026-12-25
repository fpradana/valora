'use client';
import React from 'react';
import {Btn,Table,money,n} from '../ui';
import {VolumeChart} from '../product10.jsx';
import {formatWib} from '../../../src/display-format.mjs';
import {managerPriorityV20} from '../../../src/v20-workspace-presentation.mjs';
const display=(v,kind)=>v==='—'?'—':kind==='money'?money(v):n(v);
// Desktop Manager reference: 15:448, 55:1325, 55:3057. Native scoped data only.
export function V20ManagerDesktop({theme,user,data,analytics,model,actions,go,children}){
 const priority=managerPriorityV20(data,analytics,actions),days=(analytics.days||[]).slice(-7);
 const metrics=model.metrics;
 const heading=theme==='classic'?'Dashboard Manager':theme==='purity'?'Monitoring operasional':'Kendali cabang.';
 const priorityPanel=<section className="v20-manager-panel v20-manager-priority"><h2>{theme==='aura'?'Prioritas hari ini':'Prioritas cabang'}</h2><p>Data dalam scope aktif</p><ul>{priority.map(item=><li key={item.label}>{item.page?<button type="button" onClick={()=>go(item.page)}><span>{item.label}</span><strong>{display(item.value)}</strong><span aria-hidden="true">→</span></button>:<div><span>{item.label}</span><strong>{display(item.value)}</strong></div>}</li>)}</ul></section>;
 const chart=<section className="v20-manager-panel v20-manager-chart"><h2>{theme==='aura'?'Aktivitas 7 hari':theme==='purity'?'Volume per hari':'Aktivitas transaksi'}</h2><p>Volume pengajuan · hingga 7 hari aktif · IDR</p><VolumeChart days={days} theme={theme}/></section>;
 const branches=<section className="v20-manager-panel v20-manager-branches"><h2>{theme==='classic'?'Monitoring cabang':'Kinerja cabang'}</h2><p>Volume diajukan · bukan laba atau pendapatan</p><Table theme={theme} columns={['Cabang','Jumlah transaksi','Volume IDR']} rows={model.rows.map(r=>[r.label,display(r.value),display(r.detail,'money')])}/></section>;
 const band=<section className="v20-manager-metrics" aria-label="Ringkasan indikator">{metrics.map(m=><article key={m.label}><span>{m.label}</span><strong>{display(m.value,m.kind)}</strong></article>)}</section>;
 return <div className="v20-manager-desktop" data-v20-edition={theme}><header className="v20-role-heading"><p>MANAGER / SCOPE BERIZIN · SIMULASI</p><h1>{heading}</h1><span>{data.as_of?formatWib(data.as_of):'Waktu pembaruan belum tersedia'} · {user.branch||'Seluruh unit berizin'}</span></header>{theme==='aura'?<div className="v20-manager-studio">{priorityPanel}{band}{branches}{chart}</div>:<>{band}<div className="v20-manager-split">{chart}{priorityPanel}</div>{branches}</>}<details className="v20-role-details"><summary>Analisis lengkap & akses cepat</summary><div className="v20-role-detail-content">{children}</div></details></div>
}
