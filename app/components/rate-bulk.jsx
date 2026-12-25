'use client';
import {WorkflowResult} from './workflow-result.jsx';
import {EditionRegion} from './editions/region.jsx';
import React,{useState,useRef} from 'react';
import {Btn,Field,Dialog,Notice,Table,n,money,ValidationSummary,focusFormField} from './ui.jsx';
import {useEditorGuard} from './navigation-guard.jsx';
import {bulkRateRefreshOutcome,requireBulkRefresh} from '../../src/v20-rate-recovery.mjs';
import {bulkRateErrors,applyQuickRate,validBulkRateResult,MAX_RATE_BATCH} from '../../src/rate-bulk9961.mjs';
export function BulkRateEditor({rows,user,api,call,reload,busy,guard,onClose,inline=false}){
 const [base]=useState(()=>rows.filter(r=>r.active).map(r=>({...r}))),[inputs,I]=useState({}),[reason,R]=useState(''),[quickBuy,QB]=useState(''),[quickSell,QS]=useState(''),[quickErrors,QE]=useState({}),[attempt,A]=useState(false),[message,M]=useState(''),[phase,P]=useState('edit'),[saving,S]=useState(false);
 const root=useRef(null),operationKey=useRef(null),lock=useRef(false),payloadRef=useRef(null),confirmed=useRef(false);
 const {errors,changes}=bulkRateErrors(base,inputs,reason),dirty=Object.values(inputs).some(x=>x.buy||x.sell)||!!reason||!!quickBuy||!!quickSell;
 useEditorGuard(guard,(phase==='edit'&&dirty)||phase==='uncertain'||phase==='refresh', saving);
 const frozen=phase!=='edit'||saving||busy;
 const close=()=>{if(lock.current)return;if(inline){onClose();return;}if(phase==='refresh'&&!window.confirm('Master belum diperbarui. Tutup dan periksa riwayat kurs sebelum perubahan berikutnya?'))return;if(phase==='uncertain'&&!window.confirm('Tutup editor tanpa menyimpan ulang? Periksa status operasi pada panel pemulihan sebelum perubahan harga berikutnya.'))return;if(phase==='edit'&&dirty&&!window.confirm('Buang perubahan kurs yang belum disimpan?'))return;onClose()};
 const set=(id,key,value)=>I(old=>({...old,[id]:{...old[id],[key]:value}}));
 const apply=()=>{const result=applyQuickRate(base,inputs,quickBuy,quickSell);QE(result.errors);if(!Object.keys(result.errors).length)I(result.inputs)};
 const refresh=async()=>{await requireBulkRefresh(reload);P(bulkRateRefreshOutcome(phase,confirmed.current));M('');};
 const submit=()=>{if(lock.current||busy||!['edit','uncertain'].includes(phase))return;A(true);if(phase==='edit'&&Object.keys(errors).length){const key=Object.keys(errors).find(k=>k!=='batch');if(key)requestAnimationFrame(()=>focusFormField(root.current,key));return;}
  if(phase==='edit'){if(!window.confirm(`Simpan ${changes.length} perubahan kurs secara atomik?`))return;operationKey.current=crypto.randomUUID();payloadRef.current={synthetic:true,branch:base[0].branch,currency:base[0].currency,reason:reason.trim(),changes};}
  const payload=payloadRef.current;if(!payload)return;lock.current=true;S(true);M('');
  call(async()=>{try{let result;try{result=await api('rates/bulk','POST',payload,operationKey.current)}catch(e){if(e.name==='AbortError')throw e;if(e.code==='OPERATION_OUTCOME_UNKNOWN'||e.status>=500||phase==='uncertain'){P('uncertain');M('Status penyimpanan belum diketahui. Periksa jurnal operasi; jika perlu ulangi payload identik. '+e.message)}else{P(['STALE_VERSION','INVALID_RATE'].includes(e.code)?'stale':'edit');M(e.message)}return;}
   P('refresh');confirmed.current=validBulkRateResult(result,payload,user);if(!confirmed.current){M('Respons penyimpanan tidak sesuai. Jangan simpan ulang. Muat ulang master dan periksa riwayat kurs.');return;}
   M('Perubahan tersimpan. Memperbarui master kurs…');try{await refresh()}catch(e){if(e.name==='AbortError')throw e;M('Perubahan tersimpan, tetapi master gagal diperbarui. Muat ulang tanpa menyimpan ulang.');}
  }finally{lock.current=false;S(false)}});
 };
 const retryRead=()=>{if(lock.current||busy)return;lock.current=true;S(true);call(async()=>{try{await refresh()}catch(e){if(e.name==='AbortError')throw e;M('Master gagal diperbarui. Jangan ulangi penyimpanan.')}finally{lock.current=false;S(false)}})};
 const content=<div ref={root} className={"v9961-bulk-rate"+(inline?" v20-bulk-inline":"")}>
 <p className="muted">Hanya pecahan aktif di valuta dan cabang ini. Harga IDR per unit. Kosongkan baris untuk melewati; kosongkan satu sisi untuk mempertahankan harga sisi tersebut. Maksimal {MAX_RATE_BATCH} perubahan per batch.</p>
 {message&&<Notice type={phase==='saved'?'info':'warn'}>{message}</Notice>}
 {['saved','reloaded','unverified'].includes(phase)?<><WorkflowResult busy={busy||saving} type={phase==='saved'?'success':'warn'}>{phase==='reloaded'?'Master telah dimuat ulang. Perubahan sebelumnya ditolak; buka editor baru untuk mencoba lagi.':phase==='unverified'?'Master telah dimuat ulang, tetapi hasil batch belum terverifikasi. Periksa riwayat kurs sebelum tindakan berikutnya.':'Master telah dimuat ulang. Periksa harga dan riwayat perubahan sebelum tindakan berikutnya.'}</WorkflowResult><EditionRegion as="div" kind="actions" className="actions"><Btn onClick={onClose}>Tutup</Btn></EditionRegion></>:<>
 <div className="v9961-quick"><Field label="Kurs beli cepat" inputMode="numeric" value={quickBuy} disabled={frozen} error={quickErrors.quickBuy} onChange={e=>QB(e.target.value)}/><Field label="Kurs jual cepat" inputMode="numeric" value={quickSell} disabled={frozen} error={quickErrors.quickSell} onChange={e=>QS(e.target.value)}/><Btn secondary disabled={frozen||!base.length} onClick={apply}>Terapkan ke semua pecahan aktif</Btn></div>
 <Table pageSize={Math.max(12,base.length)} columns={['Pecahan / grade','Beli saat ini','Jual saat ini','Beli baru','Jual baru']} rows={base.map(r=>[`${n(r.face)} · ${r.grade} · v${r.version}`,money(r.buy),money(r.sell),<Field key={r.id+'b'} label={'Beli '+r.face+' '+r.grade} hideLabel inputMode="numeric" value={inputs[r.id]?.buy||''} placeholder={r.buy} disabled={frozen} error={attempt?errors[r.id+'-buy']:undefined} fieldKey={r.id+'-buy'} onChange={e=>set(r.id,'buy',e.target.value)}/>,<Field key={r.id+'s'} label={'Jual '+r.face+' '+r.grade} hideLabel inputMode="numeric" value={inputs[r.id]?.sell||''} placeholder={r.sell} disabled={frozen} error={attempt?errors[r.id+'-sell']:undefined} fieldKey={r.id+'-sell'} onChange={e=>set(r.id,'sell',e.target.value)}/>])}/>
 <Field label="Alasan perubahan" required value={reason} maxLength={200} disabled={frozen} error={attempt?errors.reason:undefined} fieldKey="reason" onChange={e=>R(e.target.value)}/>
 <p role="status" className="v9977-batch-status">{changes.length} perubahan siap disimpan; baris kosong atau tidak berubah dilewati.</p>
 {attempt&&errors.batch&&<Notice type="error">{errors.batch}</Notice>}{attempt&&phase==='edit'&&<ValidationSummary errors={Object.fromEntries(Object.entries(errors).filter(([k])=>k!=='batch'))} focusField={k=>focusFormField(root.current,k)}/>}
 <EditionRegion as="div" kind="actions" className="actions v9977-bulk-actions">{phase==='edit'&&<><Btn secondary disabled={busy||saving} onClick={close}>Batal</Btn><Btn disabled={busy||saving||!base.length} onClick={submit}>Simpan perubahan massal</Btn></>}{phase==='uncertain'&&<><Btn secondary disabled={busy||saving} onClick={close}>Tutup dan periksa jurnal</Btn><Btn disabled={busy||saving} onClick={submit}>Pulihkan dengan payload identik</Btn></>}{phase==='refresh'&&<Btn disabled={busy||saving} onClick={retryRead}>Muat ulang master kurs</Btn>}{phase==='stale'&&<><Btn secondary disabled={busy||saving} onClick={close}>Tutup</Btn><Btn disabled={busy||saving} onClick={retryRead}>Muat ulang master kurs</Btn></>}</EditionRegion>
 </>}
 </div>;
 return inline?content:<Dialog wide title={'Atur harga massal · '+(base[0]?.currency||'')+' · '+(base[0]?.branch||'')} onClose={close} closeDisabled={saving}>{content}</Dialog>
}
