'use client';
import React from 'react';
import {Btn,Notice} from './ui';
export function DirectoryFeedback({state,busy,onRetry,hasData=true}){
 if(!state)return null;
 return <div className="v9924-directory-state" role={state.status==='loading'?'status':undefined}>{state.status==='loading'?<p className="muted">Memuat daftar…{hasData?' Daftar sebelumnya belum berubah.':''}</p>:<><Notice type="error">{state.acknowledged?'Operasi sudah tersimpan. Daftar gagal diperbarui; jangan ulangi penyimpanan.':'Daftar gagal dimuat.'}{hasData?' Data dan filter yang terakhir berhasil dimuat tetap ditampilkan.':''}</Notice><Btn secondary disabled={busy} onClick={onRetry}>Muat ulang daftar</Btn></>}</div>;
}
