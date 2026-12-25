'use client';
import React,{useLayoutEffect,useState} from 'react';
import {usePresentationTheme} from './editions/theme.jsx';
import {Dialog,Icon} from './ui';
import {ThemeOption} from './editions/theme-option.jsx';
import {themeKey,loadTheme,saveTheme,LOGIN_THEME_KEY,THEMES} from '../../src/theme-preference.mjs';
const options=[{id:'classic',title:'VALORA Classic',description:'Hijau khas VALORA. Formal dan terstruktur.',tag:'Default'},{id:'purity',title:'Purity',description:'Analytical workspace. Modul penukaran dua warna, kartu KPI dan analitik berstruktur.'},{id:'aura',title:'Aura',description:'Editorial workspace. Kartu iridescent, ringkasan terpadu dan rail pemantauan.'}];
function storage(){try{return window.localStorage}catch{return null}}
// Preference is owned by the persistent workspace, not the settings panel.
export function useAccountAppearance(user){
 const key=themeKey(user)||LOGIN_THEME_KEY;
 useLayoutEffect(()=>{document.documentElement.dataset.valoraTheme=loadTheme(storage(),key)},[key]);
}
export function ThemeSettings({user,disabled=false,canSwitch=()=>false}){
 const key=themeKey(user);const theme=usePresentationTheme(),[open,Open]=useState(false),[message,Message]=useState(''),[entry,Entry]=useState('classic');
 function choose(value){if(value===theme)return;if(!canSwitch()){Message('Selesaikan atau simpan perubahan yang sedang berlangsung sebelum mengganti tema.');return}const saved=saveTheme(storage(),key,value);Open(false);document.documentElement.dataset.valoraTheme=value;Message(saved?'Tema disimpan untuk akun ini pada browser ini.':'Tema diterapkan untuk sesi ini. Browser tidak dapat menyimpan preferensi.');}
 return <><button type="button" className="theme-settings-trigger icon-btn" title="Pengaturan tampilan" aria-label="Pengaturan tampilan" disabled={disabled} onClick={()=>{Message('');Entry(loadTheme(storage(),LOGIN_THEME_KEY));Open(true)}}><Icon name="settings" size={19}/><span>Tampilan</span></button>{open&&<Dialog title="Pengaturan tampilan" wide onClose={()=>Open(false)}><div className="theme-settings-content"><p className="muted">Pilih tema untuk ruang kerja Anda. Pratinjau menggunakan contoh data simulasi. Perubahan langsung berlaku tanpa mengubah data atau akses.</p><fieldset className="theme-options"><legend className="v993-sr-only">Tema ruang kerja</legend>{options.map((o,index)=><ThemeOption key={o.id} theme={theme} option={o} index={index} choose={choose}/>)}</fieldset><label className="theme-entry-setting">Tema halaman masuk (browser ini)<select aria-label="Tema halaman masuk" value={entry} onChange={e=>{const value=e.target.value;if(THEMES.includes(value)&&saveTheme(storage(),LOGIN_THEME_KEY,value)){Entry(value);Message('Tema halaman masuk disimpan.')}else Message('Preferensi halaman masuk tidak dapat disimpan.')}}>{options.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</select></label><p role="status" className="theme-settings-status">{message||'Preferensi disimpan pada browser ini, terpisah untuk setiap akun.'}</p><div className="actions"><button className="btn secondary" type="button" onClick={()=>choose('classic')}>Kembali ke default</button><button className="btn" type="button" onClick={()=>Open(false)}>Selesai</button></div></div></Dialog>}</>
}
