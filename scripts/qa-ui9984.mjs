import assert from 'node:assert/strict';

// Compare complete portable query state, rejecting duplicated or unexpected keys.
export function matchesWorkspaceUrl(actual,pathname,query={}){
 const url=new URL(actual,'http://localhost');
 const expected=Object.entries(query).map(([k,v])=>[k,String(v)]).sort(([a],[b])=>a.localeCompare(b));
 const received=[...url.searchParams].sort(([a],[b])=>a.localeCompare(b));
 return url.pathname===pathname&&!url.hash&&JSON.stringify(received)===JSON.stringify(expected);
}
// The heading can render before Next commits the URL. A route is accepted only
// after the actual address and the non-inert, idle workspace agree.
export async function waitForJournalCommit(page,pathname,query,heading,timeout=15000){
 await page.waitForURL(url=>matchesWorkspaceUrl(url,pathname,query),{timeout});
 await page.locator('.app-shell[aria-busy="false"]:not([inert])').waitFor({timeout});
 await page.locator('main[aria-busy="false"]').waitFor({timeout});
 await page.locator('main').getByRole('heading',{level:1,name:heading,exact:true}).waitFor({timeout});
 assert.ok(matchesWorkspaceUrl(page.url(),pathname,query),'Committed workspace URL changed: '+page.url());
}
export function validMetricBand(cards,expected){
 return cards.length===expected.length&&cards.every((c,i)=>c.label===expected[i]&&c.value.trim()!==''&&c.iconHidden&&c.labelVisible&&c.valueVisible&&c.contained&&c.ordered&&c.contrast>=4.5);
}
// Runs in the browser; read text geometry and computed styles, not merely DOM presence.
export function inspectMetricBand(cards){
 const rgb=s=>{const a=s.match(/[\d.]+/g)?.map(Number);return a?.length>=3?a.slice(0,3):null};
 const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const contrast=(fg,bg)=>{const a=rgb(fg),b=rgb(bg);if(!a||!b)return 0;const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const box=el=>{if(!el)return null;const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect()};
 const visible=(el,r)=>!!el&&!!r&&r.width>0&&r.height>0&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).display!=='none';
 return cards.map(c=>{const l=c.querySelector('.label')||c.querySelector(':scope > span'),v=c.querySelector('strong'),icon=c.querySelector('.iconbox'),a=box(l),b=box(v),r=c.getBoundingClientRect();let bg='';for(let e=c;e;e=e.parentElement){const color=getComputedStyle(e).backgroundColor;if(color!=='rgba(0, 0, 0, 0)'&&color!=='transparent'){bg=color;break;}}const inside=x=>!!x&&x.left>=r.left-1&&x.right<=r.right+1&&x.top>=r.top-1&&x.bottom<=r.bottom+1;return {label:l?.textContent.trim()||'',value:v?.textContent.trim()||'',iconHidden:!icon||getComputedStyle(icon).display==='none',labelVisible:visible(l,a),valueVisible:visible(v,b),contained:inside(a)&&inside(b),ordered:!!a&&!!b&&a.bottom<=b.top+1,contrast:Math.min(l?contrast(getComputedStyle(l).color,bg):0,v?contrast(getComputedStyle(v).color,bg):0)}});
}
