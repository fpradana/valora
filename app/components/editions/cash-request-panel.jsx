'use client';
import React,{useState} from 'react';

export function CashRequestPanel({api,actorId,reload}){
 const [directory,setDirectory]=useState(null),[preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const rows=directory?.positions??[];
 const run=async task=>{
  setBusy(true);setError('');setNotice('');
  try{await task()}catch(e){setError(e.message);setPreview(null);setDirectory(null)}finally{setBusy(false)}
 };
 const load=()=>run(async()=>{setPreview(null);setDirectory(await api('cash/requests'))});
 const stage=e=>{
  e.preventDefault();
  const f=new FormData(e.currentTarget),row=rows[Number(f.get('scope'))];
  if(!row)return;
  const body={expected_revision:directory.revision,branch:row.branch,location:row.location,expected_idr:row.amount,direction:f.get('direction'),amount_idr:f.get('amount_idr'),reason:f.get('reason'),evidence:f.get('evidence'),synthetic:true};
  run(async()=>setPreview({path:'stage',body,result:await api('cash/requests/stage/preview','POST',body)}));
 };
 const decision=(r,decision)=>{
  const body={expected_revision:directory.revision,request_id:r.id,decision};
  run(async()=>setPreview({path:'decision',body,result:await api('cash/requests/decision/preview','POST',body)}));
 };
 const commit=e=>{
  e.preventDefault();
  const f=new FormData(e.currentTarget),body={...preview.body,snapshot:preview.result.snapshot,password:f.get('password'),mfa_code:f.get('mfa_code')},path=preview.path;
  e.currentTarget.reset();setPreview(null);
  run(async()=>{await api('cash/requests/'+path,'POST',body);setDirectory(await api('cash/requests'));await reload();setNotice('Request kas berhasil diperbarui.')});
 };
 return <section className="v20-manager-panel" aria-label="Persetujuan mutasi kas">
  <h2>Pengajuan mutasi kas</h2>
  <p>Simulasi · pengaju dan pemeriksa harus berbeda. Saldo berubah setelah persetujuan dengan MFA.</p>
  <button type="button" disabled={busy} onClick={load}>Muat pengajuan kas</button>
  {error&&<p role="alert">{error} Muat pengajuan dan periksa status sebelum mengulangi.</p>}
  {notice&&<p role="status">{notice}</p>}
  {busy&&<p role="status">Memproses…</p>}
  {directory&&<>
   {!directory.can_reauthenticate&&<p role="status">Aktifkan MFA pada pengaturan akun untuk mengajukan atau memutuskan.</p>}
   {rows.length===0&&<p>Tidak ada cabang dan loket aktif.</p>}
   {directory.can_reauthenticate&&rows.length>0&&!preview&&<form onSubmit={stage}>
    <label>Cabang / loket<select name="scope" required>{rows.map((r,i)=><option key={r.branch+'|'+r.location} value={i}>{r.branch} / {r.location} · IDR {r.amount}</option>)}</select></label>
    <label>Jenis<select name="direction"><option value="DEPOSIT">Setor</option><option value="WITHDRAW">Tarik</option></select></label>
    <label>Nominal IDR<input name="amount_idr" required inputMode="numeric" pattern="[1-9][0-9]{0,17}"/></label>
    <label>Alasan<input name="reason" required maxLength={200}/></label>
    <label>Bukti sintetis<input name="evidence" required maxLength={200}/></label>
    <button type="submit" disabled={busy}>Review pengajuan</button>
   </form>}
   <h3>Riwayat pengajuan</h3>
   {directory.requests.length===0&&<p>Belum ada pengajuan.</p>}
   {directory.requests.map(r=><div key={r.id}>
    <p>{r.branch} / {r.location} · {r.direction} · IDR {r.amount_idr} · {r.status} · Pengaju {r.maker}{r.checker?' · Pemeriksa '+r.checker:''}</p>
    <p>{r.reason} · {r.evidence}</p>
    {r.status==='REQUESTED'&&r.maker!==actorId&&directory.can_reauthenticate&&!preview&&<>
     {r.policy_revision!==directory.revision&&<p>Revisi pengajuan berubah. Tolak dan ajukan ulang.</p>}
     <button type="button" disabled={busy||r.policy_revision!==directory.revision} onClick={()=>decision(r,'APPROVE')}>Review persetujuan</button>
     <button type="button" disabled={busy} onClick={()=>decision(r,'REJECT')}>Review penolakan</button>
    </>}
   </div>)}
  </>}
  {preview&&<form onSubmit={commit}>
   <h3>Konfirmasi {preview.body.decision??'pengajuan'}</h3>
   <p>{preview.result.request.branch} / {preview.result.request.location} · {preview.result.request.direction} · IDR {preview.result.request.amount_idr}</p>
   <p>{preview.result.request.reason} · {preview.result.request.evidence}</p>
   {preview.result.after_idr!==undefined&&<p>Proyeksi saldo setelah persetujuan IDR {preview.result.before_idr} → {preview.result.after_idr}</p>}
   <label>Kata sandi<input name="password" type="password" autoComplete="current-password" required/></label>
   <label>Kode MFA<input name="mfa_code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required/></label>
   <button type="submit" disabled={busy}>Konfirmasi dengan MFA</button>
   <button type="button" disabled={busy} onClick={()=>setPreview(null)}>Batal</button>
  </form>}
 </section>
}
