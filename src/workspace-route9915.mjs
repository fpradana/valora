import {parseReviewEntity,reviewEntityPath} from './review-route9918.mjs';
import {initialWizardStep} from './form-validation993.mjs';
export const menus=Object.freeze(['dashboard','exchange','imports','journal','rates','stock','cash','accounting','customers','review','kyc-review','compliance','reports','audit','monitoring','settings','help']);
export const steps=Object.freeze(['nasabah','rincian-valas','pembayaran','informasi-dokumen','konfirmasi']);
const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
const stockTabs=['position','opening','count','transfer','history'],sections={cash:['position','movements','shifts','reconciliation','pending'],settings:['accounts','org','master','config','invoice','documents','legal'],compliance:['screenings','watchlist','cases','rules']},customerTabs=['kyc','identity','history'];
export function parseWorkspaceRoute(path){
 if(typeof path!=='string')return null;
 if(path==='/'||path==='/workspace'||path==='/workspace/')return {page:'dashboard'};
 const a=path.replace(/\/$/,'').split('/');if(a[0]!==''||a[1]!=='workspace')return null;
 const p=a.slice(2),[m,b,c,d]=p;
 const reviewEntity=parseReviewEntity(p);if(reviewEntity)return reviewEntity;
 if(p.length===1&&menus.includes(m))return {page:m};
 if(p.length===2&&Object.hasOwn(sections,m)&&sections[m].includes(b))return {page:m,tab:b};
 if(m==='imports'&&b==='batch'&&p.length===3&&idOK(c))return {page:m,entity:'batch',id:c};
 if(m==='reports'&&b==='snapshot'&&p.length===3&&idOK(c))return {page:m,entity:'snapshot',id:c};
 if(m==='reports'&&p.length===2&&/^[A-Z][A-Z0-9_]{0,39}$/.test(b))return {page:m,tab:b};
 if(m==='stock'&&p.length===2&&stockTabs.includes(b))return {page:m,tab:b};
 if(m==='rates'&&p.length===3&&idOK(b)&&c==='bulk')return {page:'rate-bulk',id:b};
 if(m==='settings'&&b==='master'&&p.length===4&&idOK(c)&&d==='status')return {page:'master-status',id:c};
 if(m==='rates'&&p.length===3&&idOK(b)&&c==='edit')return {page:'rate-edit',id:b};
 if(m==='rates'&&p.length===2&&b==='board')return {page:m,tab:b};
 if(m==='journal'&&p.length===2&&b==='archives')return {page:m,tab:b};
 if(m==='exchange'&&b==='draft'&&idOK(c)&&p.length===4&&steps.includes(d))return {page:'wizard',id:c,step:steps.indexOf(d)};
 if(['journal','review'].includes(m)&&idOK(b)&&c==='settlement'&&p.length===4&&idOK(d))return {page:'settlement',id:b,leg:d,...(m==='review'?{origin:'review'}:{})};
 if(['journal','review'].includes(m)&&idOK(b)&&p.length===3&&['detail','invoice'].includes(c))return {page:c,id:b,...(m==='review'?{origin:'review'}:{})};
 if(m==='settings'&&p.length===3&&c==='create'&&['accounts','branches','locations','master'].includes(b))return {page:'admin-create',tab:({accounts:'account',branches:'branch',locations:'location',master:'rate'})[b]};
 if(m==='customers'&&b==='merge'&&p.length===2)return {page:'customer-merge'};
 if(m==='customers'&&b==='register'&&p.length===2)return {page:'customer-register'};
 if(m==='customers'&&idOK(b)&&p.length===3&&customerTabs.includes(c))return {page:'customer-detail',id:b,tab:c};
 return null;
}
export function workspacePath(r){
 if(!r||typeof r!=='object')throw Error('Rute workspace tidak valid.');
 if(r.page==='wizard'&&idOK(r.id)&&Number.isInteger(r.step)&&r.step>=0&&r.step<steps.length)return `/workspace/exchange/draft/${r.id}/${steps[r.step]}`;
 if(r.page==='settlement'&&idOK(r.id)&&idOK(r.leg)&&(!r.origin||r.origin==='review'))return `/workspace/${r.origin==='review'?'review':'journal'}/${r.id}/settlement/${r.leg}`;
 if(['detail','invoice'].includes(r.page)&&idOK(r.id))return `/workspace/${r.origin==='review'?'review':'journal'}/${r.id}/${r.page}`;
 if(r.page==='rate-bulk'&&idOK(r.id)&&!r.tab&&!r.entity&&!r.origin)return `/workspace/rates/${r.id}/bulk`;
 if(r.page==='master-status'&&idOK(r.id)&&!r.tab&&!r.entity&&!r.origin)return `/workspace/settings/master/${r.id}/status`;
 if(r.page==='rate-edit'&&idOK(r.id)&&!r.tab&&!r.entity&&!r.origin)return `/workspace/rates/${r.id}/edit`;
 if(r.page==='admin-create'&&!r.id&&!r.entity&&['account','branch','location','rate'].includes(r.tab))return `/workspace/settings/${({account:'accounts',branch:'branches',location:'locations',rate:'master'})[r.tab]}/create`;
 if(r.page==='customer-merge'&&!r.id&&!r.tab&&!r.entity)return '/workspace/customers/merge';
 if(r.page==='customer-register'&&!r.id&&!r.tab&&!r.entity)return '/workspace/customers/register';
 if(r.page==='customer-detail'&&idOK(r.id)&&customerTabs.includes(r.tab))return `/workspace/customers/${r.id}/${r.tab}`;
 if(r.entity){const reviewPath=reviewEntityPath(r);if(reviewPath)return reviewPath;if(r.page==='imports'&&r.entity==='batch'&&idOK(r.id))return `/workspace/imports/batch/${r.id}`;if(r.page==='reports'&&r.entity==='snapshot'&&idOK(r.id))return `/workspace/reports/snapshot/${r.id}`;throw Error('Rute entitas tidak valid.');}
 if(menus.includes(r.page)){
  const base='/workspace/'+r.page;
  if(r.tab==null||r.tab==='')return base;
  // Only a single tab segment belonging to this menu can be serialized.
  // An entity route must use its explicit entity/id contract above.
  if(typeof r.tab!=='string'||!/^[A-Za-z0-9_]+$/.test(r.tab))throw Error('Rute tab tidak valid.');
  const parsed=parseWorkspaceRoute(base+'/'+r.tab);
  if(parsed?.page!==r.page||parsed.tab!==r.tab||parsed.entity||parsed.id)throw Error('Rute tab tidak valid.');
  return base+'/'+r.tab;
 }
 throw Error('Rute workspace tidak valid.');
}
export function routeCapability(r){return r?.origin==='review'&&['detail','invoice','settlement'].includes(r.page)?'review':r?.page==='wizard'?'exchange':['admin-create','master-status'].includes(r?.page)?'settings':['rate-edit','rate-bulk'].includes(r?.page)?'rates':['customer-detail','customer-register','customer-merge'].includes(r?.page)?'customers':['detail','invoice','settlement'].includes(r?.page)?'journal':r?.page;}
export function allowedRoute(r,capabilities){return !!r&&capabilities.includes(routeCapability(r));}
export function resumeStep(t,requested){const max=initialWizardStep(t);return Number.isInteger(requested)&&requested>=0?Math.min(requested,max):max;}
export function customerPickerPath(q='',page=1,limit=12){const query=q.trim();if(query&&query.length<3)throw Error('Masukkan minimal tiga karakter, atau kosongkan untuk semua nasabah.');return 'customers?'+new URLSearchParams({q:query,archived:'false',page:String(page),limit:String(limit),sort:'label_asc'});}
