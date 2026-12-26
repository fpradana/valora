import {recoveryBootstrap} from './recovery-ui9989.mjs';
import {canonicalJson} from './canonical-json9970.mjs';
import {commandJournal,recoveryScope} from './command-recovery9931.mjs';
import {validDate} from './calendar.mjs';
// Optional filters match the server contract: one-sided ranges are valid.
export function optionalRanges(values,pairs){const errors={};for(const [from,to] of pairs){const a=values[from]??'',b=values[to]??'';if(a!==''&&!validDate(a))errors[from]='Pilih tanggal awal yang valid.';if(b!==''&&!validDate(b))errors[to]='Pilih tanggal akhir yang valid.';if(!errors[from]&&!errors[to]&&a&&b&&a>b)errors[to]='Tanggal akhir tidak boleh sebelum tanggal awal.';}return errors;}
// Only map exact, uniquely identified field messages. Never guess from a generic error.
export function dialogServerErrors(fields,error){if(error?.code!=='FIELD_REQUIRED'||error?.status!==422)return {};const msg=error.message||'';const matches=fields.filter(f=>msg===`${f.label} wajib diisi.`||new RegExp('^'+f.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' wajib diisi \\(maks\\. \\d+\\)\\.$').test(msg));return matches.length===1?{[matches[0].name]:msg}:{};}
export const EXPIRED_MESSAGE='Sesi telah berakhir. Masuk kembali. Periksa status operasi sebelumnya sebelum mengulang.';
// Per-browser-session mutation key retention. No automatic retries or replay across login.
// Financial commands with uncertain outcomes cannot be replaced by edited payloads.
const ratePriceCommand=path=>/^rates\/(?:bulk|[^/]+)$/.test(path)&&path!=='rates/favorites';
export function protectedMutation(path){return ratePriceCommand(path)||/^(?:transactions|stock|stock-transfers|cash|accounting|shifts|corrections|imports)(?:\/|$)/.test(path)&&!/(?:\/preview|\/download)$/.test(path);}
const cashRequestCommit=path=>/^cash\/requests\/(?:stage|decision)$/.test(path);
const commandTracked=path=>!/^cash\/requests\/(?:stage|decision)\/preview$/.test(path)&&!/^commands\/[A-Za-z0-9_-]{8,100}\/reconcile$/.test(path)&&!path.startsWith('auth/')&&path!=='demo/login'&&!/^transactions\/[^/]+\/underlying-documents\/[^/]+\/preview$/.test(path)&&!/^kyc-documents\/[^/]+\/download$/.test(path);
export function createClient({fetcher=(...args)=>globalThis.fetch(...args),uuid=()=>globalThis.crypto.randomUUID(),onExpired=()=>{},storage=null,coordination=null,requireBinding=false}={}){
 const pending=new Map(),listeners=new Set();let snapshot=[],journal=null,scope=null,storageError=null,epoch=0,binding=null;
 const publish=()=>{snapshot=Array.from(pending.values()).filter(x=>x.uncertain).map(x=>({id:x.key,status:x.status,financial:x.financial??protectedMutation(x.path),...(x.restored?{restored:true}:{})}));for(const listener of listeners)listener();};
 const clear=()=>{epoch++;binding=null;pending.clear();journal=null;scope=null;storageError=null;publish();};
 // A fresh authenticated scope restores keys, never the original payload or replay capability.
 const bindScope=user=>{if(!storage)return;const next=recoveryScope(user);if(scope===next)return;const proof=binding;clear();binding=proof;scope=next;journal=commandJournal(storage,scope);try{for(const row of journal.read()){const fingerprint='restored:'+row.key;pending.set(fingerprint,{...row,fingerprint,uncertain:true,restored:true,status:'UNCHECKED'});}}catch(e){storageError=e;}publish();};
 const acknowledgeRestored=id=>{const record=Array.from(pending.values()).find(x=>x.key===id&&x.uncertain);if(!record||record.inFlight||record.recoveryInFlight||!(record.status==='SEALED'||(record.restored&&record.status==='SUCCEEDED')))throw new Error('Status harus terverifikasi berhasil sebelum menutup pemulihan.');journal?.remove(id);pending.delete(record.fingerprint);publish();};
 const complete=record=>{try{journal?.remove(record.key);pending.delete(record.fingerprint);}catch{record.uncertain=true;record.restored=true;record.financial=protectedMutation(record.path);record.status='UNCHECKED';}publish();};
 const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn);};
 const getPending=()=>snapshot;
 const unknown=(record,message)=>{if(record&&pending.get(record.fingerprint)===record){record.uncertain=true;if(cashRequestCommit(record.path))record.restored=true;record.status='UNCHECKED';publish();}const error=new Error(message);error.code='OPERATION_OUTCOME_UNKNOWN';return error;};
 async function request(path,method='GET',body,operationKey,options={}){const queuedEpoch=epoch;const execute=()=>{if(queuedEpoch!==epoch)throw new DOMException('Session changed','AbortError');return requestInternal(path,method,body,operationKey,options)};return coordination?coordination.run(execute,{write:method!=='GET'}):execute()}
 async function requestInternal(path,method='GET',body,operationKey,options={}){
  const initial=path==='me'||path==='auth/login'||path==='demo/login';if(requireBinding&&!initial&&!recoveryBootstrap(path)&&!binding)throw Object.assign(new Error('Sesi workspace belum terikat. Muat ulang.'),{code:'SESSION_BINDING_REQUIRED'});const requestEpoch=epoch;const current=()=>{if(requestEpoch!==epoch)throw new DOMException('Session changed','AbortError');};
  const signal=options.signal;if(signal&&method!=='GET')throw new TypeError('Cancellation is supported for GET only.');signal?.throwIfAborted();
  const write=method!=='GET',track=write&&commandTracked(path),payload=JSON.stringify(body??{}),businessBody=JSON.parse(payload);
  if(cashRequestCommit(path)){delete businessBody.password;delete businessBody.mfa_code;}
  const fingerprint=method+'|'+path+'|'+canonicalJson(businessBody);
  if(track&&storage){if(storageError)throw storageError;if(!journal)throw new Error('Scope pemulihan belum siap. Masuk kembali.');if(Array.from(pending.values()).some(x=>x.restored))throw Object.assign(new Error('Ada operasi dari sesi sebelumnya. Periksa status dan jurnal sebelum membuat operasi baru.'),{code:'OPERATION_OUTCOME_UNKNOWN'});}
  const previous=track?pending.get(fingerprint):null;
  if(track&&(protectedMutation(path)||path==='customers'||path==='kyc/merges'||path==='reports/snapshots'||path==='admin/rates'||/^admin\/rates\/[^/]+\/status$/.test(path))&&Array.from(pending.values()).some(x=>((x.path===path&&x.method===method)||(ratePriceCommand(path)&&ratePriceCommand(x.path)))&&x.fingerprint!==fingerprint&&x.uncertain))throw Object.assign(new Error('Status operasi sebelumnya belum diketahui. Periksa status operasi; jangan ubah payload atau buat operasi pengganti.'),{code:'OPERATION_OUTCOME_UNKNOWN'});
  if(previous&&operationKey&&operationKey!==previous.key)throw Object.assign(new Error('Kunci operasi sebelumnya harus dipertahankan. Periksa status operasi.'),{code:'OPERATION_OUTCOME_UNKNOWN'});
  if(previous?.inFlight||previous?.recoveryInFlight)throw new Error('Operasi yang sama masih diproses atau diperiksa.');
  if(previous?.status==='SEALED')throw Object.assign(new Error('Kunci operasi telah ditutup. Periksa jurnal sebelum menutup pemulihan.'),{code:'COMMAND_KEY_SEALED'});
  const key=previous?.key||operationKey||uuid();const record=track?(previous||{key,path,method,fingerprint,payload:cashRequestCommit(path)?undefined:payload,uncertain:false,status:'UNCHECKED'}):null;
  if(record){if(journal){journal.add(key,protectedMutation(path));}record.inFlight=true;pending.set(fingerprint,record);}
  try{
   let response;try{response=await fetcher('/api/v1/'+path,{method,cache:'no-store',headers:{...(write?{'Content-Type':'application/json','Idempotency-Key':key}:{}),...(binding&&path!=='auth/login'&&path!=='demo/login'&&!recoveryBootstrap(path)?{'X-Valora-Session-Binding':binding}:{})},body:write?(record?.payload??payload):undefined,...(signal?{signal}:{})});signal?.throwIfAborted();current();}catch{current();signal?.throwIfAborted();throw write?unknown(record,'Status operasi belum diketahui. Periksa jurnal; ulangi payload yang sama bila perlu.'):new Error('Koneksi gagal. Coba muat ulang.');}
   let data;try{data=await response.json();current();signal?.throwIfAborted();if(!data||typeof data!=='object')throw new Error('Invalid JSON shape');}catch{current();signal?.throwIfAborted();throw write?unknown(record,'Respons server tidak terbaca. Periksa jurnal sebelum mengulang operasi.'):new Error('Respons server tidak terbaca. Coba muat ulang.');}
   if(record&&pending.get(fingerprint)===record){if(response.ok||(!record.uncertain&&response.status<500)){complete(record);}else if(response.status>=500){unknown(record,'Periksa jurnal sebelum mengulang.');}}
   if(!response.ok){const expired=response.status===401&&data.code==='SESSION_EXPIRED'||response.status===409&&data.code==='SESSION_SCOPE_CHANGED';const error=new Error(expired?EXPIRED_MESSAGE:(typeof data.message==='string'&&data.message?data.message:'Permintaan gagal.')+(response.status>=500&&write?' · Periksa jurnal sebelum mengulang.':''));error.status=response.status;error.code=data.code;if(expired&&(path!=='me'||binding))onExpired();throw error;}
   if(path==='auth/login'||path==='demo/login'||path==='auth/logout'||path==='auth/password'||path==='auth/mfa/confirm'||path==='auth/mfa/disable'||path==='auth/mfa/regenerate'||recoveryBootstrap(path))clear();if(requireBinding&&initial){if(!/^[a-f0-9]{64}$/.test(data.session_binding||''))throw new Error('Binding sesi tidak valid. Muat ulang.');binding=data.session_binding;}return data;
  }finally{if(record)record.inFlight=false;}
 }
 // Status lookup is always a read. SUCCEEDED means a recorded command, not current resource state.
 // Keep the original key until the original response is recovered by an explicit identical retry.
 async function checkPending(id){
  const record=Array.from(pending.values()).find(x=>x.key===id&&x.uncertain);if(!record)throw new Error('Operasi tidak tersedia dalam sesi ini.');
  if(record.inFlight||record.recoveryInFlight)throw new Error('Operasi masih diproses atau diperiksa.');
  if(!/^[A-Za-z0-9_-]{8,100}$/.test(id))throw new Error('Kunci operasi tidak valid.');
  record.recoveryInFlight=true;
  try{let result;try{result=await request('commands/'+id)}catch(e){if(e.name==='AbortError'&&pending.get(record.fingerprint)!==record)return null;throw e}
   if(!['SUCCEEDED','UNKNOWN','SEALED'].includes(result.state))throw new Error('Respons status operasi tidak valid.');
   if(pending.get(record.fingerprint)!==record)return null;record.status=result.state;publish();return result.state;
  }finally{record.recoveryInFlight=false;}
 }
 async function requestReconciliation(id){
  const record=Array.from(pending.values()).find(x=>x.key===id&&x.uncertain&&x.status==='UNKNOWN');
  if(!record||record.inFlight||record.recoveryInFlight)throw new Error('Periksa status operasi terlebih dahulu; pemeriksaan lain mungkin sedang berlangsung.');
  record.recoveryInFlight=true;
  try{const result=await request('commands/'+id+'/reconcile','POST',{confirm:true});
   if(!['SUCCEEDED','UNKNOWN','SEALED'].includes(result.state))throw new Error('Respons rekonsiliasi tidak valid.');
   if(pending.get(record.fingerprint)!==record)return null;record.status=result.state;publish();return result;
  }finally{record.recoveryInFlight=false;}
 }
 return {request,clear,subscribe,getPending,hasBinding:()=>!!binding,checkPending,bindScope,acknowledgeRestored,requestReconciliation};
}
