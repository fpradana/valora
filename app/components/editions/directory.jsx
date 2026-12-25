'use client';
import React from 'react';
import {usePresentationTheme} from './theme.jsx';
// Slots own the existing form state, validation, data, and actions. Each edition owns its page structure.
export function PurityDirectory({kind,heading,actions,metrics,monitoring,filters,reviewFilters,journalFilters,results,importer}){
 return <div className={(kind==='customer'?'v9942-customer-directory':'v9941-journal')+' pu-directory25'} data-page-edition="purity">
  <header className="pu-directory-top25">{heading}{actions&&<div className="pu-directory-command25">{actions}</div>}</header>
  {metrics&&<section className="pu-directory-overview25" aria-label="Ringkasan daftar">{metrics}</section>}
  {monitoring}
  <section className="pu-directory-filter25" aria-label="Filter daftar">{filters}{reviewFilters}{journalFilters}</section>
  <section className="pu-directory-results25" aria-label="Hasil pencarian">{results}</section>
  {importer}
 </div>
}
export function AuraDirectory({kind,heading,actions,metrics,monitoring,filters,reviewFilters,journalFilters,results,importer}){
 return <div className={(kind==='customer'?'v9942-customer-directory':'v9941-journal')+' au-directory25'} data-page-edition="aura">
  <div className="au-directory-intro25">{heading}{actions&&<div className="au-directory-actions25">{actions}</div>}</div>
  {metrics&&<section className="au-directory-overview25" aria-label="Ringkasan daftar">{metrics}</section>}
  {monitoring}
  <div className="au-directory-workspace25"><aside className="au-directory-rail25" aria-label="Filter daftar"><span className="au-directory-index25" aria-hidden="true">01 / FILTER</span>{filters}{reviewFilters}{journalFilters}</aside><section className="au-directory-register25" aria-label="Hasil pencarian"><span className="au-directory-index25" aria-hidden="true">02 / REGISTER</span>{results}</section></div>
  {importer&&<section className="au-directory-import25" aria-label="Import nasabah">{importer}</section>}
 </div>
}
export function DirectoryEdition({theme,...props}){const edition=usePresentationTheme(theme);if(edition==='purity')return <PurityDirectory {...props}/>;if(edition==='aura')return <AuraDirectory {...props}/>;return <div className={props.kind==='customer'?'v9942-customer-directory':'v9941-journal'}>{props.heading}{props.actions}{props.metrics}{props.monitoring}{props.filters}{props.reviewFilters}{props.journalFilters}{props.results}{props.importer}</div>}
