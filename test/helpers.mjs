import { cpSync, mkdtempSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * A generated web app laid out the way `npm run dev` serves it: public/ at /, gallery/ at /gallery/ and gallery/shell/
 * at /design/gallery/. Node resolves imports by path, so tests import gallery code from this copy.
 */
export function servedTree(appDir) {
  const served = mkdtempSync(join(tmpdir(), 'fx-served-'));
  cpSync(join(appDir, 'public'), served, { recursive: true });
  cpSync(join(appDir, 'gallery'), join(served, 'gallery'), { recursive: true, filter: (p) => !p.startsWith(join(appDir, 'gallery', 'shell')) });
  cpSync(join(appDir, 'gallery', 'shell'), join(served, 'design', 'gallery'), { recursive: true });
  writeFileSync(join(served, 'package.json'), '{ "type": "module" }\n');
  return served;
}
export function walk(dir, filter = () => true) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === 'node_modules' || f === '.git') return [];
    return statSync(p).isDirectory() ? walk(p, filter) : filter(p) ? [p] : [];
  });
}
