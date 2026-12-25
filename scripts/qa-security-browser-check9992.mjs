// No database, credentials, app server, navigation or browser traces.
import {launchSecurityBrowser} from './security-browser-launch9992.mjs';
delete process.env.DEBUG;delete process.env.PWDEBUG;
let browser;
try{
 let chromium;try{({chromium}=await import('@playwright/test'));}catch{console.log('FAIL PLAYWRIGHT_IMPORT_FAILED; run npm.cmd install');process.exitCode=1;}
 if(chromium){browser=await launchSecurityBrowser(chromium,process.env,attempt=>console.log(JSON.stringify(attempt)));const context=await browser.newContext();try{const page=await context.newPage();await page.goto('about:blank');if(await page.title()!=='')throw Error('Smoke check failed');}finally{await context.close();}console.log('PASS BROWSER_CONTEXT_SMOKE');}
}catch{console.log('FAIL BROWSER_SMOKE; if browser not installed, run npx.cmd playwright install chromium');process.exitCode=1;}finally{if(browser)try{await browser.close()}catch{console.log('FAIL BROWSER_CLOSE');process.exitCode=1}}
