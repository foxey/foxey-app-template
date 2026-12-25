import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative } from 'node:path';
import { root, walk } from './helpers.mjs';
import { buildTokensCss, loadTokens, TOKENS_CSS } from '../scripts/build-tokens.mjs';
import { buildSprite } from '../scripts/build-icons.mjs';
import { checkAll } from '../scripts/check-contrast.mjs';

const read = (p) => readFileSync(p, 'utf8');

test('tokens.css is generated from tokens.json', () => {
  assert.equal(read(TOKENS_CSS), buildTokensCss(loadTokens()));
});

test('icon sprite is generated from the icon files', () => {
  assert.equal(read(join(root, 'design/icons/sprite.svg')), buildSprite());
});

test('every used colour pairing meets its contrast minimum in light and dark', () => {
  const failing = checkAll().filter((r) => r.ratio < r.min).map((r) => `${r.theme} ${r.name} ${r.ratio.toFixed(2)}`);
  assert.deepEqual(failing, []);
});

test('icon sprite is well-formed (attributes separated by whitespace, mark present)', () => {
  const sprite = read(join(root, 'design/icons/sprite.svg'));
  assert.doesNotMatch(sprite, /"[a-zA-Z:-]+="/, 'attribute glued to the previous one');
  assert.match(sprite, /<symbol id="mark"/);
});

test('brand SVGs are well-formed XML (no -- inside comments) and both marks are in the sprite', () => {
  for (const f of walk(join(root, 'design/brand'), (p) => p.endsWith('.svg'))) {
    const src = read(f);
    for (const c of src.matchAll(/<!--([\s\S]*?)-->/g)) assert.ok(!c[1].includes('--'), `${relative(root, f)}: "--" inside a comment`);
    // An XML declaration (Inkscape writes one) is allowed before the root element.
    assert.match(src, /^(<\?xml[^>]*\?>\s*)?<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/, relative(root, f));
  }
  const sprite = read(join(root, 'design/icons/sprite.svg'));
  assert.match(sprite, /<symbol id="mark"/);
  assert.match(sprite, /<symbol id="mark-side"/);
});

test('light and dark define the same colour roles', () => {
  const { color, status } = loadTokens();
  assert.deepEqual(Object.keys(color.light), Object.keys(color.dark));
  assert.deepEqual(Object.keys(status.light), Object.keys(status.dark));
});

const cssFiles = walk(root, (p) => p.endsWith('.css')).filter((p) => !p.endsWith('design/css/tokens.css') && !p.includes('/node_modules/'));

test('app and component CSS has no hex colours and no px font sizes', () => {
  for (const f of cssFiles) {
    const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, `${relative(root, f)} has a hex colour`);
    assert.doesNotMatch(css, /font-size:\s*\d+(\.\d+)?px/, `${relative(root, f)} has a px font size`);
    assert.doesNotMatch(css, /html\s*\{[^}]*font-size:\s*\d+px/, `${relative(root, f)} fixes the root font size`);
  }
});

test('every icon used in HTML and JS exists in the sprite', () => {
  const ids = new Set([...read(join(root, 'design/icons/sprite.svg')).matchAll(/id="icon-([a-z0-9-]+)"/g)].map((m) => m[1]));
  const files = walk(root, (p) => /\.(html|js)$/.test(p) && !p.includes('/test/') && !p.includes('/scripts/'));
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(/#icon-([a-z0-9-]+)/g)) assert.ok(ids.has(m[1]), `${relative(root, f)}: missing icon ${m[1]}`);
    for (const m of src.matchAll(/\bicon\('([a-z0-9-]+)'/g)) assert.ok(ids.has(m[1]), `${relative(root, f)}: missing icon ${m[1]}`);
  }
});

test('every JavaScript file parses as an ES module', () => {
  const files = walk(root, (p) => p.endsWith('.js') || p.endsWith('.mjs'));
  for (const f of files) execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
});

test('every HTML page has lang, title, viewport, a main landmark and a skip link', () => {
  const pages = walk(root, (p) => p.endsWith('.html'));
  assert.ok(pages.length >= 7);
  for (const f of pages) {
    const html = read(f);
    const name = relative(root, f);
    assert.match(html, /<html lang="[a-z-]+"/, `${name}: lang`);
    assert.match(html, /<title>[^<]+<\/title>/, `${name}: title`);
    assert.match(html, /name="viewport"/, `${name}: viewport`);
    assert.match(html, /<main[ >]/, `${name}: main`);
    assert.match(html, /fx-skip-link/, `${name}: skip link`);
  }
});

test('static website pages have exactly one h1', () => {
  for (const f of walk(join(root, 'templates/website/public'), (p) => p.endsWith('.html') && !p.includes('/gallery/'))) {
    assert.equal((read(f).match(/<h1[ >]/g) ?? []).length, 1, relative(root, f));
  }
});

test('code-only focus targets (tabindex -1) get no focus ring, and no element has a positive tabindex', () => {
  const base = read(join(root, 'design/css/base.css')).replace(/\s+/g, ' ');
  assert.match(base, /\[tabindex='-1'\]:focus, \[tabindex='-1'\]:focus-visible \{ outline: none; \}/);
  for (const f of walk(root, (p) => /\.(html|js)$/.test(p) && !p.includes('/test/'))) {
    assert.doesNotMatch(read(f), /tabindex="[1-9]|tabIndex = [1-9]/, relative(root, f));
  }
});

test('every icon-only button has an accessible name', () => {
  for (const f of walk(root, (p) => p.endsWith('.html') && !p.includes('/test/'))) {
    for (const m of read(f).matchAll(/<button class="fx-icon-button"([^>]*)>/g)) {
      assert.match(m[1], /aria-label="[^"]+"/, `${relative(root, f)}`);
    }
  }
});
