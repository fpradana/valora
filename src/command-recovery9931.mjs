// Tab-scoped crash recovery. Persist only opaque command keys and a financial flag,
// under the same actor/scope tuple as the server. Never persist payload, path or result.
const prefix='valora:command-recovery:v1:';
export const validCommandKey=k=>typeof k==='string'&&/^[A-Za-z0-9_-]{8,100}$/.test(k);
export function recoveryScope(user){if(!user||![user.id,user.tenant,user.role].every(x=>typeof x==='string'&&x.length>0)||![user.branch,user.location].every(x=>x==null||typeof x==='string'))throw Error('Scope pemulihan tidak valid.');return prefix+JSON.stringify([user.id,user.tenant,user.branch??null,user.location??null,user.role]);}
export function commandJournal(storage,scope){
 const unavailable=()=>Object.assign(new Error('Penyimpanan pemulihan tab tidak tersedia atau rusak. Operasi baru ditahan; hubungi administrator.'),{code:'RECOVERY_STORAGE_UNAVAILABLE'});
 const read=()=>{try{const raw=storage().getItem(scope);if(raw===null)return [];const rows=JSON.parse(raw);if(!Array.isArray(rows)||rows.length>100||rows.some(r=>!r||Object.keys(r).sort().join(',')!=='financial,key'||!validCommandKey(r.key)||typeof r.financial!=='boolean')||new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('Invalid journal');return rows;}catch{throw unavailable()}};
 const save=rows=>{try{if(rows.length>100)throw Error('Journal full');const s=storage();if(rows.length)s.setItem(scope,JSON.stringify(rows));else s.removeItem(scope);}catch{throw unavailable()}};
 return {read,add(key,financial){if(!validCommandKey(key)||typeof financial!=='boolean')throw unavailable();const rows=read(),previous=rows.find(r=>r.key===key);if(previous){if(previous.financial!==financial)throw unavailable();return;}save([...rows,{key,financial}]);},remove(key){const rows=read();save(rows.filter(r=>r.key!==key));}};
}
