// Read-only internal preview of policy impact; does not grant access or mutate sessions.
import {permissionEditorPreview} from './permission-editor-v20.mjs';
import {readStagedPolicy} from './permission-storage-v20.mjs';
import {capabilities} from './domain.mjs';
export function previewPermissionImpact(s,tenant,role,proposed){
 const preview=permissionEditorPreview(readStagedPolicy(s,tenant),role,proposed);
 const affected=new Set(Object.values(s.accounts||{}).filter(a=>a.tenant===tenant&&a.role===role).map(a=>a.id));
 const sessionRecords=Object.values(s.sessions||{}).filter(x=>affected.has(x.user_id)).length;
 const legacy=capabilities[role]||[];
 return {...preview,affectedAccounts:affected.size,sessionRecordsToRevoke:sessionRecords,legacyNavigationBlocked:Object.keys(preview.proposed.features).filter(f=>preview.proposed.features[f]!=='NONE'&&!legacy.includes(f)),liveGrantSupported:false};
}
