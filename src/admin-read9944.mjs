// Read-only guard; intentionally accepts version-zero defaults from the API.
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const versioned=x=>record(x)&&Number.isSafeInteger(x.version)&&x.version>=0;
export function validLegalBankRead(x){
 if(!record(x)||x.policy!=='METADATA_ONLY'||!versioned(x.legal)||!versioned(x.company)||typeof x.company.company_name!=='string'||!Array.isArray(x.accounts))return false;
 if(x.company.company_profile!=null&&!record(x.company.company_profile))return false;
 const refs=new Set();
 for(const a of x.accounts){if(!versioned(a)||!['account_ref','bank','holder'].every(k=>typeof a[k]==='string'&&a[k].trim())||!['TRANSFER','QRIS','BOTH'].includes(a.usage)||typeof a.active!=='boolean'||refs.has(a.account_ref))return false;refs.add(a.account_ref)}
 return true;
}
