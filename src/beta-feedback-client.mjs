import {routeInventory} from './workspace-registry9919.mjs';
export const BETA_LABEL='BETA 0.1 · Release Preparation';
export const feedbackCategories=Object.freeze([['BUG','Bug / kesalahan'],['MISSING_FEATURE','Fitur belum tersedia'],['UX','Kesulitan penggunaan'],['SINTA_PARITY','Perbedaan dengan SINTA'],['SUGGESTION','Saran improvement']]);
const routes=routeInventory().map(({pattern,capability})=>({pattern,capability,re:new RegExp('^'+pattern.replace(/\[id\]/g,'[A-Za-z0-9_-]{1,100}').replace(/\[reportCode\]/g,'[A-Z][A-Z0-9_]{0,39}')+'/?$')}));
export function feedbackRoute(path){if(path==='/')return '/workspace';if(typeof path!=='string'||path.includes('?')||path.includes('#'))return null;return routes.find(x=>x.re.test(path))?.pattern||null;}
export const routeScope=pattern=>routes.find(x=>x.pattern===pattern)?.capability;
export function feedbackErrors(b){const e={};if(!feedbackCategories.some(([k])=>k===b.category))e.category='Pilih kategori.';if(typeof b.message!=='string'||b.message.trim().length<10||b.message.length>1000||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(b.message))e.message='Isi 10–1.000 karakter tanpa karakter kontrol.';if(b.synthetic!==true)e.synthetic='Konfirmasi bahwa feedback hanya berisi data sintetis.';return e;}
export const feedbackStatuses=Object.freeze([['OPEN','Baru'],['REVIEWING','Ditinjau'],['RESOLVED','Selesai']]);
