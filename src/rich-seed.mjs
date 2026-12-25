import {run,profiles} from './domain.mjs';import {withDemoClock} from './demo-clock.mjs';import {initAuth} from './auth.mjs';import {randomUUID} from 'node:crypto';
// Offline synthetic scenario: history is executed chronologically from opening fixtures.
// Never imported by API routes. Existing data must be refused by caller.
export function seedHistory(s,anchor=Date.now()){
 if(s.transactions.length||s.events.length||s.shifts?.length||s.customers.length!==6)throw Error('Histori sintetis hanya untuk dataset baru.');
 const A=profiles[5],T=profiles[0],cmd=(u,m,p,b)=>run(s,u,m,p,b,{},randomUUID()),post=(u,p,b)=>cmd(u,'POST',p,b);
 const day=86400000,jakartaDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date(anchor)),start=Date.parse(jakartaDay+'T09:00:00+07:00')-14*day,desks=[];
 withDemoClock(start,()=>{initAuth(s);for(const r of s.rates)r.as_of=new Date(start).toISOString();
 for(const [branch,name,location,username] of [['TGR','Tangerang Demo','TGR-L01','teller-tgr'],['BKS','Bekasi Demo','BKS-L01','teller-bks']]){
  post(A,'admin/branches',{synthetic:true,branch,name});post(A,'admin/locations',{synthetic:true,branch,location,name:'Loket '+name});
  const u={id:username,name:'Teller '+name,role:'Teller',tenant:'demo',branch,location};post(A,'admin/accounts',{synthetic:true,username,name:u.name,role:'Teller',branch,location,password:'ValoraDemo!2026-seed'});
  // Demo password for extra accounts is explicit and meets existing 16-char policy.
  const c=post(u,'customers',{synthetic:true,label:'Nasabah '+name,type:'Perorangan'});
  for(const master of s.rates.filter(r=>r.tenant==='demo'&&r.branch==='JKT')){let r=post(A,'admin/rates',{synthetic:true,branch,currency:master.currency,face:master.face,grade:master.grade,buy:master.buy,sell:master.sell});let p=s.stock.find(x=>x.rate_id===r.id&&x.location===location);post(A,'stock/'+p.id+'/adjust',{expected_physical:p.physical,pieces:'40',direction:'ADD',reason:'Saldo pembuka skenario historis sintetis',evidence:'DEMO-OPENING-STOCK'})}
  post(A,'cash/movements',{location,direction:'DEPOSIT',expected_idr:'0',amount_idr:'85000000',reason:'Saldo pembuka skenario historis sintetis',evidence:'DEMO-OPENING-CASH'});desks.push({u,c:c.id});
 }
 desks.unshift({u:T,c:'demo-c1'});
 });
 for(let d=0;d<14;d++)withDemoClock(start+d*day+3600000,()=>{for(let j=0;j<desks.length;j++){let {u,c}=desks[j],cash=()=>s.cash.find(r=>r.tenant===u.tenant&&r.location===u.location).amount;let sh=post(u,'shifts/open',{location:u.location,actual_idr:cash()});let r=s.rates.find(x=>x.tenant===u.tenant&&x.branch===u.branch&&x.currency==='USD'&&x.face==='100');if(j>0&&d%3===0){r=cmd(A,'PATCH','rates/'+r.id,{expected_version:r.version,buy:String(16250+d*5+j*10),sell:String(16400+d*5+j*10),reason:'Perubahan kurs sintetis historis'})}for(const direction of ['BNB','BNS']){let t=post(u,'transactions',{direction});let upd=(op,m,b)=>t=cmd(u,m,'transactions/'+t.id+'/'+op,{expected_version:t.version,...b});upd('customer','PATCH',{customer_id:c});upd('lines','PUT',{lines:[{rate_id:r.id,pieces:String(1+(d+j)%3)}]});let cashPart=(d+j)%2===0;upd('payment-plan','PUT',{legs:[{method:cashPart?'CASH':'BANK',allocated_idr:t.total_idr}]});upd('info','PATCH',{source_funds:'Tabungan simulasi',purpose:'Perjalanan simulasi',scenario:'NORMAL'});upd('submit','POST',{confirmed_total_idr:t.total_idr});upd('legs/'+t.legs[0].id+'/settlements','POST',{amount_idr:t.total_idr,cash_received_idr:t.total_idr,change_idr:'0',evidence:'DEMO-HISTORY'});upd('handover','POST',{evidence:'DEMO-HISTORY'});}post(u,'shifts/'+sh.id+'/close',{actual_idr:cash()});}});
 return {transactions:84,days:14,branches:3};
}
