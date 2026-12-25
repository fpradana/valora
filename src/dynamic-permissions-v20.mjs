// CP38 foundation only. Not wired into sessions, domain, SQL or API yet.
// Do not activate a new role until every entry point has been classified and migrated.
import {capabilities} from './domain.mjs';
import {menus} from './workspace-route9915.mjs';
export const SUPER_ADMIN='SuperAdmin';
export const configurableRoles=Object.freeze(['Admin','Owner','Manager','Teller','Compliance']);
export const permissionLevels=Object.freeze(['NONE','VIEWER','EDITOR']);
export const permissionFeatures=menus;
const existingEditors={Admin:['settings','rates','customers','cash','stock','accounting','reports'],Owner:[],Manager:['rates','stock','cash','accounting','customers','review','kyc-review','reports','monitoring'],Teller:['exchange','imports','stock','cash','customers'],Compliance:['customers','review','kyc-review','compliance','reports']};
// Starter action registry, deliberately incomplete. Unknown actions must be denied.
export const permissionActions=Object.freeze(Object.fromEntries(Object.entries({
 ...Object.fromEntries(['dashboard','rates','stock','cash','customers','review','reports','audit','monitoring','settings'].map(feature=>[feature+'.read',{feature,level:'VIEWER'}])),
 'exchange.read':{feature:'exchange',level:'VIEWER'},
 'exchange.create':{feature:'exchange',level:'EDITOR',operator:true},
 'exchange.updateDraft':{feature:'exchange',level:'EDITOR',operator:true,record:true,own:true},
 'exchange.submit':{feature:'exchange',level:'EDITOR',operator:true,record:true,own:true},
 'journal.read':{feature:'journal',level:'VIEWER'},
 'journal.detail':{feature:'journal',level:'VIEWER',record:true},
 'journal.export':{feature:'journal',level:'VIEWER',advanced:true},
 'review.decide':{feature:'review',level:'EDITOR',advanced:true,record:true,independent:true},
 'kyc-review.decide':{feature:'kyc-review',level:'EDITOR',advanced:true,record:true,independent:true},
 'accounting.approve':{feature:'accounting',level:'EDITOR',advanced:true,record:true,independent:true},
 'permissions.manage':{superOnly:true,reauth:true},
}).map(([k,v])=>[k,Object.freeze(v)])));
const advanced=Object.keys(permissionActions).filter(k=>permissionActions[k].advanced);
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const identifier=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=100;
// These defaults are a migration draft, NOT a claim of parity with all legacy API actions.
export function draftPermissionPolicy(tenant){
 if(!identifier(tenant))throw Error('Tenant permission tidak valid');
 const roles=Object.fromEntries(configurableRoles.map(role=>[role,{features:Object.fromEntries(permissionFeatures.map(f=>[f,capabilities[role].includes(f)?(existingEditors[role].includes(f)?'EDITOR':'VIEWER'):'NONE'])),advanced:Object.fromEntries(advanced.map(a=>[a,({Admin:['journal.export','accounting.approve'],Manager:['journal.export','review.decide','kyc-review.decide','accounting.approve'],Compliance:['review.decide','kyc-review.decide']})[role]?.includes(a)||false]))}]));
 return {schema:1,tenant,revision:1,roles};
}
export function validPermissionPolicy(p){
 return exact(p,['schema','tenant','revision','roles'])&&p.schema===1&&identifier(p.tenant)&&Number.isSafeInteger(p.revision)&&p.revision>0&&exact(p.roles,configurableRoles)&&configurableRoles.every(role=>{const r=p.roles[role];return exact(r,['features','advanced'])&&exact(r.features,permissionFeatures)&&permissionFeatures.every(f=>permissionLevels.includes(r.features[f]))&&exact(r.advanced,advanced)&&advanced.every(a=>typeof r.advanced[a]==='boolean');});
}
export function revisePermissionPolicy(current,expectedRevision,role,proposed){
 if(!validPermissionPolicy(current)||expectedRevision!==current.revision||current.revision===Number.MAX_SAFE_INTEGER||!configurableRoles.includes(role))throw Error('Permission policy tidak valid atau kedaluwarsa');
 const next=structuredClone(current);next.roles[role]=structuredClone(proposed);next.revision++;
 if(!validPermissionPolicy(next))throw Error('Permission role tidak valid');return next;
}
// Internal resolver. Context must be loaded by the future server adapter, never from user payload.
// Even an allowed result cannot bypass lifecycle rules, balances, MFA or existing domain checks.
export function evaluatePermission(policy,actor,action,context={}){
 const deny=reason=>({allowed:false,reason});
 if(!validPermissionPolicy(policy)||!plain(actor)||!identifier(actor.id)||actor.tenant!==policy.tenant||![SUPER_ADMIN,...configurableRoles].includes(actor.role)||actor.active!==true)return deny('IDENTITY_OR_POLICY_INVALID');
 if(!plain(context)||typeof action!=='string'||!Object.hasOwn(permissionActions,action))return deny('ACTION_UNCLASSIFIED');
 const spec=permissionActions[action];const superAdmin=actor.role===SUPER_ADMIN;
 if(spec.superOnly&&!superAdmin)return deny('SUPER_ADMIN_REQUIRED');
 if(spec.reauth&&context.reauthenticated!==true)return deny('REAUTH_REQUIRED');
 if(!superAdmin){const r=policy.roles[actor.role],level=r.features[spec.feature];if(level==='NONE'||(spec.level==='EDITOR'&&level!=='EDITOR'))return deny('ACCESS_LEVEL');if(spec.advanced&&r.advanced[action]!==true)return deny('ADVANCED_PERMISSION_REQUIRED');}
 const record=context.record;
 if(spec.record&&!plain(record))return deny('RECORD_REQUIRED');
 if(record&&(record.tenant!==actor.tenant||(actor.branch&&record.branch!==actor.branch)||(actor.location&&record.location!==actor.location)))return deny('SCOPE_DENIED');
 if(spec.own&&record.creator!==actor.id)return deny('MAKER_REQUIRED');
 if(spec.independent&&(!identifier(record.creator)||record.creator===actor.id))return deny('INDEPENDENT_REVIEW_REQUIRED');
 if(spec.operator){const op=context.operator;if(!plain(op)||op.tenant!==actor.tenant||!identifier(op.branch)||!identifier(op.location)||!identifier(op.shiftId)||op.shiftOpen!==true||(actor.branch&&op.branch!==actor.branch)||(actor.location&&op.location!==actor.location)||(record&&(record.branch!==op.branch||record.location!==op.location)))return deny('OPERATOR_CONTEXT_REQUIRED');}
 return {allowed:true,reason:'POLICY_ALLOWS'};
}
export function visiblePermissionFeatures(policy,actor){
 if(!validPermissionPolicy(policy)||!plain(actor)||actor.active!==true||!identifier(actor.id)||actor.tenant!==policy.tenant)return [];
 if(actor.role===SUPER_ADMIN)return [...permissionFeatures];
 if(!configurableRoles.includes(actor.role))return [];
 return permissionFeatures.filter(f=>policy.roles[actor.role].features[f]!=='NONE');
}
