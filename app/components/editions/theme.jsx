'use client';
import React from 'react';
import {normalizeTheme} from '../../../src/theme-preference.mjs';
// A single observer, shared by subscribers. Explicit theme always wins (previews and tests).
let observer;const listeners=new Set();
const read=()=>typeof document==='undefined'?'classic':normalizeTheme(document.documentElement.dataset.valoraTheme);
function subscribe(fn){listeners.add(fn);if(!observer&&typeof MutationObserver!=='undefined'){observer=new MutationObserver(()=>{for(const listener of listeners)listener()});observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-valora-theme']})}return()=>{listeners.delete(fn);if(!listeners.size&&observer){observer.disconnect();observer=undefined}}}
export function usePresentationTheme(theme){const active=React.useSyncExternalStore(subscribe,read,()=> 'classic');return theme===undefined?active:normalizeTheme(theme)}
