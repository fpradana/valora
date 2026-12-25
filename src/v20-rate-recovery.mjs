// A master read is published only when both scoped prices and favorites are valid.
const text=v=>typeof v==='string'&&v.trim().length>0;
const uint=v=>typeof v==='string'&&/^(0|[1-9]\d{0,17})$/.test(v);
const version=v=>Number.isSafeInteger(v)&&v>=1;
export function validRateWorkspace(rows,favorites,user){
 if(!text(user?.tenant)||!Array.isArray(rows)||!Array.isArray(favorites))return false;
 const ids=new Set(),currencies=new Set(),seen=new Set();
 for(const r of rows){
  if(!r||!text(r.id)||ids.has(r.id)||r.tenant!==user.tenant||(user.branch&&r.branch!==user.branch)||![r.branch,r.currency,r.grade].every(text)||![r.face,r.buy,r.sell].every(uint)||r.face==='0'||typeof r.active!=='boolean'||!version(r.version)||BigInt(r.sell)<BigInt(r.buy))return false;
  ids.add(r.id);currencies.add(r.currency);
 }
 for(const f of favorites){if(!f||!currencies.has(f.currency)||seen.has(f.currency)||typeof f.active!=='boolean'||!version(f.version))return false;seen.add(f.currency);}
 return true;
}
export async function readRateWorkspace(api,user,checkRead=()=>{}){
 const rows=await api('rates');checkRead();
 const favorites=await api('rates/favorites');checkRead();
 if(!validRateWorkspace(rows,favorites,user))throw Error('Respons kurs atau favorit tidak sesuai scope atau format. Muat ulang.');
 return {rows,favorites};
}
// Stale rejection is not an acknowledged mutation; a malformed success response is not proof of the result.
export function bulkRateRefreshOutcome(phase,confirmed){return phase==='stale'?'reloaded':confirmed?'saved':'unverified';}
export async function requireBulkRefresh(reload){if(await reload()===false)throw Error('Refresh gagal');}
export function stockBulkLocation(groups,scope){return groups.includes(scope)?scope:'';}
