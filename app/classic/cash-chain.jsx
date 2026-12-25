'use client';
import React from 'react';
import {chainOverview} from '../../src/operational-polish9977.mjs';
import {Panel,Table,Notice,Select,Btn,Dialog,KV,money} from './ui';
import {formatWib} from '../../src/display-format.mjs';
const statusLabels={CHAIN_MATCH:'Sesuai rantai tercatat',NO_HISTORY:'Belum ada histori',PARTIAL:'Histori terbatas',MISMATCH:'Ketidaksesuaian rantai'};
const eventLabels={CASH_DEPOSIT:'Setoran',CASH_WITHDRAW:'Penarikan',SETTLEMENT_RECORDED:'Settlement tunai',SHIFT_OPENED:'Buka shift',SHIFT_CLOSED:'Tutup shift',CASH_RECONCILED:'Snapshot rekonsiliasi',CASH_RECOUNT_RECORDED:'Hitung ulang kas'};
const issueLabels={REFERENCE_MISMATCH:'Referensi event tidak cocok atau ganda',LEDGER_MISMATCH:'Pencatatan kas pada ledger tidak cocok',INVALID_SNAPSHOT:'Snapshot saldo tidak valid',SHIFT_MISMATCH:'Data atau siklus shift tidak cocok',RECONCILIATION_MISMATCH:'Data snapshot rekonsiliasi tidak cocok',EVENT_ARITHMETIC:'Perubahan saldo tidak sesuai nominal',CHAIN_GAP:'Saldo antar-event berbeda',MISSING_MOVEMENT_EVENT:'Event mutasi tidak ditemukan',SETTLEMENT_TOTAL_MISMATCH:'Total settlement tidak sesuai realisasi leg',CURRENT_MISMATCH:'Saldo akhir berbeda dari saldo tercatat'};
const key=p=>JSON.stringify([p.branch,p.location]);
const rupiah=x=>x===null?'—':money(x);
export function CashChain({chain,blocked}){
 const [status,S]=React.useState(''),[selected,D]=React.useState(null),[kind,K]=React.useState('');
 const detail=chain?.positions.find(p=>key(p)===selected);
 if(blocked||!chain)return <Panel title="Rekonsiliasi rantai kas"><Notice>Data pemeriksaan belum tersedia atau perlu dimuat ulang.</Notice></Panel>;
 const bad=chain.positions.filter(p=>p.status==='MISMATCH').length;
 return <Panel title="Rekonsiliasi rantai kas" sub="Setor/tarik, settlement tunai, shift dan snapshot. Saldo akhir dibandingkan dengan saldo tercatat, bukan penghitungan fisik baru.">
  <div className="v9977-chain-summary" aria-label="Ringkasan hasil pemeriksaan">{Object.entries(chainOverview(chain.positions)).filter(([k,count])=>k!=='unknown'||count>0).map(([k,count])=><div key={k} className={k==='MISMATCH'&&count?'v9977-chain-warning':''}><span>{statusLabels[k]||'Status lain'}</span><strong>{count}</strong></div>)}</div><div className="toolbar"><Select label="Hasil rantai kas" value={status} options={ [['','Semua hasil'],...Object.entries(statusLabels)]} onChange={e=>S(e.target.value)}/></div>
  {bad>0&&<Notice type="error">{bad} lokasi memiliki ketidaksesuaian rantai. Tinjau referensi dan saldo; tidak ada koreksi otomatis.</Notice>}
  <Table columns={['Cabang','Loket','Saldo awal histori','Saldo akhir histori','Saldo tercatat','Hasil','Aksi']} rows={chain.positions.filter(p=>!status||p.status===status).map(p=>[p.branch,p.location,rupiah(p.first_idr),rupiah(p.last_idr),rupiah(p.current_idr),statusLabels[p.status],<Btn secondary onClick={()=>{D(key(p));K('')}}>Detail rantai</Btn>])} empty="Tidak ada lokasi sesuai filter."/>
  <Notice>Histori tanpa bukti lengkap ditandai terbatas. Saldo sebelum event pertama tidak diasumsikan. Selisih penghitungan fisik berbeda dari putusnya rantai saldo.</Notice>
  {detail&&<Dialog wide title="Detail rantai kas" onClose={()=>D(null)}><div className="stack"><KV label="Cabang / loket">{detail.branch} / {detail.location}</KV><KV label="Hasil">{statusLabels[detail.status]}</KV><KV label="Event dengan saldo tercatat">{detail.event_count}</KV><KV label="Catatan yang memerlukan bukti tambahan">{detail.legacy_count}</KV>{detail.issues.length>0&&<><h3>Temuan integritas</h3><Table columns={['Temuan','Referensi','Seharusnya','Tercatat']} rows={detail.issues.map(i=>[issueLabels[i.code],i.reference||'—',rupiah(i.expected_idr),rupiah(i.actual_idr)])}/></>}
  <Select label="Jenis event kas" value={kind} options={ [['','Semua event'],...Object.entries(eventLabels)]} onChange={e=>K(e.target.value)}/><Table columns={['Waktu WIB','Jenis','Aktor','Referensi','Saldo sebelum','Perubahan','Saldo sesudah','Selisih fisik']} rows={detail.events.filter(e=>!kind||e.kind===kind).slice().reverse().map(e=>[formatWib(e.at),eventLabels[e.kind]+(e.legacy?' · legacy':''),e.actor,e.reference||e.id,rupiah(e.before_idr),rupiah(e.delta_idr),rupiah(e.after_idr),rupiah(e.variance_idr)])} empty="Tidak ada event sesuai filter."/><div className="actions v50-end"><Btn secondary onClick={()=>D(null)}>Tutup</Btn></div></div></Dialog>}
 </Panel>;
}
