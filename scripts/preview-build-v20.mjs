// Local preview build provenance, not signed attestation or a production release approval.
import {existsSync,lstatSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {candidateFingerprint} from './candidate-source-v20.mjs';
import {VERSION} from '../src/version.mjs';
export const STAMP='VALORA-PREVIEW-BUILD.json';
export function cleanBuildSource(root){
 if(readdirSync(root).some(n=>/^\.env(?:$|\.)/.test(n)&&n!=='.env.example'))throw Error('Gunakan source bersih tanpa file .env.');
 if(existsSync(join(root,'.next')))throw Error('Build lama tersedia. Gunakan ekstraksi kandidat baru; jangan hapus otomatis.');
}
function regular(path){const st=lstatSync(path);if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1)throw Error('File build tidak valid');}
export function readBuildId(root){
 const dir=join(root,'.next'),path=join(dir,'BUILD_ID');
 if(!existsSync(path))throw Error('Production build belum tersedia. Jalankan npm run beta:build.');
 const st=lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Folder build tidak valid');
 regular(path);const id=readFileSync(path,'utf8').trim();if(!id)throw Error('BUILD_ID kosong. Jalankan ulang build.');return id;
}
const same=(a,b)=>a?.algorithm==='sha256'&&b?.algorithm==='sha256'&&a.files===b.files&&a.digest===b.digest;
export function recordPreviewBuild(root,before){
 const current=candidateFingerprint(root);
 if(!same(current,before))throw Error('Source berubah selama build; kandidat harus diverifikasi ulang.');
 const stamp={format:'VALORA_PREVIEW_BUILD_1',version:VERSION,build_id:readBuildId(root),source_fingerprint:current};
 writeFileSync(join(root,'.next',STAMP),JSON.stringify(stamp,null,2)+'\n',{flag:'wx',mode:0o600});return stamp;
}
export function verifyPreviewBuild(root){
 const id=readBuildId(root),file=join(root,'.next',STAMP);
 if(!existsSync(file))throw Error('Bukti build kandidat tidak tersedia. Jalankan npm run beta:build pada ekstraksi bersih.');
 regular(file);const stamp=JSON.parse(readFileSync(file,'utf8'));
 if(stamp?.format!=='VALORA_PREVIEW_BUILD_1'||stamp.version!==VERSION||stamp.build_id!==id||!same(stamp.source_fingerprint,candidateFingerprint(root)))throw Error('Fingerprint atau BUILD_ID kandidat tidak cocok; preview ditolak.');
 return true;
}
