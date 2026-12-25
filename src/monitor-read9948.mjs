import {validDate} from './calendar.mjs';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const money=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
const counts=['count','bns','bnb','handed_over'];
const amounts=['submitted_idr','bns_submitted_idr','bnb_submitted_idr','realized_idr'];
const keys=[...counts,...amounts];
const totals=rows=>Object.fromEntries(keys.map(k=>[k,rows.reduce((a,r)=>a+BigInt(r[k]),0n)]));
export const validMonitoringRow=(r,direction)=>object(r)&&counts.every(k=>count(r[k]))&&amounts.every(k=>money(r[k]))&&BigInt(r.count)===BigInt(r.bns)+BigInt(r.bnb)&&r.handed_over<=r.count&&BigInt(r.submitted_idr)===BigInt(r.bns_submitted_idr)+BigInt(r.bnb_submitted_idr)&&BigInt(r.realized_idr)<=BigInt(r.submitted_idr)&&(r.bns!==0||r.bns_submitted_idr==='0')&&(r.bnb!==0||r.bnb_submitted_idr==='0')&&(!direction||direction==='BNS'&&r.bnb===0&&BigInt(r.bnb_submitted_idr)===0n||direction==='BNB'&&r.bns===0&&BigInt(r.bns_submitted_idr)===0n);
export function validMonitoringHistory(data,expected){
 if(!object(data)||!object(expected)||!validDate(expected.from)||!validDate(expected.to)||expected.from>expected.to||!['','BNS','BNB'].includes(expected.direction)||typeof expected.branch!=='string'||!object(data.filter)||['from','to','branch','direction'].some(k=>data.filter[k]!==expected[k])||data.basis!=='CURRENT_TRANSACTION_STATE_BY_BUSINESS_DATE_NOT_HISTORICAL_BALANCE')return false;
 const start=Date.parse(expected.from+'T00:00:00Z'),end=Date.parse(expected.to+'T00:00:00Z'),days=(end-start)/86400000+1;
 if(days>366||!Array.isArray(data.rows)||data.rows.length!==days||!Array.isArray(data.branches)||!Array.isArray(data.branch_rows)||!object(data.summary))return false;
 if(!data.rows.every((r,i)=>validMonitoringRow(r,expected.direction)&&r.day===new Date(start+i*86400000).toISOString().slice(0,10)))return false;
 if(!data.branches.every(b=>object(b)&&text(b.branch)&&text(b.name)))return false;
 const names=new Map(data.branches.map(b=>[b.branch,b.name]));if(names.size!==data.branches.length||expected.branch&&!names.has(expected.branch))return false;
 const wanted=expected.branch?[expected.branch]:[...names.keys()];
 if(data.branch_rows.length!==wanted.length||new Set(data.branch_rows.map(r=>r?.branch)).size!==wanted.length||!data.branch_rows.every(r=>validMonitoringRow(r,expected.direction)&&wanted.includes(r.branch)&&r.name===names.get(r.branch)))return false;
 const byDay=totals(data.rows),byBranch=totals(data.branch_rows);
 return keys.every(k=>byDay[k]===byBranch[k])&&count(data.summary.count)&&money(data.summary.submitted_idr)&&money(data.summary.realized_idr)&&['count','submitted_idr','realized_idr'].every(k=>BigInt(data.summary[k])===byDay[k]);
}
