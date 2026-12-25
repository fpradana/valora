'use client';
import {EditionRegion} from './editions/region.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Btn,Field,Select,Panel,Notice,Table,money,n} from './ui';
import {VolumeChart} from './product10.jsx';
import {validDate} from '../../src/calendar.mjs';
const DAY=86400000;
const percent=x=>{if(x===null)return 'Tidak tersedia (periode sebelumnya nol)';const v=BigInt(x),a=v<0n?-v:v;return (v<0n?'−':v>0n?'+':'')+String(a/100n)+','+String(a%100n).padStart(2,'0')+'%';};
export function ScopedDashboard({api}){
 const [form,Form]=useState(null),[data,Data]=useState(null),[busy,Busy]=useState(false),[error,ErrorMsg]=useState(''),[metric,Metric]=useState('volume');const active=useRef(null);const [currency,Currency]=useState('');
 const load=async(q)=>{active.current?.abort();const c=new AbortController();active.current=c;Busy(true);ErrorMsg('');try{const v=await api('analytics/calendar'+(q?'?'+new URLSearchParams(q):''),'GET',undefined,undefined,{signal:c.signal});if(c.signal.aborted)return;Data(v);Form(v.filter);}catch(e){if(!c.signal.aborted)ErrorMsg(e.message||'Analisis gagal dimuat.');}finally{if(!c.signal.aborted)Busy(false);}};
 useEffect(()=>{load();return()=>active.current?.abort()},[api]);
 const invalid=form&&(!validDate(form.from)||!validDate(form.to)||form.from>form.to||form.to>data?.anchor||(Date.parse(form.to)-Date.parse(form.from))/DAY>=30);
 const changed=form&&data&&JSON.stringify(form)!==JSON.stringify(data.filter);
 const insights=data?.currency_insights,selectedCurrency=insights?.rows.find(x=>x.currency===currency)||insights?.rows[0];
 return <Panel title="Analisis periode & cabang" sub="Khusus Admin · nilai pengajuan sintetis · pembanding periode sebelumnya dengan durasi sama">
 {error&&<Notice type="error">{error} <Btn secondary disabled={busy} onClick={()=>load(form)}>Coba lagi</Btn></Notice>}
 {!form?<p role="status">{busy?'Memuat analisis…':'Analisis belum tersedia.'}</p>:<>
 <div className="grid3"><Field label="Dari tanggal" required error={invalid?'Pilih rentang 1–30 hari WIB yang tidak melebihi hari ini.':undefined}><input type="date" value={form.from} max={data.anchor} disabled={busy} onChange={e=>Form({...form,from:e.target.value})}/></Field><Field label="Sampai tanggal" required><input type="date" value={form.to} max={data.anchor} disabled={busy} onChange={e=>Form({...form,to:e.target.value})}/></Field><Select label="Cakupan cabang" value={form.branch} disabled={busy} options={[["","Seluruh cabang berizin"],...data.branches.map(x=>[x.branch,x.name+' ('+x.branch+')'])]} onChange={e=>Form({...form,branch:e.target.value})}/></div>
 <EditionRegion as="div" kind="actions" className="actions"><Btn disabled={busy||invalid} onClick={()=>load(form)}>Refresh analisis</Btn><Btn secondary disabled={busy} onClick={()=>load()}>Reset analisis</Btn></EditionRegion>
 {busy&&<p role="status">Memuat analisis…</p>}{changed&&<Notice>Filter belum diterapkan. Hasil di bawah menggunakan filter terakhir yang berhasil dimuat.</Notice>}
 <p className="v51-period-note">Hasil: {data.filter.from} – {data.filter.to} · {data.filter.branch||'Seluruh cabang berizin'} · pembanding {data.previous_range.from} – {data.previous_range.to}</p>
 <EditionRegion as="div" kind="tabs" className="v9-period" role="group" aria-label="Metrik analisis khusus"><button type="button" aria-pressed={metric==='volume'} onClick={()=>Metric('volume')}>Nominal IDR</button><button type="button" aria-pressed={metric==='count'} onClick={()=>Metric('count')}>Jumlah transaksi</button></EditionRegion><VolumeChart days={data.calendar.days} metric={metric} calendar/>
 <Table columns={['Indikator','Periode terpilih','Sebelumnya','Perubahan']} rows={[["Jumlah transaksi",n(data.summary.count),n(data.previous_summary.count),data.growth?percent(data.growth.count.basis_points):'Tidak tersedia'],["Nominal IDR",money(data.summary.volume),money(data.previous_summary.volume),data.growth?percent(data.growth.volume.basis_points):'Tidak tersedia']]}/>
 {!data.growth&&<Notice type="warn">Pertumbuhan tidak tersedia: ada histori tanggal atau arah transaksi tidak valid atau transaksi masa depan.</Notice>}
 <h3>Kurs USD transaksi tercatat</h3><p className="v51-period-note">Rata-rata tertimbang volume USD pada pengajuan dalam periode terpilih (termasuk pengajuan belum selesai); bukan kurs master aktif atau kurs resmi.</p><Table columns={['Arah','Transaksi USD','Volume USD tercatat valid','Rata-rata IDR/USD']} rows={['BNS','BNB'].map(k=>{const r=data.observed_usd_rates[k];return [k,n(r.transactions),n(r.volume_usd),r.rate_idr===null?'Tidak tersedia':money(r.rate_idr)]})}/>
 <h3>10 valuta terbesar · filter terpilih</h3><p className="v51-period-note">Porsi tiga terbesar: {insights.top3_basis_points===null?'Tidak tersedia':percent(insights.top3_basis_points).replace(/^\+/,'')} · Valuta di luar 10 besar: {insights.other_idr===null?'Tidak tersedia':money(insights.other_idr)}.</p>
 {!insights.complete&&<Notice type="warn">Porsi tidak tersedia: histori atau total baris valuta tidak dapat direkonsiliasi dengan total pengajuan.</Notice>}
 <Table columns={['Valuta','Transaksi','Total IDR','Porsi','Pertumbuhan IDR']} rows={data.top_currencies.map(x=>{const r=insights.rows.find(y=>y.currency===x.currency);return [x.currency,n(x.count),money(x.volume),r?.share_basis_points==null?'Tidak tersedia':percent(r.share_basis_points).replace(/^\+/,''),r?.growth_basis_points==null?'Tidak tersedia':percent(r.growth_basis_points)]})}/>
 {selectedCurrency&&<details><summary>Tren harian per valuta</summary><Select label="Valuta tren" value={selectedCurrency.currency} options={insights.rows.map(r=>[r.currency,r.currency])} onChange={e=>Currency(e.target.value)}/><Table columns={['Tanggal WIB','Nominal IDR tercatat']} rows={selectedCurrency.days.map(r=>[r.day,money(r.volume)])}/></details>}
 </>}
 </Panel>;
}
