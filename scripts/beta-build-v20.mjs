// Fresh, local synthetic preview build. Does not create a release approval.
import {existsSync,mkdtempSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {isolatedEnv} from './beta-local.mjs';
import {candidateFingerprint} from './candidate-source-v20.mjs';
import {cleanBuildSource,recordPreviewBuild} from './preview-build-v20.mjs';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
let temp;
try{
 cleanBuildSource(root);
 const next=join(root,'node_modules','next','dist','bin','next');
 if(!existsSync(next)||!existsSync(join(root,'node_modules','typescript','package.json')))throw Error('Dependency belum tersedia; jalankan npm ci.');
 const fingerprint=candidateFingerprint(root);temp=mkdtempSync(join(tmpdir(),'valora-preview-build-'));
 const env=isolatedEnv(temp,{mfa_key:randomBytes(32).toString('hex'),fallback_password:randomBytes(32).toString('hex')});
 for(const args of [['--experimental-vm-modules','scripts/check-source-syntax.cjs'],[next,'build']]){
  const r=spawnSync(process.execPath,args,{cwd:root,env,stdio:'inherit',timeout:600000,windowsHide:true});
  if(r.error||r.status!==0||r.signal)throw Error('Build atau syntax gagal; tidak ada bukti build kandidat.');
 }
 console.log(JSON.stringify(recordPreviewBuild(root,fingerprint)));
}catch(e){console.error('BETA BUILD:',e.message);process.exitCode=1;}
finally{if(temp)rmSync(temp,{recursive:true,force:true,maxRetries:3,retryDelay:200});}
