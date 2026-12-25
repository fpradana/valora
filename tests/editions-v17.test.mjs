import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {THEMES,themeKey,saveTheme,loadTheme} from '../src/theme-preference.mjs';
const rows=JSON.parse(readFileSync('docs/figma-routes.json','utf8'));

test('V1.7 all prototype targets have a matching Next page including dynamic routes',()=>{
 assert.equal(rows.length,59);
 assert.equal(new Set(rows.map(r=>r[0])).size,59);
 for(const [path,...targets] of rows){
  assert.equal(targets.length,3);
  for(const id of targets)assert.match(id,/^\d+:\d+$/);
  assert.ok(existsSync('app/(workspace)'+path+'/page.tsx'),path);
 }
 assert.deepEqual(rows[0].slice(1),rows[1].slice(1));
});
test('V1.7 account switches cannot overwrite other tenant preferences or pending transaction state',()=>{
 const store=new Map([['draft','pending']]);
 const storage={getItem:key=>store.get(key),setItem:(k,v)=>store.set(k,v)};
 const a=themeKey({id:'a:b',tenant:'c'}),b=themeKey({id:'b',tenant:'c:a'});
 assert.notEqual(a,b);
 for(const name of THEMES){
  assert.ok(saveTheme(storage,a,name));
  assert.equal(loadTheme(storage,a),name);
  assert.equal(loadTheme(storage,b),'classic');
  assert.equal(saveTheme(storage,a,'constructor'),false);
  assert.equal(loadTheme(storage,a),name);
  assert.equal(store.get('draft'),'pending');
 }
});
test('V1.7 corrupted, unavailable and read-only browser storage falls back safely',()=>{
 assert.equal(loadTheme({getItem:()=>'<invalid>'},'x'),'classic');
 const denied=new Proxy({},{get(){throw Error('storage unavailable')}});
 assert.equal(loadTheme(denied,'x'),'classic');
 assert.equal(saveTheme(denied,'x','aura'),false);
 assert.equal(saveTheme(null,null,'purity'),false);
});
test('V1.7 edition sheets are screen-only and do not select competing editions',()=>{
 const layout=readFileSync('app/layout.tsx','utf8');
 for(const name of THEMES){
  const css=readFileSync('app/editions/'+name+'.css','utf8');
  assert.ok(layout.includes('./editions/'+name+'.css'));
  assert.match(css,/@media screen\s*\{/);
  assert.deepEqual([...new Set([...css.matchAll(/data-valora-theme=(\w+)/g)].map(m=>m[1]))],[name]);
 }
});
