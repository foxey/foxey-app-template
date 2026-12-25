import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';
import { markElements, pathPoints } from '../scripts/mark-from-icon.mjs';

const read = (f) => readFileSync(join(root, 'design/brand', f), 'utf8');

test('pathPoints reads relative and absolute M, L, H and V', () => {
  assert.deepEqual(pathPoints('m 1,2 3,4 L 10,10 l 1,1 h 2 v -3 z'), [[1, 2], [4, 6], [10, 10], [11, 11], [13, 11], [13, 8]]);
  assert.deepEqual(pathPoints('M8 6 L22 17 Z'), [[8, 6], [22, 17]]);
});

for (const [mark, icon, id] of [['app-mark.svg', 'app-icon.svg', 'mark'], ['app-mark-side.svg', 'app-icon-side.svg', 'mark-side']]) {
  test(`${mark} has the same shapes as ${icon} (run: npm run build:brand)`, () => {
    const inner = new RegExp(`<g id="${id}"[^>]*>([\\s\\S]*?)<\\/g>`).exec(read(mark))[1];
    const actual = [...inner.matchAll(/<(?:path|ellipse|circle)\b[\s\S]*?\/>/g)].map((m) => m[0].replace(/\s+/g, ' '));
    const expected = markElements(read(icon)).map((e) => e.replace(/\s+/g, ' '));
    assert.deepEqual(actual, expected);
  });
}
