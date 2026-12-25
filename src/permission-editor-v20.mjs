// Pure preview model. No HTTP write, no privileged activation.
import {validPermissionPolicy,revisePermissionPolicy,permissionFeatures,permissionLevels,configurableRoles} from './dynamic-permissions-v20.mjs';
export function permissionEditorPreview(policy,role,proposed){
 if(!validPermissionPolicy(policy)||!configurableRoles.includes(role))throw Error('Invalid policy or role');
 const next=revisePermissionPolicy(policy,policy.revision,role,proposed);
 const before=policy.roles[role],after=next.roles[role];
 const changes=[...permissionFeatures.filter(f=>before.features[f]!==after.features[f]).map(f=>({kind:'feature',key:f,from:before.features[f],to:after.features[f]})),...Object.keys(before.advanced).filter(f=>before.advanced[f]!==after.advanced[f]).map(f=>({kind:'advanced',key:f,from:before.advanced[f],to:after.advanced[f]}))];
 return {tenant:policy.tenant,role,expectedRevision:policy.revision,proposed:structuredClone(after),changes,counts:Object.fromEntries(permissionLevels.map(l=>[l,permissionFeatures.filter(f=>after.features[f]===l).length])),requiresReauthentication:true,activationBlocked:true};
}
