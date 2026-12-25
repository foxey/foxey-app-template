import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { root, walk } from './helpers.mjs';
import { buildAll, parseMark } from '../scripts/build-compose.mjs';
import { createApp, validatePackage, defaultPackage } from '../scripts/create.mjs';

const read = (p) => readFileSync(p, 'utf8');
const tpl = join(root, 'templates/compose');

test('generated Compose files are in sync with the tokens and the brand SVGs', () => {
  for (const [file, text] of Object.entries(buildAll())) {
    assert.ok(existsSync(file), `missing ${relative(root, file)}: run npm run build:compose`);
    assert.equal(read(file), text, `${relative(root, file)} is out of date: run npm run build:compose`);
  }
});

test('both marks parse, with roles on every element and the side eye as Béziers', () => {
  for (const f of ['app-mark.svg', 'app-mark-side.svg']) {
    const mark = parseMark(read(join(root, 'design/brand', f)));
    assert.ok(mark.elements.length >= 3, f);
    for (const e of mark.elements) assert.ok(e.fill || e.stroke, `${f}: element without a logo role`);
  }
  const side = parseMark(read(join(root, 'design/brand/app-mark-side.svg')));
  assert.ok(side.elements.some((e) => (e.d.match(/C/g) ?? []).length === 4), 'ellipse became four cubic curves');
});

test('Compose screens use roles and tokens: no hex colours or sp sizes outside the generated files', () => {
  const generated = new Set(Object.keys(buildAll()));
  for (const f of walk(tpl, (p) => p.endsWith('.kt'))) {
    if (generated.has(f)) continue;
    const src = read(f);
    assert.doesNotMatch(src, /Color\(0x/, `${relative(root, f)} has a hex colour`);
    assert.doesNotMatch(src, /\d+(\.\d+)?\.sp\b/, `${relative(root, f)} has an sp size`);
  }
});

test('Expressive APIs carry a per-declaration opt-in', () => {
  for (const f of walk(tpl, (p) => p.endsWith('.kt'))) {
    const src = read(f);
    if (/\b(ShortNavigationBar|LoadingIndicator|MaterialExpressiveTheme)\(/.test(src)) {
      assert.match(src, /@OptIn\([^)]*ExperimentalMaterial3ExpressiveApi/, relative(root, f));
    }
  }
});

test('package names: validation and default', () => {
  validatePackage('org.example.app');
  validatePackage('org.fokke.my_app2');
  for (const bad of ['app', 'Org.example.app', 'org.example.', 'org.1x.app', 'org.example.class', 'org-example.app']) {
    assert.throws(() => validatePackage(bad), /--package/, bad);
  }
  assert.equal(defaultPackage('fox-test'), 'org.fokke.foxtest');
  assert.equal(defaultPackage('2-fast'), 'org.fokke.app2fast');
});

const tmp = mkdtempSync(join(tmpdir(), 'fx-compose-'));
after(() => rmSync(tmp, { recursive: true, force: true }));

for (const logo of ['front', 'side']) {
  test(`compose scaffold (${logo} logo): placeholders filled, package folders, fonts, launcher icon`, () => {
    const out = join(tmp, logo);
    createApp({ template: 'compose', target: out, name: 'Fox Test', logo, pkg: 'org.example.foxtest' });
    for (const f of walk(out, (p) => /\.(kt|kts|xml|toml|properties|md)$/.test(p))) {
      assert.doesNotMatch(read(f), /\{\{[A-Z_]+\}\}/, `${relative(out, f)} has a placeholder`);
      assert.ok(!f.includes('__PACKAGE__'), `${relative(out, f)} is still under __PACKAGE__`);
    }
    const kt = join(out, 'shared/src/commonMain/kotlin/org/example/foxtest');
    assert.match(read(join(kt, 'App.kt')), /^package org\.example\.foxtest$/m);
    assert.match(read(join(kt, 'ui/brand/Brand.kt')), new RegExp(`MarkStyle\\.${logo === 'side' ? 'Side' : 'Front'}`));
    assert.ok(existsSync(join(out, 'androidApp/src/main/kotlin/org/example/foxtest/MainActivity.kt')));
    assert.ok(existsSync(join(out, 'androidApp/src/debug/kotlin/org/example/foxtest/GalleryActivity.kt')));
    for (const font of ['figtree_regular.ttf', 'figtree_semibold.ttf', 'figtree_bold.ttf']) {
      assert.ok(existsSync(join(out, 'shared/src/commonMain/composeResources/font', font)), font);
    }
    const drawable = join(out, 'androidApp/src/main/res/drawable');
    assert.equal(read(join(drawable, 'ic_launcher_foreground.xml')), read(join(tpl, `androidApp/src/main/res/drawable/ic_launcher_foreground_${logo}.xml`)));
    assert.ok(!existsSync(join(drawable, 'ic_launcher_foreground_front.xml')) && !existsSync(join(drawable, 'ic_launcher_foreground_side.xml')));
    assert.match(read(join(out, 'androidApp/build.gradle.kts')), /applicationId = "org\.example\.foxtest"/);
    assert.ok(existsSync(join(out, 'LICENSE')) && existsSync(join(out, 'docs/design-language.md')) && existsSync(join(out, 'gradlew')));
  });
}

test('--package is rejected for web templates', () => {
  assert.throws(() => createApp({ template: 'webapp', target: join(tmp, 'web'), name: 'Web', pkg: 'org.example.web' }), /for the compose template only/);
});
