#!/usr/bin/env node
// Checks the text/background pairings the components use against WCAG contrast (4.5:1 text, 3:1 non-text),
// in light and dark. Usage: node scripts/check-contrast.mjs
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadTokens } from './build-tokens.mjs';

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * [foreground role, background role, minimum ratio, where it is used].
 * onSecondaryContainer on secondaryContainer passes with a thin margin (about 4.55:1). Use onSurface for long
 * text on a secondaryContainer surface (chat bubbles, notices), as the Trombone app does.
 */
export const TEXT_PAIRS = [
  ['onSurface', 'surface', 4.5, 'body text'],
  ['onSurface', 'surfaceContainerLow', 4.5, 'card text'],
  ['onSurface', 'surfaceContainer', 4.5, 'card text'],
  ['onSurface', 'surfaceContainerHigh', 4.5, 'card text, incoming bubble'],
  ['onSurface', 'secondaryContainer', 4.5, 'info notice, outgoing bubble'],
  ['onSurfaceVariant', 'surface', 4.5, 'secondary text'],
  ['onSurfaceVariant', 'surfaceContainer', 4.5, 'secondary text on cards'],
  ['primary', 'surface', 4.5, 'links, header, text buttons'],
  ['primary', 'surfaceContainer', 4.5, 'links on cards'],
  ['onPrimary', 'primary', 4.5, 'filled button'],
  ['onSecondaryContainer', 'secondaryContainer', 4.5, 'tonal button label (thin margin: 4.55 to 4.57)'],
  ['error', 'surface', 4.5, 'inline error text'],
  ['onError', 'error', 4.5, 'destructive filled button'],
  ['onErrorContainer', 'errorContainer', 4.5, 'critical notice'],
  ['inverseOnSurface', 'inverseSurface', 4.5, 'snackbar'],
];

export const NON_TEXT_PAIRS = [
  ['outline', 'surface', 3, 'field border, switch track outline'],
  ['primary', 'surface', 3, 'focus ring, selected indicator'],
  ['error', 'surface', 3, 'error icon and field border'],
];

export function checkAll(tokens = loadTokens()) {
  const results = [];
  for (const theme of ['light', 'dark']) {
    const c = tokens.color[theme];
    for (const [fg, bg, min, use] of [...TEXT_PAIRS, ...NON_TEXT_PAIRS]) {
      results.push({ theme, name: `${fg} on ${bg}`, use, min, ratio: contrast(c[fg], c[bg]) });
    }
    for (const [name, pair] of Object.entries(tokens.status[theme])) {
      if (name.startsWith('$')) continue;
      const min = 4.5;
      results.push({
        theme,
        name: `status ${name}`,
        use: 'status chip text and icon',
        min,
        ratio: contrast(c[pair.onContainer], c[pair.container]),
      });
    }
  }
  return results;
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  let failed = 0;
  for (const r of checkAll()) {
    const ok = r.ratio >= r.min;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.theme.padEnd(5)} ${r.ratio.toFixed(2).padStart(6)}:1 (min ${r.min})  ${r.name}  [${r.use}]`);
  }
  if (failed) {
    console.error(`${failed} pairing(s) below the minimum`);
    process.exit(1);
  }
}
