'use client';
import React,{useMemo,useRef,useState} from 'react';
import {Btn,Panel,Table,Notice} from './ui';
import {useScopedRead} from './scoped-read.jsx';
import {formatWib} from '../../src/display-format.mjs';
import {validReconciliationQueue,canResolveReconciliation,reconciliationAcknowledgement} from '../../src/v20-command-recovery.mjs';
export function CommandReconciliation({api,user}){
 const scope=JSON.stringify([user?.id,user?.tenant,user?.branch,user?.location,user?.role]);
 return <ReconciliationWorkspace key={scope} api={api} user={user}/>;
}
function ReconciliationWorkspace({api,user}){
 const validate=useMemo(()=>rows=>validReconciliationQueue(rows,user),[user.id,user.role,user.branch,user.location]);
 const read=useScopedRead(api,'command-reconciliations',{validate}),[busy,Busy]=useState(false),[message,Message]=useState(''),[error,ErrorState]=useState('');
 const gate=useRef(false);
 const resolve=async r=>{
  if(gate.current||read.status!=='success'||!read.data?.some(x=>x.id===r.id)||!canResolveReconciliation(r,user)||!window.confirm('Periksa jurnal terkait terlebih dahulu. Jika kunci belum tercatat, server akan menutupnya secara permanen. Ini bukan pembatalan transaksi atau bukti bahwa tidak ada operasi dengan kunci lain. Lanjutkan?'))return;
  gate.current=true;Busy(true);Message('');ErrorState('');
  try{const result=await api('command-reconciliations/'+r.id+'/resolve','POST',{confirm:true});Message(reconciliationAcknowledgement(result,r.id));}
  catch(e){if(e?.name!=='AbortError')ErrorState(e.message||'Penyelesaian belum terverifikasi. Periksa jurnal.');}
  finally{read.refresh();gate.current=false;Busy(false);}
 };
 return <Panel title="Rekonsiliasi operasi" sub="Admin independen · kunci operasi · simulasi" extra={<Btn secondary disabled={busy||read.status==='loading'} onClick={read.refresh}>Muat ulang</Btn>}><p className="muted">Permintaan berasal dari operator. Penutupan kunci tidak membatalkan transaksi yang sudah tercatat dan tidak membuktikan tidak adanya operasi lain.</p>{message&&<Notice>{message}</Notice>}{error&&<Notice type="error">{error}</Notice>}{read.status==='loading'?<p role="status">Memuat antrean rekonsiliasi…</p>:read.status==='error'?<Notice type="error">{read.error} {message?'Penyelesaian sudah tercatat; muat ulang antrean tanpa mengulang tindakan.':'Periksa jurnal sebelum melakukan tindakan lain.'}</Notice>:read.data?.length?<Table columns={['Pemohon','Scope','Waktu','Status','Aksi']} rows={read.data.map(r=>[r.actor,[r.branch,r.location].filter(Boolean).join(' / ')||'Tenant',formatWib(r.at),({UNKNOWN:'Belum tercatat',SUCCEEDED:'Tercatat',SEALED:'Ditutup',SCOPE_CONFLICT:'Scope berubah'})[r.state],<Btn secondary disabled={busy||!canResolveReconciliation(r,user)} onClick={()=>resolve(r)}>Selesaikan</Btn>])}/>:<p className="muted">Tidak ada permintaan rekonsiliasi terbuka.</p>}</Panel>
}
