// Shared rehearsal role ceilings for audited legacy operations; grants cannot bypass domain roles.
const stockRoles=['Teller','Manager','Admin'];
const supervisors=['Manager','Admin'];
export function roleBoundaryAllows(role,method,path){
 if((method==='GET'&&path==='accounting/operational-reviews')||(method==='POST'&&/^transactions\/[A-Za-z0-9_-]{1,100}\/operational-review$/.test(path)))return role==='Manager';
 if(/^cash\/requests(?:\/|$)/.test(path))return supervisors.includes(role);
 // Cash movement and stock custody mutations already require a supervisor in the domain.
 if(method==='POST'&&(path==='cash/movements'||path==='stock/transfers'||path==='stock/adjust/bulk'
   ||/^stock\/[A-Za-z0-9_-]{1,100}\/adjust$/.test(path)
   ||/^stock-transfers\/[A-Za-z0-9_-]{1,100}\/receive$/.test(path)))return supervisors.includes(role);
 if(method==='POST'&&path==='customers')return stockRoles.includes(role);
 if(method==='POST'&&path==='kyc/merges')return supervisors.includes(role);
 if(method==='GET'&&path==='kyc/merges/preview')return ['Compliance',...supervisors].includes(role);
 if((method==='GET'&&/^stock\/count\/(?:preview|history(?:\/[A-Za-z0-9_-]{1,100})?)$/.test(path))||(method==='POST'&&path==='stock/count/record'))return stockRoles.includes(role);
 if(method==='POST'&&/^stock\/count\/history\/[A-Za-z0-9_-]{1,100}\/review$/.test(path))return supervisors.includes(role);
 return true;
}
export function roleEditorRouteAllows(role,page){
 if(page==='customer-register')return roleBoundaryAllows(role,'POST','customers');
 if(page==='customer-merge')return roleBoundaryAllows(role,'POST','kyc/merges');
 if(['admin-create','master-status'].includes(page))return role==='Admin';
 return true;
}
