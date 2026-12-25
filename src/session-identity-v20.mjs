// Shared canonical session identity boundary for JSON, PostgreSQL and governance.
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const operationalRoles=new Set(['Admin','Owner','Manager','Teller','Compliance']);
export function sessionAccount(state,entry,scope='operational'){
 if(!entry||!own(state?.accounts,entry.user_id))return null;
 const account=state.accounts[entry.user_id];
 if(!account||account.id!==entry.user_id||account.active!==true||typeof account.tenant!=='string'||!account.tenant.trim())return null;
 if(scope==='governance')return entry.governance===true&&account.role==='SuperAdmin'&&account.governance_enabled===true&&account.branch==null&&account.location==null?account:null;
 if(scope!=='operational'||(entry.governance!==undefined&&entry.governance!==false)||!operationalRoles.has(account.role))return null;
 return account;
}
