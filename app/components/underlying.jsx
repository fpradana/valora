'use client';
import {EditionRegion} from './editions/region.jsx';
import React,{useState,useMemo} from 'react';
import {Btn,Panel,Field,Select,Table,Notice,UploadField} from './ui.jsx';
import {useEditorGuard} from './navigation-guard.jsx';
import {underlyingEditorDirty,underlyingFileError,underlyingMetadata,underlyingFieldFailure} from '../../src/editor-ux9947.mjs';
import {download10,xlsxDownload} from './file-download.jsx';
import {makeReportPdf} from '../../src/report-pdf.mjs';
import {formatWib} from '../../src/display-format.mjs';
import {validUnderlyingDirectory,underlyingFilterDirty,underlyingEmpty,validateUnderlyingPreview} from '../../src/underlying-read9950.mjs';
import {useScopedRead} from './scoped-read.jsx';
import {underlyingRouteState,underlyingRouteQuery} from '../../src/aux-route9952.mjs';
import {optionalRanges} from '../../src/client-interaction996.mjs';
const types=[['DECLARATION','Surat pernyataan'],['UNDERLYING_FORM','Formulir underlying'],['INVOICE_DEMO','Invoice sintetis'],['OTHER_DEMO','Dokumen demo lainnya']];
const label=v=>types.find(x=>x[0]===v)?.[1]||v;
export function UnderlyingDocuments({t,user,api,call,busy,guard}){
 const [file,F]=useState(null),[kind,K]=useState(types[0][0]),[fileError,FE]=useState(''),[actionError,AE]=useState(''),[saved,Saved]=useState(false),[preview,P]=useState(null);
 const path='transactions/'+t.id+'/underlying-documents';const validate=useMemo(()=>rows=>underlyingMetadata(rows,t.id),[t.id]);const read=useScopedRead(api,path,{validate});const rows=read.data;
 const allowed=user.role==='Teller'&&t.creator===user.id&&t.workflow==='DRAFT'&&t.scenario==='REVIEW'&&!!t.customer_id;
 useEditorGuard(guard,underlyingEditorDirty(allowed,file,kind,types[0][0]));
 const refresh=()=>{P(null);AE('');read.refresh()};
 const save=()=>{FE('');AE('');P(null);Saved(false);const invalid=underlyingFileError(file);if(invalid){FE(invalid);return}call(async()=>{
  let content;try{content=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}catch{FE('File harus TXT UTF-8 yang valid.');return}
  if(!content.startsWith('DEMO DOCUMENT\n')){FE('Baris pertama harus DEMO DOCUMENT.');return}
  await api(path,'POST',{synthetic:true,expected_version:t.version,document_type:kind,file_name:file.name,content});F(null);K(types[0][0]);Saved(true);refresh();
 },(message,error)=>{if(underlyingFieldFailure(error))FE(message);else AE(message)},true)};
 return <Panel title="Dokumen underlying sintetis" sub="TXT demo · terpisah dari checklist dan KYC" extra={<Btn secondary disabled={busy||read.status==='loading'} onClick={refresh}>Muat ulang</Btn>}>
 <Notice>Hanya teks sintetis. Jangan unggah data asli. Penyimpanan dokumen tidak melengkapi checklist atau menyetujui transaksi.</Notice>
 {saved&&<p role="status">Dokumen berhasil disimpan.</p>}{read.status==='loading'&&<p role="status">Memuat daftar dokumen underlying…</p>}
 {read.error&&<Notice type="error">{saved?'Dokumen sudah tersimpan. Daftar gagal diperbarui; jangan ulangi penyimpanan. ':'Daftar dokumen gagal dimuat. '}{read.error}</Notice>}{actionError&&<Notice type="error">{actionError}</Notice>}
 {allowed&&<EditionRegion as="div" kind="stack" className="stack"><Select required label="Jenis dokumen" value={kind} disabled={busy} onChange={e=>K(e.target.value)} options={types}/><UploadField file={file} onFile={v=>{F(v);FE('');AE('');Saved(false);P(null)}} disabled={busy} label="File underlying sintetis" accept=".txt,text/plain" hint="DEMO-*.txt · UTF-8 · maks. 8 KiB" error={fileError}/><EditionRegion as="div" kind="actions" className="actions"><Btn disabled={busy||read.status!=='success'} onClick={save}>Simpan dokumen sintetis</Btn></EditionRegion></EditionRegion>}
 {rows!==null&&<Table columns={['Jenis / file','Waktu unggah','Pengunggah','Ukuran','Aksi']} empty={{title:'Belum ada dokumen underlying',sub:'Belum ada unggahan sintetis pada transaksi ini.'}} rows={rows.map(d=>[<span>{label(d.document_type)}<small className="v9910-event-code">{d.file_name}</small></span>,formatWib(d.at),d.actor,d.byte_length+' B',d.matches_customer?<Btn secondary disabled={busy||read.status!=='success'} onClick={()=>call(async()=>{P(null);AE('');P(await validateUnderlyingPreview(await api(path+'/'+d.id+'/preview','POST',{}),d,t))},AE)}>Pratinjau</Btn>:'Nasabah berubah'])}/>}
 {preview&&<EditionRegion as="div" kind="stack" className="stack"><EditionRegion as="div" kind="actions" className="actions"><strong>{preview.file_name}</strong><Btn secondary onClick={()=>P(null)}>Tutup pratinjau</Btn></EditionRegion><pre className="v9911-document-preview">{preview.content}</pre><small>SHA-256: <span className="v9911-document-hash">{preview.sha256}</span></small></EditionRegion>}</Panel>
}
export function UnderlyingDirectory({api,call,busy,openDetail,initialQuery='',onQuery=()=>{}}){
 const [q,Q]=useState(()=>underlyingRouteState(initialQuery).filter),[query,Query]=useState(()=>underlyingRouteState(initialQuery)),[actionError,E]=useState('');
 const validate=useMemo(()=>data=>validUnderlyingDirectory(data,query.filter,query.page,25),[query]);
 const read=useScopedRead(api,'underlying/documents?'+new URLSearchParams({...query.filter,page:String(query.page),limit:'25'}),{validate}),data=read.data,applied=query.filter,loading=read.status==='loading',dirty=underlyingFilterDirty(q,applied);
 const exportList=format=>call(async()=>{E('');const x=await api('underlying/documents/export','POST',{synthetic:true,format,filter:applied});if(x?.policy!=='SYNTHETIC_INTERNAL_ONLY'||x.format!==format||!Array.isArray(x.columns)||!Array.isArray(x.rows))throw Error('Respons ekspor tidak valid.');const name='VALORA-UNDERLYING-SIMULASI-'+x.id;if(format==='XLSX')xlsxDownload([x.columns,...x.rows],name+'.xlsx');else download10(name+'.pdf',makeReportPdf(x,x),'application/pdf')},E);
 const errors=optionalRanges(q,[['from','to']]);const load=(filter,page=1)=>{E('');Query({filter:{...filter},page});onQuery(underlyingRouteQuery(filter,page))};
 return <Panel title="Daftar unggahan underlying" sub="Metadata TXT sintetis · bukan laporan regulator"><EditionRegion as="form" kind="toolbar" className="toolbar" onSubmit={e=>{e.preventDefault();if(!busy&&!loading&&!Object.keys(errors).length)load(q)}}><Field label="Tanggal unggah dari" type="date" value={q.from} error={errors.from} onChange={e=>Q({...q,from:e.target.value})}/><Field label="Tanggal unggah sampai" type="date" value={q.to} error={errors.to} onChange={e=>Q({...q,to:e.target.value})}/><Field label="Cari resi / nasabah / file" maxLength={100} value={q.q} onChange={e=>Q({...q,q:e.target.value})}/><Btn type="submit" disabled={busy||loading||Object.keys(errors).length>0}>Terapkan</Btn><Btn secondary disabled={busy||loading} onClick={()=>{const next={from:'',to:'',q:''};Q(next);load(next)}}>Reset</Btn></EditionRegion>
 {dirty&&<p role="status">Perubahan filter belum diterapkan. Daftar mengikuti filter terakhir yang diterapkan.</p>}
 {read.error&&<Notice type="error">{read.error} <Btn secondary disabled={busy} onClick={read.refresh}>Muat ulang daftar underlying</Btn></Notice>}{actionError&&<Notice type="error">{actionError}</Notice>}{loading&&<p role="status">Memuat daftar unggahan underlying…</p>}
 {data&&<><EditionRegion as="div" kind="toolbar" className="toolbar"><p>{data.total} dokumen · halaman {data.page}</p><EditionRegion as="div" kind="actions" className="actions"><Btn secondary disabled={busy||read.status!=='success'||dirty||data.total>5000} onClick={()=>exportList('XLSX')}>Unduh XLSX</Btn><Btn secondary disabled={busy||read.status!=='success'||dirty||data.total>500} onClick={()=>exportList('PDF')}>Unduh PDF</Btn></EditionRegion></EditionRegion><p className="muted">Ekspor seluruh hasil filter aktif, bukan hanya halaman ini. Internal sintetis; maks. 5.000 baris XLSX atau 500 baris PDF.</p><Table pageSize={25} empty={underlyingEmpty(data,applied)} columns={['Unggah','Resi','Nasabah','Jenis / file','Pengunggah','Aksi']} rows={data.items.map(d=>[formatWib(d.at),d.invoice_no,d.customer_label,label(d.document_type)+' / '+d.file_name,d.actor,<Btn secondary disabled={busy} onClick={()=>call(()=>openDetail(d.transaction_id),E)}>Detail</Btn>])}/><EditionRegion as="div" kind="actions" className="actions">{data.page>Math.max(1,data.pages)?<Btn secondary disabled={busy} onClick={()=>load(applied,1)}>Kembali ke halaman pertama</Btn>:<><Btn secondary disabled={busy||data.page<=1} onClick={()=>load(applied,data.page-1)}>Sebelumnya</Btn><Btn secondary disabled={busy||data.page>=data.pages} onClick={()=>load(applied,data.page+1)}>Berikutnya</Btn></>}</EditionRegion></>}</Panel>
}
