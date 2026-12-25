import {wizardErrors,reviewRequired} from './form-validation993.mjs';
const str=x=>typeof x==='string'&&!!x.trim();
const count=x=>Number.isSafeInteger(x)&&x>=0;
const amount=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
export function validWizardCustomerDetail(d,id){
 return !!d&&d.id===id&&[d.cif,d.label,d.type,d.branch,d.identity].every(str)&&Array.isArray(d.history)&&d.history.every(h=>h&&str(h.id)&&['BNS','BNB'].includes(h.direction)&&str(h.workflow)&&amount(h.total_idr)&&(h.invoice_no==null||str(h.invoice_no)))&&new Set(d.history.map(h=>h.id)).size===d.history.length;
}
export function validWizardKyc(d,id){
 if(!d||d.customer_id!==id||!count(d.profile_version)||typeof d.pending!=='boolean'||typeof d.archived!=='boolean'||!str(d.canonical_id)||!['VERIFIED_DEMO','NOT_EVALUATED'].includes(d.status))return false;
 const x=d.document_summary;if(!x||!['total','pending','verified','rejected'].every(k=>count(x[k]))||x.total!==x.pending+x.verified+x.rejected)return false;
 if(d.status==='NOT_EVALUATED')return d.profile_version===0&&d.verified_at===null;
 return d.profile_version>0&&str(d.verified_at)&&Number.isFinite(Date.parse(d.verified_at))&&count(d.age_days)&&d.freshness_hint===(d.age_days>=180?'REVIEW_SUGGESTED':'RECENT_DEMO')&&['NOT_RECORDED','EXPIRED_DEMO','DUE_TODAY_DEMO','VALID_DATE_DEMO'].includes(d.identity_expiry_hint);
}
// Advisory only; never turn a sandbox age hint into clearance or a regulatory rule.
export function wizardKycHint(k){
 if(k.archived)return 'CIF sudah diarsipkan. Pilih nasabah aktif.';
 if(k.status==='NOT_EVALUATED')return 'Profil belum dievaluasi dalam simulasi.';
 return k.freshness_hint==='REVIEW_SUGGESTED'?'Usia profil '+k.age_days+' hari; pengkinian disarankan (indikator demo 180 hari).':'Usia profil '+k.age_days+' hari (indikator demo, bukan clearance).';
}
const issue=(step,message)=>({step,message});
// Local preflight of saved draft only. No write, no stock reservation, no clearance.
// Current rates, scope, optimistic version and final stock checks remain server-authoritative.
export function savedDraftIssue(t){
 if(!t||!str(t.customer_id))return issue(0,'Pilih nasabah sebelum mengajukan transaksi.');
 const rep={representation:t.representation||'SELF',representative_ref:t.representative?.reference||'',representative_name:t.representative?.name||'',relationship:t.representative?.relationship||''};
 if(Object.keys(wizardErrors(0,{t,rep})).length)return issue(0,'Lengkapi data pihak yang hadir sebelum submit.');
 if(!['BNS','BNB'].includes(t.direction)||!Array.isArray(t.lines)||t.lines.length<1||t.lines.length>30||!amount(t.total_idr)||BigInt(t.total_idr)===0n)return issue(1,'Periksa rincian valas dan nominal draft.');
 const seen=new Set();let total=0n;
 for(const l of t.lines){if(!l||!str(l.rate_id)||seen.has(l.rate_id)||![l.face,l.pieces,l.rate,l.volume_fc,l.subtotal_idr].every(amount)||BigInt(l.face)<=0n||BigInt(l.pieces)<=0n||BigInt(l.pieces)>100000n||BigInt(l.rate)<=0n||BigInt(l.face)*BigInt(l.pieces)!==BigInt(l.volume_fc)||BigInt(l.volume_fc)*BigInt(l.rate)!==BigInt(l.subtotal_idr))return issue(1,'Rincian valas tersimpan tidak konsisten. Simpan ulang rincian.');seen.add(l.rate_id);total+=BigInt(l.subtotal_idr)}
 if(total!==BigInt(t.total_idr))return issue(1,'Total draft berbeda dari subtotal valas.');
 if(!Array.isArray(t.legs)||t.legs.some(l=>!l||typeof l!=='object')||Object.keys(wizardErrors(2,{t,legs:t.legs})).length)return issue(2,'Lengkapi alokasi pembayaran sesuai total draft.');
 const info={source_funds:t.source_funds,purpose:t.purpose,scenario:t.scenario,tkm_active:t.tkm_active===true,tkm_indicators:Array.isArray(t.tkm_indicators)?t.tkm_indicators:[],docs:t.documents==='COMPLETE_DEMO'};
 if(Object.keys(wizardErrors(3,{t,info})).length||reviewRequired(t,info)&&t.scenario!=='REVIEW')return issue(3,'Lengkapi informasi, indikator, dan checklist review yang diperlukan.');
 return null;
}
// Read-only approved profile context for both transaction directions. Never project raw identifiers or proposed changes.
export function wizardApprovedProfile(kyc){if(kyc?.status!=='VERIFIED_DEMO'||!kyc.profile)return [];return Object.entries({nationality:'Negara',occupation:'Pekerjaan / usaha',region:'Wilayah',contact:'Kontak sintetis',address:'Alamat sintetis',postal_code:'Kode pos'}).flatMap(([k,label])=>typeof kyc.profile[k]==='string'&&kyc.profile[k].trim()?[[label,kyc.profile[k]]]:[]);}
