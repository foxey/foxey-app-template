#!/usr/bin/env node
// Copies the shapes of an app icon (edited in Inkscape, for example) into its theme-aware mark:
//   node scripts/mark-from-icon.mjs side    design/brand/app-icon-side.svg -> design/brand/app-mark-side.svg
//   node scripts/mark-from-icon.mjs front   design/brand/app-icon.svg      -> design/brand/app-mark.svg
// The icon draws the mark at translate(23 23) scale(1.2) on the 112-unit tile with fixed colours; the mark is the same
// shapes in a 56-unit box with the theme roles: fill #BEECE3 -> --fx-logo-fill, #4DCCBD -> --fx-logo-accent,
// #0F1513 -> --fx-logo-line (strokes are always line). Only the <g id="..."> of the mark is replaced, so its comment
// stays. Then run: npm run build (sprite and Compose files) and re-render the PNGs.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = {
  side: ['app-icon-side.svg', 'app-mark-side.svg'],
  front: ['app-icon.svg', 'app-mark.svg'],
};
const ROLE = { '#beece3': 'fill', '#4dccbd': 'accent', '#0f1513': 'line' };
const STROKE = 1.5; // the mark's stroke width (1.8 on the 1.2x tile)

const toMark = ([x, y]) => [(x - 23) / 1.2, (y - 23) / 1.2];
/** Two decimals at most, no trailing zeros. */
const fmt = (n) => String(Math.round(n * 100) / 100);

/** Absolute points of a path made of M/m, L/l, H/h, V/v and Z/z (what the icon uses). */
export function pathPoints(d) {
  const toks = d.match(/[MmLlHhVvZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const pts = [];
  let cmd = 'M';
  let x = 0;
  let y = 0;
  let first = true;
  for (let i = 0; i < toks.length; ) {
    const t = toks[i];
    if (/[A-Za-z]/.test(t)) {
      cmd = t;
      i++;
      if (cmd === 'Z' || cmd === 'z') break;
      if (!/[MmLlHhVv]/.test(cmd)) throw new Error(`unsupported path command ${cmd}`);
      continue;
    }
    const rel = cmd === cmd.toLowerCase() && !(cmd === 'm' && first);
    if (cmd === 'H' || cmd === 'h') {
      x = (cmd === 'h' ? x : 0) + Number(t);
      i += 1;
    } else if (cmd === 'V' || cmd === 'v') {
      y = (cmd === 'v' ? y : 0) + Number(t);
      i += 1;
    } else {
      const nx = Number(t);
      const ny = Number(toks[i + 1]);
      x = rel ? x + nx : nx;
      y = rel ? y + ny : ny;
      i += 2;
      if (cmd === 'm') cmd = 'l';
      if (cmd === 'M') cmd = 'L';
    }
    first = false;
    pts.push([x, y]);
  }
  return pts;
}

const attr = (el, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(el)?.[1];

/** The fallback after each var() is the light value of that role, as in the existing marks. */
const FALLBACK = { fill: '#BEECE3', accent: '#4DCCBD', line: '#171D1C' };

function roleStyle(fill, stroked) {
  const parts = [];
  if (fill) {
    const role = ROLE[fill.toLowerCase()];
    if (!role) throw new Error(`colour ${fill} has no logo role (expected ${Object.keys(ROLE).join(', ')})`);
    parts.push(`fill:var(--fx-logo-${role},${FALLBACK[role]})`);
  }
  if (stroked) parts.push(`stroke:var(--fx-logo-line,${FALLBACK.line})`, `stroke-width:${STROKE}`);
  return parts.join(';');
}

/** The mark's elements, as SVG markup in the 56-unit box. */
export function markElements(iconSvg) {
  // Shapes inside a group that already does the tile transform are in mark units; others are in tile units.
  const grouped = /<g\b[^>]*transform="translate\(23[ ,]+23\)\s*scale\(1\.2\)"/.test(iconSvg);
  const conv = grouped ? (p) => p : toMark;
  const k = grouped ? 1 : 1 / 1.2;
  const shift = grouped ? 0 : 23;
  const out = [];
  for (const m of iconSvg.matchAll(/<(path|ellipse|circle)\b([\s\S]*?)\/>/g)) {
    const [, tag, el] = m;
    const fill = attr(el, 'fill');
    const stroked = Boolean(attr(el, 'stroke'));
    const style = roleStyle(fill, stroked);
    if (tag === 'path') {
      const d = `M${pathPoints(attr(el, 'd')).map(conv).map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L')} Z`;
      out.push(`<path d="${d}" style="${style}"/>`);
    } else {
      // An ellipse or circle keeps its own geometry; the tile transform goes into its matrix. Without a transform of
      // its own, inside a group that already scales, it stays a plain circle or ellipse.
      const cx = Number(attr(el, 'cx'));
      const cy = Number(attr(el, 'cy'));
      const rx = Number(attr(el, tag === 'circle' ? 'r' : 'rx'));
      const ry = Number(attr(el, tag === 'circle' ? 'r' : 'ry'));
      const t = attr(el, 'transform');
      if (!t && grouped) {
        out.push(rx === ry
          ? `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(rx)}" style="${style}"/>`
          : `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" style="${style}"/>`);
        continue;
      }
      const [a, b, c, d, e, f] = t ? /matrix\(([^)]+)\)/.exec(t)[1].trim().split(/[\s,]+/).map(Number) : [1, 0, 0, 1, 0, 0];
      const mtx = [a * k, b * k, c * k, d * k, (e - shift) * k, (f - shift) * k].map((v) => +v.toFixed(5)).join(' ');
      out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="matrix(${mtx})" style="${style}"/>`);
    }
  }
  return out;
}

export const MARKS = Object.keys(FILES);
export const iconFile = (which) => join(root, 'design/brand', FILES[which][0]);

/** Rewrites the mark of [which] ('front' or 'side') from its app icon. Returns the mark's file name. */
export function updateMark(which) {
  if (!FILES[which]) throw new Error(`unknown mark ${which} (expected ${MARKS.join(' or ')})`);
  const markFile = join(root, 'design/brand', FILES[which][1]);
  const mark = readFileSync(markFile, 'utf8');
  const g = /(<g id="[a-z-]+"[^>]*>\n)[\s\S]*?(\s*<\/g>\s*<\/svg>)/.exec(mark);
  if (!g) throw new Error('the mark needs a <g id="..."> as its last element');
  const inner = markElements(readFileSync(iconFile(which), 'utf8')).map((e) => `    ${e}`).join('\n');
  writeFileSync(markFile, mark.replace(g[0], `${g[1]}${inner}${g[2]}`));
  return FILES[which][1];
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const which = process.argv[2];
  if (!FILES[which]) {
    console.error('Usage: node scripts/mark-from-icon.mjs <side|front>   (npm run build:brand does both and the PNGs)');
    process.exit(2);
  }
  console.log(`wrote design/brand/${updateMark(which)} from ${FILES[which][0]}`);
}
