// Independent acceptance expectations, not derived from live sidebar or route parser.
const routes=Object.freeze({
 'Transaksi valas':['exchange','Transaksi valas'], 'Import transaksi':['imports','Import transaksi'],
 'Jurnal transaksi':['journal','Jurnal transaksi'], 'Kurs & harga':['rates','Kurs & harga'],
 'Inventaris':['stock','Inventaris valas'], 'Kas & shift':['cash','Kas & shift'],
 'Akuntansi':['accounting','Akuntansi simulasi'], 'Nasabah':['customers','Nasabah'],
 'Worklist review':['review','Worklist review'], 'Review KYC':['kyc-review','Review KYC'],
 'Kepatuhan':['compliance','Kepatuhan'], 'Laporan & analitik':['reports','Laporan & analitik'],
 'Jejak audit':['audit','Jejak audit'], 'Monitoring cabang':['monitoring','Monitoring cabang'],
 'Pengaturan':['settings','Pengaturan']
});
export function navigationExpectation(label){
 if(!Object.hasOwn(routes,label))throw Error('Unexpected sidebar label: '+label);
 const [route,heading]=routes[label];return {pathname:'/workspace/'+route,label,heading};
}
export const breadcrumbSelector='nav[aria-label="Lokasi halaman"] li[aria-current="page"]';
// Passed into Playwright as a self-contained function; compare the complete navigation state.
export function navigationMatches(actual,expected){
 return actual.pathname===expected.pathname&&actual.breadcrumbCount===1&&actual.breadcrumb===expected.label&&actual.activeCount===1&&actual.activeNavigation===expected.label&&actual.mainBusy==='false'&&actual.heading===expected.heading&&actual.shell===true&&actual.boot===false;
}
export async function waitForNavigation(page,label,timeout=15000){
 const expected=navigationExpectation(label);
 await page.waitForURL(u=>u.pathname===expected.pathname,{timeout});
 await page.locator(breadcrumbSelector).filter({hasText:label}).waitFor({state:'visible',timeout});
 await page.locator('main[aria-busy="false"]').waitFor({timeout});
 await page.locator('aside nav button[aria-current="page"]').filter({hasText:label}).waitFor({timeout});
 await page.locator('main').getByRole('heading',{level:1,name:expected.heading,exact:true}).waitFor({state:'visible',timeout});
 const actual=await page.evaluate(selector=>{const crumbs=[...document.querySelectorAll(selector)],active=[...document.querySelectorAll('aside nav button[aria-current="page"]')];return {pathname:location.pathname,breadcrumbCount:crumbs.length,breadcrumb:crumbs[0]?.textContent?.trim(),activeCount:active.length,activeNavigation:active[0]?.getAttribute('aria-label'),mainBusy:document.querySelector('main')?.getAttribute('aria-busy'),heading:document.querySelector('main h1')?.textContent?.trim(),shell:!!document.querySelector('.app-shell'),boot:!!document.querySelector('.v9-boot')}} ,breadcrumbSelector);
 if(!navigationMatches(actual,expected))throw Error('Navigation state mismatch: '+JSON.stringify({expected,actual}));
}
