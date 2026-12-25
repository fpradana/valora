import {customerHistoryPath,validCustomerHistory} from './customer-context9933.mjs';
import {validWorkspaceDirectory} from './directory-read9924.mjs';
export function validWizardCustomers(data){
 return validWorkspaceDirectory('customers',data)&&new Set(data.items.map(x=>x.id)).size===data.items.length&&data.items.every(x=>typeof x.cif==='string'&&x.cif.trim()&&typeof x.label==='string'&&x.label.trim()&&typeof x.type==='string'&&x.type.trim()&&x.archived!==true);
}
export function representativeDirectoryPath(id,q=''){
 if(typeof id!=='string'||!id.trim())throw Error('Draft tidak valid.');
 return 'transactions/'+encodeURIComponent(id)+'/representatives?'+new URLSearchParams({directory:'1',q:q.trim()});
}
export function validWizardRepresentatives(data){
 return Array.isArray(data)&&data.length<=50&&new Set(data.map(x=>x?.id)).size===data.length&&data.every(x=>x&&['id','reference','name','relationship','registered_at'].every(k=>typeof x[k]==='string'&&x[k].trim())&&typeof x.active==='boolean'&&typeof x.can_manage==='boolean'&&Number.isSafeInteger(x.version)&&x.version>=1&&/^DEMO-[A-Za-z0-9-]{3,34}$/.test(x.reference));
}

// Read the canonical paginated history, not insertion order from the customer detail.
export const wizardHistoryPath=id=>customerHistoryPath(id,{page:1,limit:5,sort:'newest'});
export const validWizardHistory=d=>validCustomerHistory(d)&&d.page===1&&d.limit===5&&d.sort==='newest';
