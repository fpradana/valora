'use client';
import React from 'react';
import {usePresentationTheme} from './theme.jsx';
import {PurityIcon,AuraIcon} from './iconography.jsx';

// Shared values and callbacks, independent presentation trees.
export function MonitorSummary({theme,locations,stock,cash,children}){
 const edition=usePresentationTheme(theme);
 if(edition==='classic')return children;
 if(edition==='purity')return <section className="pu29-monitor-summary" aria-label="Posisi operasional cabang"><article><span className="pu29-summary-icon"><PurityIcon name="home" size={19}/></span><div><small>Loket aktif</small><strong>{locations}</strong></div></article><article><span className="pu29-summary-icon"><PurityIcon name="stock" size={19}/></span><div><small>Posisi stok rendah</small><strong>{stock}</strong></div></article><article><span className="pu29-summary-icon"><PurityIcon name="cash" size={19}/></span><div><small>Kas IDR</small><strong>{cash}</strong></div></article></section>;
 return <section className="au29-monitor-summary" aria-label="Posisi operasional cabang"><div className="au29-cash-focus"><span><AuraIcon name="cash" size={17}/> Kas IDR</span><strong>{cash}</strong></div><dl><div><dt>Loket aktif</dt><dd>{locations}</dd></div><div><dt>Posisi stok rendah</dt><dd>{stock}</dd></div></dl></section>;
}
export function MonitorWorkload({theme,rows,maxWork,children}){
 const edition=usePresentationTheme(theme);
 if(edition==='classic')return children;
 const heading='Antrean operasional per cabang', description='Posisi saat dimuat, bukan tren waktu. Skala bersama menurut jumlah antrean tertinggi.';
 if(edition==='purity')return <section className="pu29-workload" aria-label="Distribusi antrean per cabang"><header><span className="pu29-summary-icon"><PurityIcon name="chart" size={20}/></span><div><h3>{heading}</h3><p>{description}</p></div></header><div className="pu29-legend"><span><i/>Review tertunda</span><span><i/>Serah fisik tertunda</span></div><div className="pu29-plot">{rows.map(x=>{const review=Number(x.pending_review||0),handover=Number(x.pending_handover||0);return <div className="pu29-branch" key={x.branch}><strong>{x.branch}</strong><div className="pu29-track-pair"><div aria-label={`${review} review`}><i style={{width:`${review/maxWork*100}%`}}/><b>{review}</b></div><div aria-label={`${handover} serah fisik`}><i style={{width:`${handover/maxWork*100}%`}}/><b>{handover}</b></div></div><span className="pu29-total">{review+handover}</span></div>})}</div></section>;
 return <section className="au29-workload" aria-label="Distribusi antrean per cabang"><header><div><h3>{heading}</h3><p>{description}</p></div><AuraIcon name="chart" size={24}/></header><div className="au29-legend"><span><i/>Review tertunda</span><span><i/>Serah fisik tertunda</span></div><ol>{rows.map(x=>{const review=Number(x.pending_review||0),handover=Number(x.pending_handover||0);return <li key={x.branch}><div className="au29-branch-name"><strong>{x.branch}</strong><small>{x.name}</small></div><div className="au29-branch-data"><div className="au29-track" aria-label={`${review} review, ${handover} serah fisik`}><i style={{width:`${review/maxWork*100}%`}}/><i style={{width:`${handover/maxWork*100}%`}}/></div><div className="au29-readouts"><span>Review <b>{review}</b></span><span>Serah fisik <b>{handover}</b></span></div></div><strong className="au29-total">{review+handover}</strong></li>})}</ol></section>;
}
export function AuditSearch({theme,field,reset,submit,context,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 if(edition==='purity')return <section className="pu29-audit-search" aria-label="Pencarian jejak audit"><div className="pu29-audit-controls">{field}<div className="pu29-audit-actions">{reset}{submit}</div></div><p className="pu29-audit-context"><PurityIcon name="search" size={15}/>{context}</p></section>;
 return <section className="au29-audit-search" aria-label="Pencarian jejak audit"><div className="au29-audit-top"><div className="au29-audit-intro"><AuraIcon name="search" size={23}/><span>Temukan event</span></div><div className="au29-audit-field">{field}</div></div><div className="au29-audit-footer"><p>{context}</p><div>{reset}{submit}</div></div></section>;
}
export function AuditEvent({theme,label,value,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 if(edition==='purity')return <span className="pu29-audit-event"><span className="pu29-event-icon"><PurityIcon name="journal" size={16}/></span><span><strong>{label}</strong><small>{value}</small></span></span>;
 return <span className="au29-audit-event"><strong>{label}</strong><small>{value}</small></span>;
}
export function GuideSteps({theme,steps,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 if(edition==='purity')return <ol className="pu29-guide">{steps.map((step,i)=><li key={step}><span className="pu29-guide-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><p>{step}</p><PurityIcon name={['check','journal','shield'][i%3]} size={18}/></li>)}</ol>;
 return <ol className="au29-guide">{steps.map((step,i)=><li key={step}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><p>{step}</p></li>)}</ol>;
}
