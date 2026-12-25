'use client';
import React,{useEffect,useRef,useState} from 'react';
import {workspaceMenuMatches,workspaceMenuFocusIndex} from '../../../src/v20-navigation-presentation.mjs';
// Only menu labels in the current capability list are searchable. No data fetch or mutation.
export function V20MenuSearch({theme,Icon,capabilities,labels,onNavigate,disabled}){
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false);const root=useRef(null),input=useRef(null),listId=React.useId();
 const matches=workspaceMenuMatches(query,capabilities,labels);
 useEffect(()=>{const handle=e=>{if(disabled||!((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||document.querySelector('dialog[open]')||root.current?.closest('[inert]')||!input.current?.getClientRects().length)return;e.preventDefault();input.current.focus();setOpen(true)};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[disabled]);
 useEffect(()=>{if(disabled)setOpen(false)},[disabled]);
 return <div ref={root} className="v20-menu-command" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(disabled||e.nativeEvent?.isComposing)return;if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();input.current.focus();setOpen(false);return}if(!open||!query.trim()||!matches.length)return;const buttons=Array.from(root.current.querySelectorAll('.v20-menu-results button:not(:disabled)'));const current=e.target===input.current?-1:buttons.indexOf(e.target);if(current<0&&e.target!==input.current)return;const next=workspaceMenuFocusIndex(e.key,current,buttons.length);if(next!==null){e.preventDefault();(next===-1?input.current:buttons[next])?.focus();return}if(e.key==='Enter'&&e.target===input.current&&buttons.length===1){e.preventDefault();buttons[0].click()}}}>
  <div className="v20-menu-command-field"><Icon name="search" size={17} theme={theme}/><input ref={input} type="search" aria-label={theme==='aura'?'Cari workspace':'Cari menu workspace'} aria-controls={open&&query.trim()?listId:undefined} placeholder={theme==='aura'?'Cari workspace':'Cari menu'} disabled={disabled} value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true)}}/><kbd aria-hidden="true">Ctrl K</kbd></div>
  {open&&query.trim()&&<div id={listId} className="v20-menu-results" aria-label="Hasil pencarian menu"><span className="v993-sr-only" role="status">{matches.length} menu ditemukan.</span>{matches.length?<ul>{matches.map(m=><li key={m.key}><button type="button" disabled={disabled} onClick={()=>{setOpen(false);setQuery('');onNavigate(m.key)}}><Icon name={m.icon} size={16} theme={theme}/><span>{m.label}</span></button></li>)}</ul>:<p>Menu tidak ditemukan.</p>}</div>}
 </div>
}
