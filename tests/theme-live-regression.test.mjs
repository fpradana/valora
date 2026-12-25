import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const theme of ['purity','aura']){
 test(`${theme}: no redundant descendant theme scope`,()=>{
 const css=read(`public/valora-bundle-${theme}.css`);
 assert.doesNotMatch(css,new RegExp(`:where\\(html\\[data-valora-theme=${theme}\\]\\)\\s+\\[data-valora-theme=${theme}\\]`));
 });
}
test('live DEV QA records computed visual checks and console diagnostics',()=>{
 const script=read('scripts/qa-theme-dev.mjs');
 assert.match(script,/consoleIssues/);assert.match(script,/getComputedStyle/);
 assert.match(script,/visualChecks.every/);
});
