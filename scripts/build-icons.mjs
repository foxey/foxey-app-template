#!/usr/bin/env node
// Builds design/icons/sprite.svg from the single-icon SVGs next to it (Material Symbols Rounded, Apache 2.0).
// Usage in HTML: <svg class="fx-icon" aria-hidden="true"><use href="design/icons/sprite.svg#icon-check"/></svg>
// Add an icon: download it into design/icons/ (name.svg, or name-fill.svg), then run `npm run build:icons`.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'design/icons');

export function buildSprite() {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.svg') && f !== 'sprite.svg')
    .sort();
  const symbols = files.map((f) => {
    const svg = readFileSync(join(dir, f), 'utf8');
    const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 -960 960 960';
    const paths = [...svg.matchAll(/<path d="([^"]+)"\s*\/>/g)].map((m) => `<path d="${m[1]}"/>`).join('');
    if (!paths) throw new Error(`No <path> in ${f}`);
    const id = `icon-${f.replace(/\.svg$/, '').replaceAll('_', '-')}`;
    return `<symbol id="${id}" viewBox="${viewBox}">${paths}</symbol>`;
  });
  // The app marks (design/brand/app-mark*.svg) go in as <symbol id="mark"> and <symbol id="mark-side">, taken from the
  // id of the <g> in each file, so one sprite serves icons and logos.
  for (const f of readdirSync(join(root, 'design/brand')).filter((n) => /^app-mark.*\.svg$/.test(n)).sort()) {
    const mark = readFileSync(join(root, 'design/brand', f), 'utf8');
    const m = /<g id="([a-z-]+)"[^>]*>([\s\S]*?)<\/g>\s*<\/svg>/.exec(mark);
    if (!m) throw new Error(`design/brand/${f} needs a <g id="..."> as its last element`);
    symbols.push(`<symbol id="${m[1]}" viewBox="0 0 56 56" stroke-linejoin="round" stroke-linecap="round">${m[2].replace(/\s*\n\s*/g, ' ')}</symbol>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`;
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  writeFileSync(join(dir, 'sprite.svg'), buildSprite());
  console.log('wrote design/icons/sprite.svg');
}
