import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('CP95B Purity report catalog card reserves auto width for category label without clipping', () => {
  for (const file of ['public/valora-edition-purity.css', 'public/valora-bundle-purity.css']) {
    const css = read(file);
    assert.match(css, /\.pu-report-card19\{display:grid;grid-template-columns:42px minmax\(0,1fr\) auto;/, file);
    assert.doesNotMatch(css, /\.pu-report-card19\{display:grid;grid-template-columns:42px minmax\(0,1fr\) 16px;/, file);
    assert.match(css, /\.pu-report-card19 \.v20-report-category\{[^}]*text-align:right/, file);
  }
});

test('CP95B Aura report catalog card reserves auto width for category label on desktop and mobile', () => {
  for (const file of ['public/valora-edition-aura.css', 'public/valora-bundle-aura.css']) {
    const css = read(file);
    assert.match(css, /\.au-report-card19\{display:grid;grid-template-columns:32px minmax\(0,1fr\) auto;/, file);
    assert.match(css, /\.au-report-card19\{grid-template-columns:24px minmax\(0,1fr\) auto;/, file);
    assert.doesNotMatch(css, /\.au-report-card19\{display:grid;grid-template-columns:32px minmax\(0,1fr\) 36px;/, file);
    assert.doesNotMatch(css, /\.au-report-card19\{grid-template-columns:24px minmax\(0,1fr\) 34px;/, file);
    assert.match(css, /\.au-report-card19 \.v20-report-category\{[^}]*text-align:right/, file);
  }
});
