import {validCustomerKyc} from './v20-kyc-interaction.mjs';
// Tab-specific supplementary reads. Shared KPI data and authorization remain on the existing endpoints.
export function workspaceTabReads(page,tab){
 if(page==='settings')return tab==='documents'?{document_types:'document-types'}:{};
 if(page==='compliance')return tab==='rules'?{}:{customers:'customers'};
 return {};
}
export async function readWorkspaceTab(api,page,tab){
 return Object.fromEntries(await Promise.all(Object.entries(workspaceTabReads(page,tab)).map(async ([key,path])=>[key,await api(path)])));
}
export async function readReportWorkspace(api){
 const paths={catalog:'reports/catalog',snapshots:'reports/snapshots',branches:'reports/branches',locations:'reports/locations'};
 return Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([key,path])=>[key,await api(path)])));
}
export async function readCustomerTab(api,id,tab='kyc'){
 const path='customers/'+encodeURIComponent(id);
 // Fetch the scoped customer before its optional KYC profile. No identity or history data stored in URL.
 const customer=await api(path);
 if(!customer||customer.id!==id)throw Error('Respons profil nasabah tidak sesuai.');
 if(tab!=='kyc')return customer;
 const kyc=await api(path+'/kyc');
 if(!validCustomerKyc(kyc,id))throw Error('Respons KYC nasabah tidak sesuai.');
 return {...customer,kyc};
}
