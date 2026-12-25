import {validDate} from './calendar.mjs';
import {inScope,requireThat} from './domain.mjs';
const must=(ok,code,msg,status=422)=>requireThat(ok,code,msg,status);
export function branchHistory(s,u,q={}){
 must(['Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses monitoring tidak tersedia.',403);
 const {from,to,branch='',direction=''}=q;
 must(validDate(from)&&validDate(to)&&from<=to,'INVALID_DATE','Isi periode tanggal bisnis yang valid.');
 const start=Date.parse(from+'T00:00:00Z'),end=Date.parse(to+'T00:00:00Z');
 must(end-start<=365*86400000,'INVALID_DATE','Periode maksimum 366 hari kalender.');
 must(['','BNS','BNB'].includes(direction),'INVALID_ENUM','Jenis transaksi tidak valid.');
 const branches=s.org_branches.filter(b=>inScope(u,b));
 must(!branch||branches.some(b=>b.branch===branch),'SCOPE_DENIED','Cabang tidak tersedia.',403);
 const group=new Map();for(let ms=start;ms<=end;ms+=86400000){const day=new Date(ms).toISOString().slice(0,10);group.set(day,{day,count:0,bns:0,bnb:0,submitted:0n,bnsSubmitted:0n,bnbSubmitted:0n,realized:0n,handed_over:0});}
 const byBranch=new Map(branches.filter(b=>!branch||b.branch===branch).map(b=>[b.branch,{branch:b.branch,name:b.name,count:0,bns:0,bnb:0,submitted:0n,bnsSubmitted:0n,bnbSubmitted:0n,realized:0n,handed_over:0}]));
 const add=(r,t,realized)=>{r.count++;r[t.direction.toLowerCase()]++;r.submitted+=BigInt(t.total_idr);r[t.direction==='BNS'?'bnsSubmitted':'bnbSubmitted']+=BigInt(t.total_idr);r.realized+=realized;r.handed_over+=Number(t.physical==='HANDED_OVER')};
 for(const t of s.transactions){if(!inScope(u,t)||!byBranch.has(t.branch)||!group.has(t.business_date)||!['BNS','BNB'].includes(t.direction)||(direction&&t.direction!==direction)||['DRAFT','ARCHIVED','REJECTED','CANCELLED'].includes(t.workflow))continue;const realized=(t.legs||[]).reduce((a,l)=>a+BigInt(l.realized_idr||0),0n);add(group.get(t.business_date),t,realized);add(byBranch.get(t.branch),t,realized);}
 const project=({submitted,bnsSubmitted,bnbSubmitted,realized,...r})=>({...r,submitted_idr:String(submitted),bns_submitted_idr:String(bnsSubmitted),bnb_submitted_idr:String(bnbSubmitted),realized_idr:String(realized)});
 const rows=[...group.values()].map(project),branchRows=[...byBranch.values()].map(project);
 return {filter:{from,to,branch,direction},branches:branches.map(({branch,name})=>({branch,name})),rows,branch_rows:branchRows,summary:{count:rows.reduce((a,r)=>a+r.count,0),submitted_idr:String(rows.reduce((a,r)=>a+BigInt(r.submitted_idr),0n)),realized_idr:String(rows.reduce((a,r)=>a+BigInt(r.realized_idr),0n))},basis:'CURRENT_TRANSACTION_STATE_BY_BUSINESS_DATE_NOT_HISTORICAL_BALANCE'};
}
