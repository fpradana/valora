'use client';
import React,{useEffect,useRef,useState} from 'react';
import {Btn,Field,Notice,Panel,Table} from './ui.jsx';

// DG-09: role-scoped user manual + in-app notification center.
// Server filters sections by the authenticated role; hidden sections are
// indistinguishable from unknown ones. No external delivery exists.
export function HelpManual({api}){
 const [manual,Manual]=useState(null),[notes,Notes]=useState(null),
  [query,Query]=useState(''),[busy,Busy]=useState(false),
  [failure,Failure]=useState(''),lock=useRef(false);
 async function load(path){
  if(lock.current)return;lock.current=true;Busy(true);Failure('');
  try{Manual(await api(path));}
  catch(e){if(e.name!=='AbortError')Failure(e.message||'Manual gagal dimuat.');}
  finally{lock.current=false;Busy(false);}
 }
 useEffect(()=>{load('help/manual');
  api('notifications').then(Notes).catch(()=>Notes(null));},[]);
 const search=e=>{e.preventDefault();
  load(query.trim()?('help/manual?q='+encodeURIComponent(query.trim())):'help/manual');};
 return <>
  <Panel title="Manual pengguna" sub={manual?('Versi '+manual.version+' · diperbarui '+manual.updated_at+' · role '+manual.role):'Memuat manual…'}
   extra={<form onSubmit={search} role="search" aria-label="Cari manual">
    <Field label="Cari manual" hideLabel>
     <input type="search" value={query} disabled={busy} placeholder="Cari manual…"
      onChange={e=>Query(e.target.value)} aria-label="Cari manual"/>
    </Field>
    <Btn secondary type="submit" disabled={busy}>Cari</Btn>
   </form>}>
   {failure&&<Notice type="error">{failure}</Notice>}
   {busy&&<p role="status">Memuat manual…</p>}
   {manual&&manual.sections.length===0&&<p>Tidak ada bagian manual yang cocok untuk role Anda.</p>}
   {manual&&manual.sections.map(s=><article key={s.id} className="beta-feedback-item">
    <strong>{s.title}</strong>
    <p>{s.summary}</p>
    <ol>{s.steps.map(step=><li key={step}>{step}</li>)}</ol>
   </article>)}
  </Panel>
  <Panel title="Notifikasi" sub="Dalam aplikasi saja; pengiriman email/SMS/push belum diimplementasikan">
   {notes===null?<p role="status">Memuat notifikasi…</p>:
    <Table columns={['Tingkat','Notifikasi','Jumlah']}
     rows={notes.items.map(i=>[i.severity,i.title,String(i.count)])}/>}
  </Panel>
 </>;
}
