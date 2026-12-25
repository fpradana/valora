import {BROWSER_CASES,PASSWORD,ensure,freshCode,recoveryCodes} from './security-cases9991.mjs';
import {createBrowserStep,openSecurityHelp} from './security-browser-steps9993.mjs';
export async function runBrowserCases(browser,url,actors,check,recordStep){
 const step=createBrowserStep(recordStep),contexts=[];let unexpected=0;
 const open=async()=>{const c=await browser.newContext({viewport:{width:1366,height:768}});contexts.push(c);const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',()=>unexpected++);p.on('response',r=>{if(r.url().startsWith(url+'/api/')&&r.status()>=500)unexpected++});p.on('dialog',d=>d.type()==='confirm'?d.accept():d.dismiss());await p.goto(url);await p.getByRole('heading',{name:'Selamat datang',exact:true}).waitFor();return p;};
 const button=(p,name)=>p.getByRole('button',{name,exact:true});const label=(p,name)=>p.getByLabel(new RegExp('^'+name+'(?:\\s*\\*)?$'));const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).waitFor();
 const credentials=async(p,user)=>{await label(p,'Username').fill(user);await label(p,'Kata sandi').fill(PASSWORD);await button(p,'Masuk').click();};
 const ready=async p=>{await p.locator('#valora-main').waitFor();await p.locator('.app-shell[aria-busy="false"]').waitFor();};
 const recoveryLogin=async(p,user,code)=>{await credentials(p,user);await heading(p,'Verifikasi dua langkah');await button(p,'Gunakan kode pemulihan').click();await label(p,'Kode pemulihan').fill(code);await button(p,'Verifikasi & masuk').click();await ready(p);};
 const noPersistence=async(p,secrets)=>{ensure(await p.evaluate(values=>{const stored=[location.href,...Object.values(localStorage),...Object.values(sessionStorage)];return values.every(s=>!stored.some(x=>String(x).includes(s)))},secrets),'Secret persisted in browser storage or URL');};
 const acknowledge=async p=>{await heading(p,'Simpan kode pemulihan');const codeList=p.locator('.v9986-codes code');await codeList.first().waitFor();const codes=recoveryCodes(await codeList.allTextContents());ensure(!(await button(p,'Lanjut ke halaman masuk').isEnabled()),'Acknowledgement not required');await noPersistence(p,codes);await p.getByRole('checkbox',{name:/Saya telah menyimpan kode pemulihan/}).check();await button(p,'Lanjut ke halaman masuk').click();await heading(p,'Selamat datang');ensure(await codeList.count()===0,'Recovery codes retained in DOM');return codes;};
 let p,secret,codes,last;
 try{
 await check(BROWSER_CASES[0],async()=>{
  p=await step('ENROLL_OPEN',open);
  await step('ENROLL_LOGIN',async()=>{await credentials(p,'teller-02');await ready(p)});
  const d=await step('ENROLL_HELP',()=>openSecurityHelp(p,'Keamanan akun'));
  await step('ENROLL_STATUS',()=>d.getByText('Verifikasi dua langkah belum aktif',{exact:true}).waitFor());
  await step('ENROLL_EMPTY_PASSWORD',async()=>{await button(d,'Mulai pendaftaran').click();ensure(await label(d,'Kata sandi saat ini').getAttribute('aria-invalid')==='true','Missing inline password validation')});
  secret=await step('ENROLL_START',async()=>{await label(d,'Kata sandi saat ini').fill(PASSWORD);await button(d,'Mulai pendaftaran').click();const key=d.locator('.v9986-secret code');await key.waitFor();const value=await key.textContent();await noPersistence(p,[value]);return value});
  await step('ENROLL_CONFIRM',async()=>{const factor=await freshCode(secret);last=factor.step;await label(d,'Kode autentikator').fill(factor.code);await button(d,'Aktifkan MFA').click();await heading(p,'Simpan kode pemulihan')});
  codes=await step('ENROLL_ACK',async()=>{const value=await acknowledge(p);ensure(await p.locator('#valora-main').count()===0,'Enrollment did not revoke browser session');return value});
 });
 await check(BROWSER_CASES[1],async()=>{
  await step('TOTP_CHALLENGE',async()=>{await credentials(p,'teller-02');await heading(p,'Verifikasi dua langkah')});
  await step('TOTP_EMPTY_FACTOR',async()=>{await button(p,'Verifikasi & masuk').click();ensure(await label(p,'Kode autentikator').getAttribute('aria-invalid')==='true','Missing factor validation');ensure(await p.locator('#valora-main').count()===0,'MFA bypassed')});
  await step('TOTP_LOGIN',async()=>{const f=await freshCode(secret,last);await label(p,'Kode autentikator').fill(f.code);await button(p,'Verifikasi & masuk').click();await ready(p)});
 });
 await check(BROWSER_CASES[2],async()=>{
  await step('RECOVERY_LOGIN',async()=>{p=await open();await recoveryLogin(p,'teller-02',codes[0])});
  await step('RECOVERY_EXTEND',async()=>{const region=p.getByRole('region',{name:'Masa berlaku sesi'});await region.waitFor();const response=p.waitForResponse(r=>r.url().endsWith('/api/v1/auth/session/extend')&&r.request().method()==='POST');await button(region,'Perpanjang sesi').click();ensure((await response).status()===200,'Idle extension failed');await noPersistence(p,codes)});
 });
 await check(BROWSER_CASES[3],async()=>{
  const a=await step('MAKER_LOGIN',async()=>{const page=await open();await recoveryLogin(page,'admin-01',actors.admin.codes[1]);return page});
  const ad=await step('MAKER_HELP',()=>openSecurityHelp(a,'Pemulihan MFA'));
  await step('MAKER_REQUEST',async()=>{await button(ad,'Ajukan pemulihan').click();await label(ad,'ID akun sasaran').fill('teller-02');await label(ad,'Alasan pemulihan').fill('Synthetic UI authenticator recovery');await label(ad,'Kata sandi saat ini').fill(PASSWORD);await label(ad,'Kode autentikator').fill((await freshCode(actors.admin.secret,actors.admin.step)).code);await button(ad,'Konfirmasi tindakan').click();await ad.getByText('Synthetic UI authenticator recovery',{exact:true}).waitFor()});
  const o=await step('CHECKER_LOGIN',async()=>{const page=await open();await recoveryLogin(page,'owner-01',actors.owner.codes[1]);return page});
  const od=await step('CHECKER_HELP',()=>openSecurityHelp(o,'Pemulihan MFA'));
  const g=od.locator('.v9986-secret code');const grant=await step('CHECKER_APPROVE',async()=>{const row=od.locator('.v9989-recovery-row').filter({hasText:'teller-02'});await button(row,'Setujui').click();await label(od,'Kata sandi saat ini').fill(PASSWORD);await label(od,'Kode autentikator').fill((await freshCode(actors.owner.secret,actors.owner.step)).code);await button(od,'Konfirmasi tindakan').click();await g.waitFor();const value=await g.textContent();ensure(/^[a-f0-9]{64}$/.test(value),'Grant shape');await noPersistence(o,[value]);return value});
  await step('CHECKER_ACK',async()=>{ensure(!(await button(od,'Tutup grant').isEnabled()),'Grant acknowledgement bypass');await od.getByRole('checkbox',{name:/Grant telah diserahkan/}).check();await button(od,'Tutup grant').click();ensure(await g.count()===0,'Grant remains in DOM')});
  const t=await step('TARGET_OPEN',async()=>{const page=await open();await button(page,'Kehilangan akses autentikator?').click();await heading(page,'Pulihkan autentikator');return page});
  const newSecret=await step('TARGET_START',async()=>{await label(t,'Username').fill('teller-02');await label(t,'Kata sandi').fill(PASSWORD);await label(t,'Recovery grant').fill(grant);await button(t,'Mulai pemulihan').click();await heading(t,'Daftarkan autentikator baru');const k=t.locator('.v9986-secret code');await k.waitFor();const value=await k.textContent();await noPersistence(t,[grant,value]);return value});
  await step('TARGET_CONFIRM',async()=>{await label(t,'Kode autentikator baru').fill((await freshCode(newSecret)).code);await button(t,'Konfirmasi autentikator baru').click();await heading(t,'Simpan kode pemulihan')});
  const replacement=await step('TARGET_ACK',()=>acknowledge(t));
  await step('TARGET_LOGIN',async()=>{await recoveryLogin(t,'teller-02',replacement[0]);await noPersistence(t,[grant,newSecret,...replacement])});
 });
 await step('BROWSER_ERRORS',async()=>ensure(unexpected===0,'Unexpected browser page error or HTTP 5xx'));
 }finally{for(const c of contexts)await c.close();}
}
