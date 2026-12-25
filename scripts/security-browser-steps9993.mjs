import {SecurityAssertion} from './security-cases9991.mjs';
// Fixed labels only: no locator values, URL, response body, exception text or DOM.
export const BROWSER_STEPS=Object.freeze([
 'ENROLL_OPEN','ENROLL_LOGIN','ENROLL_HELP','ENROLL_STATUS','ENROLL_EMPTY_PASSWORD','ENROLL_START','ENROLL_CONFIRM','ENROLL_ACK',
 'TOTP_CHALLENGE','TOTP_EMPTY_FACTOR','TOTP_LOGIN',
 'RECOVERY_LOGIN','RECOVERY_EXTEND',
 'MAKER_LOGIN','MAKER_HELP','MAKER_REQUEST','CHECKER_LOGIN','CHECKER_HELP','CHECKER_APPROVE','CHECKER_ACK',
 'TARGET_OPEN','TARGET_START','TARGET_CONFIRM','TARGET_ACK','TARGET_LOGIN','BROWSER_ERRORS'
]);
export function createBrowserStep(record=()=>{}){
 return async (id,fn)=>{
  if(!BROWSER_STEPS.includes(id))throw new SecurityAssertion('UNKNOWN_BROWSER_CHECKPOINT');
  record({id,status:'RUNNING'});
  try{const value=await fn();record({id,status:'PASS'});return value;}
  catch(error){const code=error?.name==='TimeoutError'?'TIMEOUT':error instanceof SecurityAssertion?'ASSERTION_FAILED':'OPERATION_FAILED';record({id,status:'FAIL',code});throw error;}
 };
}
export async function openSecurityHelp(page,title){
 // Help lives in the sidebar, deliberately outside the main navigation list.
 await page.locator('#valora-sidebar').getByRole('button',{name:'Pusat bantuan',exact:true}).click();
 await page.waitForURL(url=>url.pathname==='/workspace/help');
 await page.getByRole('button',{name:title,exact:true}).click();
 const dialog=page.getByRole('dialog',{name:title,exact:true});await dialog.waitFor();return dialog;
}
