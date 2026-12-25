// Client presentation guard only; API remains authoritative.
import {roleBoundaryAllows,roleEditorRouteAllows} from './permission-role-boundaries-v20.mjs';
import {extensionRoute} from './permission-route-extension-v20.mjs';
import {routeCapability,allowedRoute} from './workspace-route9915.mjs';
export function workspacePermission(session,feature){return session?.permission_mode==='REHEARSAL'?(session.permission?.configured?.features?.[feature]??'NONE'):null;}
export const canEditWorkspace=(session,feature)=>session?.permission_mode!=='REHEARSAL'||(workspacePermission(session,feature)==='EDITOR'&&!(feature==='rates'&&session?.user?.role==='Owner'));
export const canReadWorkspace=(session,feature)=>session?.permission_mode!=='REHEARSAL'||['VIEWER','EDITOR'].includes(workspacePermission(session,feature));
const editors={wizard:'exchange','admin-create':'settings','master-status':'settings','rate-edit':'rates','rate-bulk':'rates','customer-register':'customers','customer-merge':'customers',settlement:'cash'};
export function allowedPermissionRoute(route,session){return allowedRoute(route,session?.capabilities??[])&&(session?.permission_mode!=='REHEARSAL'||['VIEWER','EDITOR'].includes(workspacePermission(session,routeCapability(route))))&&(!['detail','invoice','settlement'].includes(route.page)||canReadWorkspace(session,'journal'))&&(!Object.hasOwn(editors,route.page)||canEditWorkspace(session,editors[route.page]))&&(session?.permission_mode!=='REHEARSAL'||roleEditorRouteAllows(session?.user?.role,route.page)&&(!['rate-edit','rate-bulk'].includes(route.page)||canEditRatePrices(session))&&(route.page!=='settlement'||['Teller','Manager'].includes(session?.user?.role)));}
export function canUseAdvancedPermission(session,feature,action){return canEditWorkspace(session,feature)&&(session?.permission_mode!=='REHEARSAL'||session.permission?.configured?.advanced?.[action]===true);}
export function permissionMutationAllowed(session,method,path){
 if(session?.permission_mode!=='REHEARSAL'||method==='GET'||path.startsWith('auth/')||path==='demo/login')return true;
 const clean=path.split('?')[0];if(!roleBoundaryAllows(session?.user?.role,method,clean))return false;const ext=extensionRoute(method,clean);if(ext){if(ext.selfRecovery)return true;if(ext.feature==='rates'&&clean==='rates/favorites'&&method==='POST')return canEditRateFavorites(session);if(ext.feature==='rates'&&!canEditRatePrices(session))return false;if(ext.financial&&!['Teller','Manager'].includes(session?.user?.role))return false;if(ext.feature==='help'&&clean!=='beta/feedback'&&!['Admin','Owner'].includes(session?.user?.role))return false;const level=workspacePermission(session,ext.feature);if(ext.level==='EDITOR'&&!canEditWorkspace(session,ext.feature))return false;return (level==='EDITOR'||(level==='VIEWER'&&ext.level==='VIEWER'))&&(!(ext.advanced||ext.transactionAdvanced||ext.advancedExport)||session.permission?.configured?.advanced?.[ext.action]===true)&&(!ext.compoundImport||canEditWorkspace(session,'exchange'));}
 if(method==='POST'&&clean==='journal/export')return ['VIEWER','EDITOR'].includes(workspacePermission(session,'journal'))&&session.permission?.configured?.advanced?.['journal.export']===true;
 if(method==='POST'&&/^transactions\/[\w-]+\/review$/.test(clean))return canEditWorkspace(session,'review')&&session.permission?.configured?.advanced?.['review.decide']===true;
 if((method==='POST'&&(clean==='transactions'||/^transactions\/[\w-]+\/(submit|archive)$/.test(clean)))||(method==='PATCH'&&/^transactions\/[\w-]+\/(customer|info)$/.test(clean))||(method==='PUT'&&/^transactions\/[\w-]+\/(lines|payment-plan|documents)$/.test(clean)))return canEditWorkspace(session,'exchange');
 // Unknown commands fail closed, matching the rehearsal server.
 return false;
}
export function readOnlyWorkspace(route,session){const feature=routeCapability(route);return canReadWorkspace(session,feature)&&!canEditWorkspace(session,feature);}

export function canUseExchangeEditor(session){return canEditWorkspace(session,'exchange')&&(session?.permission_mode!=='REHEARSAL'||session.capabilities?.includes('exchange')===true);}

// Preserve the existing domain role check for prices; Viewer must not see editing controls.
export const canEditRatePrices=session=>['Admin','Manager'].includes(session?.user?.role)&&canEditWorkspace(session,'rates');
export const canReadRateStock=session=>['Teller','Admin','Manager'].includes(session?.user?.role)&&(session?.permission_mode!=='REHEARSAL'||['VIEWER','EDITOR'].includes(workspacePermission(session,'stock')));

// A personal favorite does not confer price editing authority.
export const canEditRateFavorites=session=>['Owner','Teller','Manager','Admin','Compliance'].includes(session?.user?.role)&&(session?.permission_mode==='REHEARSAL'?workspacePermission(session,'rates')==='EDITOR':session?.user?.role!=='Owner');
