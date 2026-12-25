'use client';
import {EditionRegion} from './editions/region.jsx';
import React,{useEffect,useState,useRef} from 'react';
import {Btn,Notice} from './ui';
import {parseIdleStatus} from '../../src/idle-ui9988.mjs';
// The countdown is advisory only. Server clock and persisted expiry remain authoritative.
export function IdleSession({initial,api,blocked}){
 const [snapshot,Snapshot]=useState(()=>({data:parseIdleStatus(initial),at:performance.now()}));
 const [tick,Tick]=useState(0),[busy,Busy]=useState(false),[error,ErrorText]=useState('');const lock=useRef(false),mounted=useRef(false),checked=useRef(false);
 useEffect(()=>{mounted.current=true;const id=setInterval(()=>Tick(x=>x+1),1000);return()=>{mounted.current=false;clearInterval(id)}},[]);
 const remaining=Math.max(0,snapshot.data.remaining_ms-Math.max(0,performance.now()-snapshot.at));
 const refresh=async extend=>{if(lock.current)return;lock.current=true;Busy(true);ErrorText('');const started=performance.now();try{const raw=await api(extend?'auth/session/extend':'auth/session/status',extend?'POST':'GET',extend?{}:undefined);if(mounted.current){Snapshot({data:parseIdleStatus(raw),at:started});checked.current=false}}catch(e){if(mounted.current)ErrorText(extend?'Hasil perpanjangan belum dapat dipastikan. Periksa status sesi sebelum mencoba kembali.':'Status sesi belum dapat diperiksa. Muat ulang jika koneksi kembali.')}finally{lock.current=false;if(mounted.current)Busy(false)}};
 useEffect(()=>{if(remaining===0&&!checked.current&&!blocked&&!lock.current){checked.current=true;void refresh(false)}},[tick,remaining,blocked]);
 const warning=remaining<=60000;
 return <section aria-label="Masa berlaku sesi" className="v9988-session"><p className="muted">Sisa masa sesi: {Math.ceil(remaining/1000)} detik. Perpanjang secara eksplisit sebelum berakhir.</p>{warning&&<Notice type="warn">{remaining===0?'Batas waktu sesi tercapai. Server akan memeriksa status sesi.':'Sesi hampir berakhir. Simpan perubahan sebelum melanjutkan.'}</Notice>}{error&&<Notice type="error">{error}</Notice>}<EditionRegion as="div" kind="actions" className="actions"><Btn secondary disabled={busy||blocked||remaining===0||!!error} onClick={()=>void refresh(true)}>Perpanjang sesi</Btn>{error&&<Btn secondary disabled={busy||blocked} onClick={()=>void refresh(false)}>Periksa status sesi</Btn>}</EditionRegion></section>
}
