import {verifyPreviewBuild} from './preview-build-v20.mjs';
// Local-only synthetic beta provisioning. Never accepts arbitrary data paths or existing databases.
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdirSync, lstatSync, readFileSync, writeFileSync, existsSync, openSync, closeSync, unlinkSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, spawn } from 'node:child_process';
import { profiles } from '../src/domain.mjs';
import { DemoStore } from '../src/store.mjs';
import { createBackup, verifyBackup } from '../src/backup.mjs';
import { VERSION } from '../src/version.mjs';
import { createServer } from 'node:net';
const project=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const secret=()=>randomBytes(32).toString('hex');
const writePrivate=(path,obj)=>writeFileSync(path,JSON.stringify(obj,null,2),{flag:'wx',mode:0o600});
export function betaId(id){if(typeof id!=='string'||!/^[a-z][a-z0-9-]{2,39}$/.test(id)||id.endsWith('-')||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id))throw Error('ID sandbox harus 3–40 karakter huruf kecil/angka/tanda hubung.');return id;}
function plainDir(p){const st=lstatSync(p);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Folder sandbox tidak valid.');}
function plainFile(p){const st=lstatSync(p);if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1)throw Error('File sandbox tidak valid.');}
function rootDir(root){if(!existsSync(root))mkdirSync(root,{mode:0o700});plainDir(root);return root;}
function folder(root,id){betaId(id);plainDir(root);const dir=join(root,id);plainDir(dir);return dir;}
export function isolatedEnv(data,config,base=process.env){const env={};for(const key of ['PATH','Path','SystemRoot','SYSTEMROOT','WINDIR','TEMP','TMP','TMPDIR','HOME','USERPROFILE','LOCALAPPDATA','APPDATA','COMSPEC','PATHEXT'])if(base[key])env[key]=base[key];return {...env,VALORA_STORAGE:'json',VALORA_MODE:'simulation',VALORA_DATA_DIR:data,VALORA_SESSION_BINDING_MODE:'required',VALORA_SESSION_TTL_SECONDS:'28800',VALORA_IDLE_SESSION_SECONDS:'1800',VALORA_MFA_KEY_HEX:config.mfa_key,VALORA_DEMO_PASSWORD:config.fallback_password,NEXT_TELEMETRY_DISABLED:'1'};}
export function provisionAccounts(s){if(Object.keys(s.accounts||{}).length||Object.keys(s.sessions||{}).length)throw Error('Akun sudah ada; tidak boleh menimpa.');const accounts={},handoff=[];for(const p of profiles){const password='Va!'+randomBytes(24).toString('hex'),salt=randomBytes(16).toString('hex');accounts[p.id]={...p,username:p.id,salt,hash:scryptSync(password,salt,64,{N:16384,r:8,p:1}).toString('hex'),active:true};handoff.push({username:p.id,role:p.role,tenant:p.tenant,password});}s.accounts=accounts;s.sessions={};s.login_limits={};return handoff;}
function verifyConfig(c,id){if(c?.format!=='VALORA_LOCAL_BETA_1'||c.id!==id||c.mode!=='SIMULATION_ONLY'||!/^[a-f0-9]{64}$/.test(c.mfa_key)||!/^[a-f0-9]{64}$/.test(c.fallback_password))throw Error('Manifest sandbox tidak valid.');return c;}
export function createSandbox(root,id,{seedData=true}={}){betaId(id);rootDir(root);const dir=join(root,id);mkdirSync(dir,{mode:0o700});const data=join(dir,'data');mkdirSync(data,{mode:0o700});const config={format:'VALORA_LOCAL_BETA_1',mode:'SIMULATION_ONLY',id,created_at:new Date().toISOString(),version:VERSION,mfa_key:secret(),fallback_password:secret()};
 // A failed seed leaves an incomplete directory; never delete or overwrite it automatically.
 if(seedData){const result=spawnSync(process.execPath,['scripts/seed-demo.mjs'],{cwd:project,env:isolatedEnv(data,config),stdio:'ignore',windowsHide:true,timeout:120000});if(result.status!==0)throw Error('Seed gagal; sandbox tidak diterbitkan. Pilih ID baru setelah investigasi.');}
 const store=new DemoStore(data);const accounts=store.execute(provisionAccounts,true);const b=store.execute(createBackup);verifyBackup(b);writePrivate(join(dir,'initial-backup.json'),b);writePrivate(join(dir,'PRIVATE-ACCOUNTS.json'),{warning:'PRIVATE — synthetic accounts, distribute individually, never upload',accounts});writePrivate(join(dir,'manifest.json'),config);return {id,accounts:accounts.length,transactions:store.read().transactions.length};}
export function loadSandbox(root,id){const dir=folder(root,id),data=join(dir,'data');plainDir(data);plainFile(join(data,'demo-state.json'));const file=join(dir,'manifest.json');plainFile(file);const config=verifyConfig(JSON.parse(readFileSync(file,'utf8')),id);return {dir,data,config};}
export function withOfflineLock(dir,fn){const lock=join(dir,'launcher.lock');const fd=openSync(lock,'wx',0o600);try{return fn()}finally{closeSync(fd);unlinkSync(lock);}}
export function backupSandbox(root,id){const {dir,data}=loadSandbox(root,id);return withOfflineLock(dir,()=>{if(existsSync(join(data,'writer.lock')))throw Error('Writer aktif; hentikan aplikasi.');const b=new DemoStore(data).withLock(()=>createBackup(JSON.parse(readFileSync(join(data,'demo-state.json'),'utf8'))));verifyBackup(b);const name='backup-'+Date.now()+'-'+randomBytes(4).toString('hex')+'.json';writePrivate(join(dir,name),b);return name;});}
function assertCleanProject(){if(readdirSync(project).some(n=>/^\.env(?:$|\.)/.test(n)&&n!=='.env.example'))throw Error('Gunakan source baru tanpa file .env; konfigurasi lama tidak boleh terbaca Next.js.');}
// Production preview is intentionally a separate command. It never opens a public listener.
export function previewPort(port='3000'){if(typeof port!=='string'||!/^[1-9]\d{3,4}$/.test(port)||Number(port)>65535)throw Error('Port 1000–65535 diperlukan.');return port;}
export function previewHealth(j){return j?.ok===true&&j.version===VERSION&&j.storage==='json-single-process'&&j.mode==='SIMULATION_ONLY'&&j.session_binding_mode==='required'&&j.session_ttl_seconds===28800&&j.idle_session_seconds===1800;}
export function productionPreviewInputs(projectDir,config){
 if(config?.version!==VERSION)throw Error('Versi sandbox berbeda; buat sandbox sintetis baru.');
 return verifyPreviewBuild(projectDir);
}
async function assertPortFree(port){const server=createServer();await new Promise((ok,fail)=>{server.once('error',fail);server.listen({host:'127.0.0.1',port:Number(port),exclusive:true},()=>server.close(e=>e?fail(e):ok()));});}
export async function waitPreviewHealth(port,{fetcher=fetch,active=()=>true,attempts=60,pause=()=>new Promise(r=>setTimeout(r,500))}={}){
 previewPort(port);
 for(let i=0;i<attempts&&active();i++){try{const r=await fetcher('http://127.0.0.1:'+port+'/api/v1/health',{redirect:'error',signal:AbortSignal.timeout(1000)});if(r.ok&&previewHealth(await r.json())&&active())return true;}catch{}if(i+1<attempts&&active())await pause();}
 throw Error('Health preview tidak cocok atau server belum siap. Preview dihentikan.');
}
async function start(root,id,port='3000',production=false){
 assertCleanProject();previewPort(port);const {dir,data,config}=loadSandbox(root,id);const next=join(project,'node_modules','next','dist','bin','next');if(!existsSync(next))throw Error('Jalankan npm ci dahulu.');if(production)productionPreviewInputs(project,config);
 const projectLock=join(root,'active-launcher.lock'),projectFd=openSync(projectLock,'wx',0o600);let fd,child,done,stopping=false;const lock=join(dir,'launcher.lock');const stop=()=>{stopping=true;child?.kill();};
 try{fd=openSync(lock,'wx',0o600);if(existsSync(join(data,'writer.lock')))throw Error('Writer lock tersedia; jangan hapus otomatis.');await assertPortFree(port);
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
  child=spawn(process.execPath,[next,production?'start':'dev','--hostname','127.0.0.1','--port',port],{cwd:project,env:isolatedEnv(data,config),stdio:'inherit'});
  let exited=false;done=new Promise(res=>{child.once('error',()=>{exited=true;res(-1)});child.once('close',code=>{exited=true;res(code??-1)});});
  if(production)await waitPreviewHealth(port,{active:()=>!stopping&&!exited});
  if(!stopping&&!exited)console.log('VALORA '+(production?'production preview':'local beta')+': http://127.0.0.1:'+port+' — '+id+' (SIMULATION ONLY; no public access)');
  const code=await done;if(!stopping&&code!==0)throw Error('Next.js berhenti dengan error.');
 }finally{stop();if(done)await done;process.off('SIGINT',stop);process.off('SIGTERM',stop);try{if(fd!==undefined){closeSync(fd);unlinkSync(lock);}}finally{closeSync(projectFd);unlinkSync(projectLock);}}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{const [action,id,arg]=process.argv.slice(2),root=join(project,'private-beta');if(action==='create'&&id&&!arg){const r=createSandbox(root,id);console.log('Sandbox siap:',r.id,'| akun:',r.accounts,'| transaksi:',r.transactions,'| kredensial privat: private-beta/'+id+'/PRIVATE-ACCOUNTS.json');}else if(action==='backup'&&id&&!arg)console.log('Backup privat dibuat:',backupSandbox(root,id));else if((action==='start'||action==='preview')&&id)await start(root,id,arg,action==='preview');else throw Error('beta:local -- create <id> | start <id> [port] | preview <id> [port] | backup <id>');}catch(e){console.error('BETA LOCAL:',e.code||e.message);process.exitCode=1;}}
