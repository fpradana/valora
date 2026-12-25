'use client';
import React from 'react';
import {DirectoryLoading} from './editions/auth.jsx';
import {Btn,Notice} from './ui';
export function DirectoryFeedback({state,busy,onRetry,hasData=true}){
 if(!state||!['loading','error'].includes(state.status))return null;
 return <div className="v9924-directory-state v20-directory-feedback" data-read-state={state.status} role={state.status==='loading'?'status':undefined}>{state.status==='loading'?<DirectoryLoading hasData={hasData}/>:<><Notice type="error">{state.acknowledged?'Operasi sudah tersimpan. Daftar gagal diperbarui; jangan ulangi penyimpanan.':'Daftar gagal dimuat.'}{hasData?' Data dan filter yang terakhir berhasil dimuat tetap ditampilkan.':''}</Notice><Btn secondary disabled={busy||typeof onRetry!=='function'} onClick={onRetry}>Muat ulang daftar</Btn></>}</div>;
}
