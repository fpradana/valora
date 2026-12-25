'use client';
import React,{useSyncExternalStore} from 'react';
import {Btn,money,n} from '../ui';
import {formatWib} from '../../../src/display-format.mjs';
import {V20TellerDesktop} from './v20-teller-desktop.jsx';
import {V20DesktopRole} from './v20-desktop-role.jsx';
import {V20ManagerDesktop} from './v20-manager-desktop.jsx';
import {roleSummaryV20} from '../../../src/v20-role-summary.mjs';
// Responsive dashboard content reference: V2.0 Manager/Owner/Compliance/Admin.
// Keep the existing authenticated shell, native routes, and detailed analytics.
const media='(min-width: 1000px) and (max-width: 1280px)';
function subscribe(fn){const m=window.matchMedia(media);m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const snapshot=()=>window.matchMedia(media).matches;
const desktopMedia='(min-width: 1281px)';
function subscribeDesktop(fn){const m=window.matchMedia(desktopMedia);m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const desktopSnapshot=()=>window.matchMedia(desktopMedia).matches;
const display=(value,kind)=>value==='—'?'—':kind==='money'?money(value):n(value);
export function V20RoleWorkspace({theme,role,user,data,analytics,actions,go,start,capabilities=[],onSwitchAccount,children}){
 const compact=useSyncExternalStore(subscribe,snapshot,()=>false);
 const desktop=useSyncExternalStore(subscribeDesktop,desktopSnapshot,()=>false);
 if(desktop&&role==='Teller'&&typeof start==='function')return <V20TellerDesktop {...{theme,user,data,analytics,capabilities,go,start}}>{children}</V20TellerDesktop>;
 const model=roleSummaryV20(role,data,analytics,actions);
 if(desktop&&role==='Manager'&&model)return <V20ManagerDesktop {...{theme,user,data,analytics,model,actions,go}}>{children}</V20ManagerDesktop>;
 if(desktop&&model&&['Owner','Compliance','Admin'].includes(role))return <V20DesktopRole {...{role,theme,user,data,analytics,model,actions,go}}>{children}</V20DesktopRole>;
 if(!compact||!model)return children;
 const title=model.title;
 return <div className="v20-role-workspace" data-v20-role={role.toLowerCase()} data-v20-edition={theme}>
  <header className="v20-role-heading"><p>{role.toUpperCase()} / SCOPE BERIZIN · SIMULASI</p><h1>{title}</h1><span>{data.as_of?formatWib(data.as_of):'Waktu pembaruan belum tersedia'} · {user.branch||'Seluruh unit berizin'}{user.location?' / '+user.location:''}</span></header>
  <section className="v20-role-metrics" aria-label="Ringkasan indikator">{model.metrics.map(item=><article key={item.label}><span>{item.label}</span><strong>{display(item.value,item.kind)}</strong></article>)}</section>
  <section className="v20-role-card" aria-label={model.section}><h2>{model.section}</h2><p>Ringkasan sesuai kewenangan</p>{model.rows.length?<ul className="v20-role-register">{model.rows.map((row,i)=><li key={row.label+'-'+i}><strong>{row.label}</strong><span>{display(row.value)}{row.unit&&row.value!=='—'?' '+row.unit:''}</span><strong>{row.kind==='money'?display(row.detail,'money'):row.detail}</strong></li>)}</ul>:<p>Belum ada data cabang dalam scope aktif.</p>}</section>
  <section className="v20-role-card v20-role-priority" aria-label="Prioritas dan tindakan"><strong>{model.note}</strong><div className="v20-role-actions">{model.primary&&<Btn theme={theme} onClick={()=>go(model.primary.page)}>{model.primary.label} →</Btn>}{onSwitchAccount&&<Btn theme={theme} secondary onClick={onSwitchAccount}>Ganti akun demo</Btn>}</div></section>
  <details className="v20-role-details"><summary>Analisis lengkap & akses cepat</summary><div className="v20-role-detail-content">{children}</div></details>
 </div>
}
