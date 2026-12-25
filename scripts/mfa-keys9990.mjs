// Offline JSON-only local rehearsal; no secret values in output or argv.
import {existsSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {DemoStore} from '../src/store.mjs';
import {mfaRotationReadiness,rotateMfaKeys} from '../src/mfa9985.mjs';
try{
 const action=process.argv[2]||'check',dir=process.env.VALORA_DATA_DIR;
 if(!['check','rotate'].includes(action)||process.argv.length>3||process.env.VALORA_MODE!=='simulation'||process.env.VALORA_STORAGE!=='json'||process.env.DATABASE_URL||!dir||!existsSync(join(dir,'demo-state.json'))||!lstatSync(join(dir,'demo-state.json')).isFile())throw Error('REHEARSAL_SCOPE_REQUIRED');
 if(action==='rotate'&&process.env.VALORA_MFA_ROTATE_CONFIRM!=='OFFLINE_SYNTHETIC_BACKUP_VERIFIED')throw Error('REHEARSAL_CONFIRMATION_REQUIRED');
 const store=new DemoStore(dir);
 const result=action==='check'?store.execute(s=>mfaRotationReadiness(s)):store.execute(s=>rotateMfaKeys(s),true);
 console.log(JSON.stringify({mode:'LOCAL_SYNTHETIC_JSON_ONLY',action,...result},null,2));
}catch(e){console.error('MFA maintenance blocked:', ['REHEARSAL_SCOPE_REQUIRED','REHEARSAL_CONFIRMATION_REQUIRED'].includes(e.message)?e.message:e.code==='MFA_KEY_UNAVAILABLE'?'MFA_KEY_UNAVAILABLE':'MAINTENANCE_FAILED');process.exitCode=1;}
