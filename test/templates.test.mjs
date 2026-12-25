import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { root, servedTree, walk } from './helpers.mjs';
import { createApp, slugify, TEMPLATES } from '../scripts/create.mjs';
import { startServer } from '../scripts/dev-server.mjs';

const read = (p) => readFileSync(p, 'utf8');

function scaffold(template, name = 'Test App') {
  const dir = mkdtempSync(join(tmpdir(), 'fx-'));
  const target = join(dir, 'app');
  createApp({ template, target, name, description: 'A test app.' });
  return { dir, target };
}

for (const template of TEMPLATES.filter((t) => t !== 'compose')) {
  test(`${template}: scaffold fills every placeholder and every local link and script resolves`, () => {
    const { dir, target } = scaffold(template);
    try {
      const pub = join(target, 'public');
      for (const f of walk(target, (p) => /\.(html|js|json|webmanifest|md|css)$/.test(p))) {
        assert.doesNotMatch(read(f), /\{\{[A-Z_]+\}\}/, `${relative(target, f)} still has a placeholder`);
      }
      // Links and imports are checked in the tree as `npm run dev` serves it (the gallery is mounted at /gallery/ and
      // /design/gallery/), so the gallery's references are checked too.
      const served = servedTree(target);
      try {
        for (const f of walk(served, (p) => p.endsWith('.html'))) {
          for (const m of read(f).matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) {
            const ref = m[1];
            if (ref.startsWith('/') || ref.startsWith('mailto')) continue;
            assert.ok(existsSync(join(dirname(f), ref)), `${relative(served, f)} -> ${ref}`);
          }
        }
        for (const f of walk(served, (p) => p.endsWith('.js'))) {
          for (const m of read(f).matchAll(/from '(\.[^']+)'/g)) {
            assert.ok(existsSync(join(dirname(f), m[1])), `${relative(served, f)} imports ${m[1]}`);
          }
        }
      } finally {
        rmSync(served, { recursive: true, force: true });
      }
      assert.ok(existsSync(join(target, 'docs/design-language.md')));
      assert.ok(existsSync(join(target, 'LICENSES/Figtree-OFL.txt')));
      assert.match(read(join(pub, 'index.html')), /Test App/);
      for (const f of walk(target, (p) => p.endsWith('.js') || p.endsWith('.mjs'))) {
        execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('webapp: service worker precaches only files that exist, and every shell file is listed', () => {
  const { dir, target } = scaffold('webapp');
  try {
    const pub = join(target, 'public');
    const sw = read(join(pub, 'sw.js'));
    const list = [...sw.slice(sw.indexOf('const SHELL'), sw.indexOf('];')).matchAll(/'([^']+)'/g)].map((m) => m[1]);
    for (const f of list) if (f !== './') assert.ok(existsSync(join(pub, f)), `sw.js lists missing ${f}`);
    const mustCache = walk(join(pub, 'src'), (p) => p.endsWith('.js')).map((p) => relative(pub, p));
    for (const f of mustCache) assert.ok(list.includes(f), `sw.js does not list ${f}`);
    assert.match(sw, /fx-test-app-v1/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('scaffold rejects unsafe names and non-empty targets', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fx-'));
  try {
    assert.throws(() => createApp({ template: 'spa', target: join(dir, 'a'), name: '<script>' }), /--name/);
    assert.throws(() => createApp({ template: 'spa', target: join(dir, 'a'), name: 'Ok', description: 'it\'s "bad"' }), /--description/);
    assert.throws(() => createApp({ template: 'nope', target: join(dir, 'a'), name: 'Ok' }), /Template/);
    createApp({ template: 'spa', target: join(dir, 'b'), name: 'Ok' });
    assert.throws(() => createApp({ template: 'spa', target: join(dir, 'b'), name: 'Ok' }), /not empty/);
    assert.equal(slugify('Café Ünï 2'), 'cafe-uni-2');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('dev server serves a template with the design folder mounted', async () => {
  const server = await startServer({ root: join(root, 'templates/webapp/public'), mounts: [{ prefix: '/design', dir: join(root, 'design') }], spa: false, port: 0 });
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    const css = await fetch(`${base}/design/css/design.css`);
    assert.equal(css.status, 200);
    assert.equal((await fetch(`${base}/design/icons/sprite.svg`)).headers.get('content-type'), 'image/svg+xml');
    assert.equal((await fetch(`${base}/missing.html`)).status, 404);
    assert.notEqual((await fetch(`${base}/design/../package.json`)).status, 200);
  } finally {
    server.close();
  }
});

test('--logo side points the pages at the side mark and swaps the app icons', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fx-'));
  try {
    const target = join(dir, 'app');
    createApp({ template: 'website', target, name: 'Side', logo: 'side' });
    const pub = join(target, 'public');
    assert.match(read(join(pub, 'index.html')), /sprite\.svg#mark-side"/);
    assert.doesNotMatch(read(join(pub, 'index.html')), /sprite\.svg#mark"/);
    assert.deepEqual(readFileSync(join(pub, 'design/brand/app-icon-512.png')), readFileSync(join(pub, 'design/brand/app-icon-side-512.png')));
    assert.ok(existsSync(join(target, 'LICENSE')));
    assert.match(read(join(target, 'package.json')), /GPL-3.0-or-later/);
    assert.throws(() => createApp({ template: 'spa', target: join(dir, 'x'), name: 'X', logo: 'round' }), /--logo/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
