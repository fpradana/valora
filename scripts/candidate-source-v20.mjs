// Explicit source and QA fixture allowlist; never copy private runtime state or historical QA logs.
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,lstatSync,cpSync,mkdirSync} from 'node:fs';
import {join,resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const project=resolve(fileURLToPath(new URL('..',import.meta.url)));
export const CANDIDATE_PATHS=Object.freeze(["app", "src", "scripts", "migrations", "public", "tests", "package.json", "package-lock.json", "next.config.mjs", "tsconfig.json", "next-env.d.ts", "RUN_CP74_QA.cmd", "RUN_CP74_QA.ps1", "RUN_CP73_QA.cmd", "RUN_CP73_QA.ps1", "RUN_CP72_QA.cmd", "RUN_CP72_QA.ps1", "RUN_CP71_QA.cmd", "RUN_CP71_QA.ps1", "RUN_CP70_QA.cmd", "RUN_CP70_QA.ps1", "RUN_CP69_QA.cmd", "RUN_CP69_QA.ps1", "RUN_CP68_QA.cmd", "RUN_CP68_QA.ps1", "RUN_CP67_QA.cmd", "RUN_CP67_QA.ps1", "RUN_CP66_QA.cmd", "RUN_CP66_QA.ps1", "RUN_CP65_QA.cmd", "RUN_CP65_QA.ps1", "RUN_CP64_QA.cmd", "RUN_CP64_QA.ps1", "RUN_CP63_QA.cmd", "RUN_CP63_QA.ps1", "RUN_CP57_QA.cmd", "RUN_CP57_QA.ps1", "RUN_CP58_SECURITY_QA.cmd", "RUN_CP58_SECURITY_QA.ps1", "RUN_SECURITY_PG_QA.cmd", "RUN_SECURITY_PG_QA.ps1", "RUN_PG_ALL_QA.ps1", "docs/UI24_CLASSIC_BASELINE_HASHES.json", "docs/figma-routes.json", "docs/figma-v20/Classic.json", "docs/figma-v20/Purity.json", "docs/figma-v20/Aura.json", "docs/figma-v20/route-map.csv"]);
// Stable order, content-based fingerprint. Docs/logs and private/runtime data are deliberately excluded.
export function candidateFingerprint(root=project){
 const paths=[];const walk=p=>{const name=relative(root,p).split('\\').join('/');if(/(^|\/)(\.env(?:\.[^/]*)?|node_modules|\.next|\.git|private-beta|QA_[^/]*|coverage|__pycache__)(\/|$)|\.(pem|key|pfx|p12|sqlite|sqlite3|db|log|zip|bak)$/i.test(name))throw Error('Unexpected private or generated candidate path: '+name);const st=lstatSync(p);if(st.isSymbolicLink())throw Error('Unexpected source symlink');if(st.isDirectory()){for(const n of readdirSync(p).sort())walk(join(p,n));}else if(st.isFile())paths.push(p);else throw Error('Unexpected source file');};
 for(const n of CANDIDATE_PATHS)walk(join(root,n));
 const hash=createHash('sha256');const entries=paths.map(p=>[relative(root,p).split('\\').join('/'),p]).sort(([a],[b])=>a<b?-1:a>b?1:0);for(const [name,p] of entries){hash.update(name+'\0'+createHash('sha256').update(readFileSync(p)).digest('hex')+'\n');}return {algorithm:'sha256',files:paths.length,digest:hash.digest('hex')};
}
export function sameCandidate(a,b){return a?.algorithm==='sha256'&&b?.algorithm==='sha256'&&Number.isSafeInteger(a.files)&&a.files>0&&a.files===b.files&&/^[a-f0-9]{64}$/.test(a.digest||'')&&a.digest===b.digest;}
export function assertCandidate(actual,expected=candidateFingerprint()){if(!sameCandidate(actual,expected))throw Error('QA source fingerprint mismatch or missing provenance');return true;}
export function copyQaCandidate(root,target){
 const before=candidateFingerprint(root);
 for(const n of CANDIDATE_PATHS){const to=join(target,n);mkdirSync(dirname(to),{recursive:true});cpSync(join(root,n),to,{recursive:true,errorOnExist:true,force:false});}
 const after=candidateFingerprint(target);
 assertCandidate(after,before);
 return after;
}
