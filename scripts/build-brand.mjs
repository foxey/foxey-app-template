#!/usr/bin/env node
// Updates everything that derives from the two app icons in design/brand/ (app-icon.svg, app-icon-side.svg):
//   1. the theme-aware marks (app-mark.svg, app-mark-side.svg), via scripts/mark-from-icon.mjs
//   2. the PNG renders: app-icon[-side]-512.png and -192.png
// `npm run build:brand` runs this and then `npm run build` (sprite and Compose logo and launcher icon).
// Renders with qlmanage and sips, so it runs on macOS only.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { MARKS, iconFile, updateMark } from './mark-from-icon.mjs';

if (process.platform !== 'darwin') {
  console.error('build-brand renders PNGs with qlmanage and sips (macOS). Update the marks with scripts/mark-from-icon.mjs and render the PNGs another way.');
  process.exit(1);
}

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });

for (const which of MARKS) {
  console.log(`wrote design/brand/${updateMark(which)}`);

  const svg = iconFile(which);
  const stem = svg.replace(/\.svg$/, '');
  const out = mkdtempSync(join(tmpdir(), 'fx-brand-'));
  try {
    run('qlmanage', ['-t', '-s', '512', '-o', out, svg]);
    copyFileSync(join(out, `${basename(svg)}.png`), `${stem}-512.png`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
  run('sips', ['-z', '192', '192', `${stem}-512.png`, '--out', `${stem}-192.png`]);
  console.log(`wrote design/brand/${basename(stem)}-512.png and -192.png`);
}
