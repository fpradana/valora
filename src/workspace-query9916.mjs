// URL state is a whitelist, never a serialization of the full filter object.
import {validDate} from './calendar.mjs';
const sorts=['newest','oldest','total_asc','total_desc','customer_asc','customer_desc','direction_asc','direction_desc'];
const enums={direction:['BNS','BNB'],payment:['UNPAID','PARTIAL','VERIFIED'],workflow:['DRAFT','SUBMITTED','FINANCIAL_REVIEW','REJECTED','CANCELLED'],review:['NOT_EVALUATED','NOT_REQUIRED','PENDING','APPROVED','REJECTED'],physical:['NOT_RESERVED','RESERVED','NOT_RECEIVED','HANDED_OVER','RELEASED']};
const customerEnums={type:['Perorangan','Badan usaha','KUPVA','Bank','Yayasan'],archived:['true','only'],kyc:['NOT_EVALUATED','VERIFIED_DEMO','PENDING'],document_status:['NO_RECORD','REVIEW_PENDING','VERIFIED_ONLY','HAS_REJECTION']};
const customerSorts=['default','cif_asc','cif_desc','label_asc','label_desc','type_asc','type_desc','branch_asc','branch_desc'];
const transactionPrivate=['q','threshold','tkt','tkm','screening','pep','risk'];
const customerPrivate=['q','nationality','occupation','region','birth_from','birth_to','archive_branch','monitoring','screening','risk','pep','eligibility'];
function safeCustomerState(input){
 const out={};for(const [key,values] of Object.entries(customerEnums))if(values.includes(input[key]))out[key]=input[key];
 const a=input.registered_from,b=input.registered_to;
 if(!(a&&b&&(!validDate(a)||!validDate(b)||a>b))){if(validDate(a))out.registered_from=a;if(validDate(b))out.registered_to=b;}
 if(out.archived==='only'){const a=input.archived_from,b=input.archived_to;if(!(a&&b&&(!validDate(a)||!validDate(b)||a>b))){if(validDate(a))out.archived_from=a;if(validDate(b))out.archived_to=b;}}
 const page=String(input.page??'1'),limit=String(input.limit??'12');
 // A page derived from non-portable private criteria is itself not portable.
 if(!customerPrivate.some(k=>String(input[k]??'').trim())&&/^[1-9]\d{0,5}$/.test(page)&&page!=='1')out.page=page;
 if(/^[1-9]\d{0,2}$/.test(limit)&&Number(limit)<=100&&limit!=='12')out.limit=limit;
 if(customerSorts.includes(input.sort)&&input.sort!=='default')out.sort=input.sort;
 return out;
}
export function safeListState(kind,input={},archived=false){
 if(kind==='customers')return safeCustomerState(input);
 if(!['journal','review'].includes(kind))return {};
 const out={};const keys=kind==='review'?['direction','payment']:Object.keys(enums);
 for(const k of keys)if(enums[k].includes(input[k]))out[k]=input[k];
 if(kind==='journal'&&typeof input.currency==='string'&&/^[A-Z]{3}$/.test(input.currency))out.currency=input.currency;
 for(const [from,to] of [['from','to'],...(kind==='journal'&&archived?[['archived_from','archived_to']]:[])]){
  const a=input[from],b=input[to];if(a&&b&&(!validDate(a)||!validDate(b)||a>b))continue;
  if(validDate(a))out[from]=a;if(validDate(b))out[to]=b;
 }
 const page=String(input.page??'1'),limit=String(input.limit??'12');
 // A private free-text search is intentionally not shareable; its page is not portable either.
 if(!transactionPrivate.some(k=>String(input[k]??'').trim())&&/^[1-9]\d{0,5}$/.test(page)&&page!=='1')out.page=page;
 if(/^[1-9]\d{0,2}$/.test(limit)&&Number(limit)<=100&&limit!=='12')out.limit=limit;
 if(sorts.includes(input.sort)&&input.sort!=='newest')out.sort=input.sort;
 return out;
}
export function listQuery(kind,input,archived=false){const q=new URLSearchParams(safeListState(kind,input,archived)).toString();return q?'?'+q:''}
export function readListQuery(kind,search,archived=false){
 const p=new URLSearchParams(search);const values={};for(const key of new Set(p.keys()))if(p.getAll(key).length===1&&['direction','payment','workflow','review','physical','currency','from','to','archived_from','archived_to','page','limit','sort','type','archived','kyc','document_status','registered_from','registered_to'].includes(key))values[key]=p.get(key);
 // Discard page offsets that came from private criteria, even for a pasted legacy URL.
 const privateKeys=kind==='customers'?customerPrivate:transactionPrivate;
 if(privateKeys.some(key=>p.getAll(key).some(value=>value.trim()!=='')))delete values.page;
 const {page='1',limit='12',sort=kind==='customers'?'default':'newest',...filters}=safeListState(kind,values,archived);
 return {filters,view:{page:Number(page),limit:Number(limit),sort}};
}
