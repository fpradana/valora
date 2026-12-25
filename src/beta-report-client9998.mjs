export const betaReportCodes=Object.freeze(['THRESHOLD','TKT','TKM','SIPESAT']);
export const betaMark='SIMULASI - BUKAN LAPORAN REGULATOR';
export function requireBetaReportExport(snapshot,result,format){if(!snapshot?.id||!betaReportCodes.includes(snapshot.code)||result?.policy!=='SIMULATION_ONLY'||result.id!==snapshot.id||result.code!==snapshot.code||result.format!==format||JSON.stringify(result.columns)!==JSON.stringify([...snapshot.columns,betaMark])||JSON.stringify(result.rows)!==JSON.stringify(snapshot.rows.map(r=>[...r,betaMark])))throw Error('Ekspor latihan tidak sesuai snapshot. Tidak ada file diunduh.');return result;}
export const lkuAmountError=v=>typeof v==='string'&&/^(0|[1-9]\d{0,17})$/.test(v)?'':'Isi bilangan bulat 0–18 digit tanpa pemisah.';
export const lkuRowError=r=>!['opening','purchase','sale'].every(k=>!lkuAmountError(r[k]))?'Lengkapi nominal.':BigInt(r.opening)+BigInt(r.purchase)<BigInt(r.sale)?'Saldo akhir tidak boleh negatif.':'';

export function requireLkuYear(result,year,branch){const digits=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v);if(result?.policy!=='SIMULATION_ONLY'||result.year!==year||result.branch!==branch||!Array.isArray(result.rows)||result.rows.length!==12||result.rows.some((r,i)=>r.month!==year+'-'+String(i+1).padStart(2,'0')||!Number.isSafeInteger(r.draft_version)||r.draft_version<0||r.status!==(r.draft_version?'DRAFT_SIMULATION':'NOT_CREATED')||!Array.isArray(r.currencies)||new Set(r.currencies.map(c=>c.currency)).size!==r.currencies.length||r.currencies.some(c=>!(/^[A-Z]{3}$/.test(c.currency))||!Number.isSafeInteger(c.frequency)||c.frequency<1||!digits(c.volume_fc)||!digits(c.total_idr))))throw Error('Respons daftar LKU tidak sesuai.');return result;}

export function requireLkuAll(result,year,allowedBranches){
 if(result?.policy!=='SIMULATION_ONLY'||result.year!==year||result.scope!=='all'||!Array.isArray(result.units)||!Array.isArray(allowedBranches)||result.units.length!==new Set(allowedBranches).size||new Set(result.units.map(u=>u.branch)).size!==result.units.length||result.units.some(u=>!allowedBranches.includes(u.branch)))throw Error('Respons seluruh unit LKU tidak sesuai.');
 for(const u of result.units)requireLkuYear(u,year,u.branch);return result;
}
export function requirePriorLkuDraft(result,month){
 if(result===null)return null;
 const [y,m]=month.split('-').map(Number),expected=m===1?`${y-1}-12`:`${y}-${String(m-1).padStart(2,'0')}`;
 if(result?.month!==expected||!Number.isSafeInteger(result.version)||result.version<1||!Array.isArray(result.rows)||!result.rows.length||new Set(result.rows.map(r=>r.currency)).size!==result.rows.length||result.rows.some(r=>!(/^[A-Z]{3}$/.test(r.currency))||typeof r.closing!=='string'||!(/^(0|[1-9][0-9]*)$/.test(r.closing))))throw Error('Referensi draft LKU sebelumnya tidak sesuai.');return result;
}

export const lkuOpeningLabels=Object.freeze({RECORDED_CHAIN:'Rantai mutasi tercatat',NO_POSITIONS:'Tidak ada posisi stok',INCOMPLETE_HISTORY:'Histori belum lengkap sebelum awal bulan',INVALID_HISTORY:'Histori tidak konsisten',TRANSFER_UNRESOLVED:'Transfer belum dapat direkonsiliasi pada awal bulan',FUTURE_PERIOD:'Periode belum dimulai'});
export function requireLkuOpening(rows,evidence){
 const digits=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v);
 if(!Array.isArray(rows)||!Array.isArray(evidence)||rows.length!==evidence.length||new Set(rows.map(r=>r.currency)).size!==rows.length||new Set(evidence.map(r=>r.currency)).size!==evidence.length||rows.some(r=>{const e=evidence.find(x=>x.currency===r.currency);return !e||!(/^[A-Z]{3}$/.test(r.currency))||!Object.hasOwn(lkuOpeningLabels,e.status)||!Number.isSafeInteger(e.positions)||e.positions<0||e.amount!==r.opening_generated||(e.status==='RECORDED_CHAIN'?(!digits(e.amount)||e.positions<1):e.amount!==null)}))throw Error('Bukti saldo awal LKU tidak sesuai.');return evidence;
}
