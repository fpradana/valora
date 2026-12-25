'use client';
import React,{useState} from 'react';
import {Btn,Field,Notice} from '../ui';
import {organizationRegisterV20,companyProfileV20,integrationSummaryV20} from '../../../src/v20-admin-presentation.mjs';
export function V20OrganizationRegister({edition,branches,locations,onRename,onAddLocation,children}){
 const [selected,Selected]=useState(''),[table,Table]=useState(false);
 const {rows,selected:current}=organizationRegisterV20(branches,locations,selected);
 if(edition!=='aura')return children;
 return <section className="v20-org-register" aria-label="Direktori cabang"><div className="v20-org-tools"><span role="status">{rows.length} cabang sesuai filter</span><Btn secondary onClick={()=>Table(v=>!v)}>{table?'Tampilkan kartu':'Tampilkan tabel cabang'}</Btn></div>{table?children:<div className="v20-org-split"><div className="v20-org-list">{rows.map(({branch,locations})=><button type="button" key={branch.branch} aria-pressed={current?.branch.branch===branch.branch} onClick={()=>Selected(branch.branch)}><span><small>{branch.branch} · {branch.active?'Aktif':'Nonaktif'}</small><strong>{branch.name}</strong></span><span>{locations.length} loket<small>sesuai filter</small></span></button>)}{!rows.length&&<Notice>Tidak ada cabang sesuai filter.</Notice>}</div><aside className="v20-org-detail"><h3>{current?.branch.name||'Detail cabang'}</h3>{current?<><p>{current.branch.branch} · {current.branch.active?'Aktif':'Nonaktif'}</p><dl>{current.locations.map(l=><div key={l.location}><dt>{l.name} · {l.location}</dt><dd>{l.active?'Aktif':'Nonaktif'}</dd></div>)}</dl>{!current.locations.length&&<p>Tidak ada loket sesuai filter.</p>}<div className="v20-org-tools"><Btn secondary onClick={()=>onRename(current.branch)}>Ubah nama</Btn><Btn disabled={!current.branch.active} onClick={()=>onAddLocation(current.branch.branch)}>Tambah loket</Btn></div></>:<p>Pilih cabang untuk melihat loket yang sesuai filter.</p>}</aside></div>}</section>
}
export function V20CompanyProfile({company,onLicenses,onBank,onBack}){
 return <><p className="muted">Data tersimpan · hanya baca. Gunakan Ubah profil utama untuk menyimpan perubahan. Kode izin KUPVA resmi tidak tersedia pada profil ini.</p><div className="v20-company-fields">{companyProfileV20(company).map(([label,value])=><Field key={label} label={label} value={value} readOnly/>)}</div><div className="v20-org-tools v20-company-actions"><Btn onClick={onLicenses}>Tinjau perizinan</Btn><Btn secondary onClick={onBank}>Kelola rekening</Btn>{onBack&&<Btn secondary onClick={onBack}>Kembali ke organisasi</Btn>}</div></>
}
export function V20IntegrationRegister({settings,fields,onEdit}){
 return <div className="v20-integration-register">{integrationSummaryV20(settings,fields).map(r=><section key={r.key} className="v20-integration-row"><div><small>{r.configured?'Referensi tersimpan':'Belum diisi'}</small><h3>{r.label}</h3><strong>{r.value||'—'}</strong></div><Btn secondary onClick={()=>onEdit(r.key,r.label)}>Ubah {r.label}</Btn></section>)}</div>
}
