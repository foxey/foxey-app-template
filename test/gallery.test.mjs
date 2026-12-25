import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after } from 'node:test';
import { root, servedTree, walk } from './helpers.mjs';
import { createApp } from '../scripts/create.mjs';
import { validateGallery, parseGalleryHash, CATEGORIES } from '../design/gallery/shell.js';
import { baseSections, basePages } from '../design/gallery/base-pages.js';
import { match } from '../templates/webapp/public/src/router.js';

// Template code imports ../design/, which exists only in a generated app, so the galleries are loaded from apps
// generated into a temporary folder: exactly what ships.
const tmp = mkdtempSync(join(tmpdir(), 'fx-gallery-'));
after(() => rmSync(tmp, { recursive: true, force: true }));
const apps = {};
const served = {};
for (const name of ['webapp', 'spa', 'website']) {
  apps[name] = join(tmp, name);
  createApp({ template: name, target: apps[name], name: 'Gallery Test' });
  served[name] = servedTree(apps[name]);
}
after(() => Object.values(served).forEach((d) => rmSync(d, { recursive: true, force: true })));
const load = (name, file) => import(pathToFileURL(join(served[name], file)).href);

for (const name of ['webapp', 'spa', 'website']) {
  test(`${name}: public/ (what is deployed) contains no gallery`, () => {
    const pub = join(apps[name], 'public');
    const hits = walk(pub, () => true).filter((f) => /[\\/]gallery([\\/]|$)/.test(relative(pub, f)));
    assert.deepEqual(hits, []);
    assert.ok(readFileSync(join(apps[name], 'package.json'), 'utf8').includes('--mount /gallery=gallery --mount /design/gallery=gallery/shell'));
  });
}

const galleries = {
  design: { sections: baseSections, pages: basePages },
  webapp: (await load('webapp', 'gallery/pages.js')).appPages,
  spa: (await load('spa', 'gallery/pages.js')).appPages,
  website: (await load('website', 'gallery/pages.js')).appPages,
};

for (const [name, value] of Object.entries(galleries)) {
  test(`${name} gallery definition is valid together with the design samples`, () => {
    const pages = Array.isArray(value) ? [...basePages, ...value] : value.pages;
    assert.deepEqual(validateGallery({ sections: baseSections, pages }), []);
  });
}

test('validateGallery reports duplicates, unknown categories and missing parts', () => {
  const ok = { id: 'a', category: 'tokens', title: 'A', render: () => null };
  assert.deepEqual(validateGallery({ pages: [ok] }), []);
  const problems = validateGallery({ pages: [ok, ok, { id: 'B c', category: 'misc' }] });
  assert.ok(problems.some((p) => p.startsWith('duplicate id')));
  assert.ok(problems.some((p) => p.startsWith('bad id')));
  assert.ok(problems.some((p) => p.includes('unknown category')));
  assert.ok(problems.some((p) => p.includes('no render')));
});

test('gallery hash parsing', () => {
  assert.deepEqual(parseGalleryHash(''), { kind: 'category', id: 'tokens' });
  assert.deepEqual(parseGalleryHash('#/c/flows'), { kind: 'category', id: 'flows' });
  assert.deepEqual(parseGalleryHash('#/c/nope'), { kind: 'category', id: 'tokens' });
  assert.deepEqual(parseGalleryHash('#/p/today-due'), { kind: 'page', id: 'today-due', path: null });
  assert.deepEqual(parseGalleryHash('#/p/today-due@%2Ftask%2Fb'), { kind: 'page', id: 'today-due', path: '/task/b' });
  assert.deepEqual(parseGalleryHash('#/all'), { kind: 'all' });
  assert.equal(CATEGORIES.length, 5);
});

for (const name of ['webapp', 'spa']) {
  test(`${name}: every route has at least one gallery page`, async () => {
    const { routes } = await load(name, 'src/routes.js');
    const paths = galleries[name].map((p) => p.path);
    for (const r of routes) {
      assert.ok(paths.some((p) => match([r], p)), `no gallery page for route ${r.path}`);
    }
  });
}

test('website: every page has a gallery page', () => {
  const dir = join(root, 'templates/website/public');
  const srcs = new Set(galleries.website.map((p) => p.src));
  for (const f of walk(dir, (p) => p.endsWith('.html'))) {
    assert.ok(srcs.has(relative(dir, f)), `no gallery page for ${relative(dir, f)}`);
  }
});

test('every gallery page is kept out of search engines', () => {
  for (const f of walk(root, (p) => /gallery\/index\.html$/.test(p))) {
    assert.match(readFileSync(f, 'utf8'), /<meta name="robots" content="noindex">/, relative(root, f));
  }
});
