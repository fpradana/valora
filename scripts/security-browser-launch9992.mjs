// Share a fixed, non-secret diagnostic vocabulary between the security runner and smoke check.
import {SecurityAssertion} from './security-cases9991.mjs';
export const BROWSER_ENV_KEYS=Object.freeze(['PATH','Path','SystemRoot','SYSTEMROOT','WINDIR','SystemDrive','SYSTEMDRIVE','COMSPEC','ComSpec','TEMP','TMP','TMPDIR','HOME','USERPROFILE','LOCALAPPDATA','APPDATA','ProgramFiles','PROGRAMFILES','ProgramFiles(x86)','PROGRAMFILES(X86)','ProgramW6432','PLAYWRIGHT_BROWSERS_PATH','LANG','LC_ALL']);
export function securityBrowserEnv(source){return Object.fromEntries(BROWSER_ENV_KEYS.filter(k=>typeof source[k]==='string'&&source[k]).map(k=>[k,source[k]]));}
export function classifyBrowserLaunchError(error){
 const msg=typeof error?.message==='string'?error.message:'';
 if(/executable (?:doesn't|does not) exist|distribution .* is not found|browser.*not installed|playwright install|failed to find.*browser/i.test(msg))return 'BROWSER_NOT_INSTALLED';
 if(error?.name==='TimeoutError'||/timed? ?out|timeout/i.test(msg))return 'LAUNCH_TIMEOUT';
 if(/access is denied|permission denied|EACCES|EPERM/i.test(msg))return 'ACCESS_DENIED';
 if(/host system is missing dependencies|missing dependencies|error while loading shared libraries/i.test(msg))return 'MISSING_RUNTIME_DEPENDENCIES';
 if(/browser.*(?:closed|exited)|target .* closed/i.test(msg))return 'BROWSER_EXITED';
 return 'LAUNCH_FAILED';
}
export async function launchSecurityBrowser(chromium,source,onAttempt=()=>{}){
 const env=securityBrowserEnv(source);
 // Match the existing standard and rich browser suites; Edge on Windows may
 // already be installed even when Playwright-managed Chromium is absent.
 for(const engine of ['msedge','chromium']){
  let browser;
  try{browser=await chromium.launch({headless:true,env,...(engine==='msedge'?{channel:'msedge'}:{})});}
  catch(error){onAttempt({engine,status:'FAIL',code:classifyBrowserLaunchError(error)});continue;}
  onAttempt({engine,status:'PASS',code:'LAUNCHED'});return browser;
 }
 throw new SecurityAssertion('BROWSER_LAUNCH_UNAVAILABLE: Edge and Chromium launch failed; run browser check locally');
}
