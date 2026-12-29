// CP47: explicit rehearsal coverage. Never infer privileges from a URL prefix.
const id='[A-Za-z0-9_-]{1,100}';
const table={
 rates:{GET:['rates/favorites'],POST:['rates/bulk','rates/favorites'],PATCH:[`rates/${id}`]},
 stock:{GET:['stock/transfers','stock/opening/options','stock/count/preview','stock/count/history',`stock/count/history/${id}`,`stock/history/detail/${id}`],POST:['stock/adjust/bulk',`stock/${id}/adjust`,'stock/transfers',`stock-transfers/${id}/receive`,'stock/opening/preview','stock/opening/commit','stock/count/record',`stock/count/history/${id}/review`]},
 cash:{GET:['cash/requests','cash/pending','cash/movements','shifts',`cash/reconciliations/${id}/review`],POST:['cash/requests/(?:stage|decision)(?:/preview)?','cash/movements','cash/reconcile',`cash/reconciliations/${id}/(?:review|recount)`,'shifts/open',`shifts/${id}/close`]},
 accounting:{GET:['accounting/entries','corrections','accounting/operational-reviews'],POST:['corrections']},
 customers:{PATCH:[`customers/${id}`],GET:[`customers/${id}`,`customers/${id}/(?:history|kyc|kyc-history)`,'customer-imports','kyc/merges/preview'],POST:['customers','kyc/merges','customers/export','customer-imports/preview',`customer-imports/${id}/commit`,`customers/${id}/synthetic-document`,`customers/${id}/(?:kyc|documents)`,`kyc-requests/${id}/withdraw`]},
 imports:{GET:['imports',`imports/${id}`],POST:['imports/preview',`imports/${id}/commit`,'imports/negative-stock-simulation']},
 'kyc-review':{GET:['kyc/workspace','kyc/requests','kyc/merges']},
 compliance:{GET:['compliance/workspace',`screenings/${id}/context`],POST:['compliance/screenings','compliance/watchlist','compliance/cases',`screenings/${id}/review`,`compliance-cases/${id}/review`]},
 reports:{GET:['reports/catalog','reports/snapshots','reports/branches','reports/locations','reports/lku-draft','reports/lku-year',`reports/snapshots/${id}`,'reports/preview/(?:ALL|CONSOLIDATED|SUMMARY|THRESHOLD|TKT|TKM|UKA_STOCK|RATES|UNDERLYING|PAYMENT|SIPESAT|DENOMINATION|LKU|GOAML)','reports/drilldown/(?:CONSOLIDATED|SUMMARY|DENOMINATION|PAYMENT)','underlying/documents'],POST:['reports/lku-draft','reports/snapshots',`reports/snapshots/${id}/(?:export|beta-export)`,'underlying/documents/export']},
 monitoring:{GET:['operations/branches','operations/branches/compliance-summary','operations/branches/history']},
 settings:{GET:['admin/workspace','admin/accounts','admin/branches','admin/locations','admin/rates','admin/settings','admin/integration-reference','admin/invoice-template','admin/invoice-number-preview','admin/document-types','admin/bank-references','admin/company-profile','admin/legal-bank','admin/legal-profile','admin/master-history','document-types','command-reconciliations'],POST:['admin/document-types','admin/company-profile','admin/legal-profile','admin/bank-references','admin/integration-reference','admin/accounts','admin/branches','admin/locations','admin/rates','admin/settings','admin/invoice-template','admin/invoice-counter-advance',`admin/accounts/${id}/(?:profile|assignment|reset-password|status)`,`admin/branches/${id}/rename`,`admin/locations/${id}/rename`,`admin/rates/${id}/status`,`command-reconciliations/${id}/resolve`]},
 exchange:{GET:['transactions/stock-advisory']},
 help:{GET:['beta/feedback','help/manual',`help/manual/${id}`,'notifications'],POST:['beta/feedback',`beta/feedback/${id}/status`]},
};
const rows=Object.entries(table).flatMap(([feature,methods])=>Object.entries(methods).flatMap(([method,paths])=>paths.map(path=>({feature,method,pattern:new RegExp(`^${path}$`),level:method==='GET'?'VIEWER':'EDITOR'}))));
const advancedReviews=[['accounting','accounting.approve','correction_cases',`corrections/(${id})/review`],['kyc-review','kyc-review.decide','kyc_requests',`kyc-requests/(${id})/review`],['kyc-review','kyc-review.decide','kyc_documents',`kyc-documents/(${id})/review`],['kyc-review','kyc-review.decide','merge_requests',`kyc-merges/(${id})/review`]].map(([feature,action,collection,path])=>({feature,action,collection,pattern:new RegExp(`^${path}$`)}));
const financial=new RegExp(`^transactions/(${id})/(?:legs/${id}/settlements|handover)$`);
export function extensionRoute(method,path){
 // Recovery only exposes opaque own-command status or requests a reconciliation; domain checks scope.
 if((method==='GET'&&new RegExp(`^commands/[A-Za-z0-9_-]{8,100}$`).test(path))||(method==='POST'&&new RegExp(`^commands/[A-Za-z0-9_-]{8,100}/reconcile$`).test(path)))return {action:'recovery.own',selfRecovery:true};
 const doc=method==='POST'&&new RegExp(`^transactions/(${id})/underlying-documents/${id}/preview$`).exec(path);
 if(doc)return {action:'journal.detail',feature:'journal',level:'VIEWER',recordId:doc[1],transactionRead:true};
 const list=method==='GET'&&new RegExp(`^transactions/(${id})/underlying-documents$`).exec(path);
 if(list)return {action:'journal.detail',feature:'journal',level:'VIEWER',recordId:list[1],transactionRead:true};
 const context=method==='GET'&&new RegExp(`^transactions/(${id})/review-context$`).exec(path);
 if(context)return {action:'review.read',feature:'review',level:'VIEWER',recordId:context[1],transactionRead:true};
 const reconcile=method==='POST'&&new RegExp(`^transactions/(${id})/operational-review$`).exec(path);
 if(reconcile)return {action:'accounting.approve',feature:'accounting',level:'EDITOR',recordId:reconcile[1],transactionAdvanced:true};
 const correct=method==='POST'&&new RegExp(`^transactions/(${id})/(?:review-tkm-correct|review-amend)$`).exec(path);
 if(correct)return {action:'review.decide',feature:'review',level:'EDITOR',recordId:correct[1],transactionAdvanced:true};
 const draft= new RegExp(`^transactions/(${id})/(representatives|underlying-documents)$`).exec(path);
 if(draft&&((method==='GET'&&draft[2]==='representatives')||method==='POST'||(method==='PATCH'&&draft[2]==='representatives')))return {action:'exchange.updateDraft',feature:'exchange',level:'EDITOR',recordId:draft[1],draftRelated:true};
 const download=method==='POST'&&new RegExp(`^kyc-documents/(${id})/download$`).exec(path);
 if(download)return {action:'customers.read',feature:'customers',level:'VIEWER',recordId:download[1],documentRead:true};
 const cancel=method==='POST'&&new RegExp(`^transactions/(${id})/cancel$`).exec(path);
 if(cancel)return {action:'cash.transactionExecution',feature:'cash',level:'EDITOR',recordId:cancel[1],financial:true};
 if(method==='POST'&&new RegExp(`^imports/${id}/commit$`).test(path))return {action:'imports.write',feature:'imports',level:'EDITOR',compoundImport:true};
 if(method==='POST'&&path==='journal/invoices-zip')return {action:'journal.export',feature:'journal',level:'VIEWER',advancedExport:true};
 if(method==='POST'){for(const r of advancedReviews){const m=r.pattern.exec(path);if(m)return {action:r.action,feature:r.feature,level:'EDITOR',recordId:m[1],collection:r.collection,advanced:true};}}
 const f=method==='POST'&&financial.exec(path);if(f)return {action:'cash.transactionExecution',feature:'cash',level:'EDITOR',recordId:f[1],financial:true};
 const match=rows.find(r=>r.method===method&&r.pattern.test(path));return match?{action:match.feature+'.'+(method==='GET'?'read':'write'),feature:match.feature,level:match.level,recordId:null}:null;
}
export function extensionDecision(policy,actor,route){const level=policy.roles[actor.role]?.features[route.feature];return {allowed:level==='EDITOR'||(level==='VIEWER'&&route.level==='VIEWER'),reason:level==='EDITOR'||(level==='VIEWER'&&route.level==='VIEWER')?'POLICY_ALLOWS':'ACCESS_LEVEL'};}
