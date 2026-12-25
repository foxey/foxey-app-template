#!/usr/bin/env node
// Scaffolds a new app from a template.
//   node scripts/create.mjs <website|spa|webapp> <target-dir> --name "My App" [--description "One line."] [--logo front|side]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TEMPLATES = ['website', 'spa', 'webapp'];
const TEXT = new Set(['.html', '.js', '.json', '.webmanifest', '.md', '.css', '.txt']);

export function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Names are inserted into HTML, JS strings and JSON, so only plain characters are accepted. */
export function validateName(name) {
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .-]{0,39}$/u.test(name ?? '')) {
    throw new Error('--name must be 1 to 40 letters, digits, spaces, dots or hyphens, starting with a letter or digit');
  }
  if (!slugify(name)) throw new Error('--name needs at least one letter or digit that can go in a slug');
}

export function validateDescription(text) {
  if (!text || text.length > 140 || /[<>"&\\`{}$'\r\n]/.test(text)) {
    throw new Error('--description must be 1 to 140 characters without < > " & \\ ` { } $ \' or line breaks');
  }
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function createApp({ template, target, name, description = 'A small, accessible app.', logo = 'front' }) {
  if (!['front', 'side'].includes(logo)) throw new Error('--logo must be front or side');
  if (!TEMPLATES.includes(template)) throw new Error(`Template must be one of: ${TEMPLATES.join(', ')}`);
  validateName(name);
  validateDescription(description);
  const out = resolve(target);
  if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} exists and is not empty`);
  mkdirSync(out, { recursive: true });

  const pub = join(out, 'public');
  cpSync(join(repo, 'templates', template, 'public'), pub, { recursive: true });
  cpSync(join(repo, 'design'), join(pub, 'design'), { recursive: true });
  cpSync(join(repo, 'LICENSES'), join(out, 'LICENSES'), { recursive: true });
  cpSync(join(repo, 'LICENSE'), join(out, 'LICENSE'));
  mkdirSync(join(out, 'docs'));
  cpSync(join(repo, 'docs/design-language.md'), join(out, 'docs/design-language.md'));
  mkdirSync(join(out, 'scripts'));
  cpSync(join(repo, 'scripts/dev-server.mjs'), join(out, 'scripts/dev-server.mjs'));

  if (logo === 'side') {
    // The side-view fox: point every page at its symbol and use its app icons for the manifest and touch icon.
    for (const size of [192, 512]) cpSync(join(pub, `design/brand/app-icon-side-${size}.png`), join(pub, `design/brand/app-icon-${size}.png`));
    for (const file of walk(pub)) {
      if (file.startsWith(join(pub, 'design')) || !TEXT.has(extname(file))) continue;
      writeFileSync(file, readFileSync(file, 'utf8').replaceAll('sprite.svg#mark"', 'sprite.svg#mark-side"'));
    }
  }

  const slug = slugify(name);
  const vars = { APP_NAME: name, APP_SLUG: slug, APP_DESCRIPTION: description, YEAR: String(new Date().getFullYear()) };
  const fill = (text) => text.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => vars[k] ?? m);
  for (const file of walk(pub)) {
    if (file.startsWith(join(pub, 'design'))) continue;
    if (TEXT.has(extname(file))) writeFileSync(file, fill(readFileSync(file, 'utf8')));
  }

  writeFileSync(
    join(out, 'package.json'),
    JSON.stringify({ name: slug, version: '0.1.0', private: true, license: 'GPL-3.0-or-later', type: 'module', scripts: { dev: 'node scripts/dev-server.mjs --root public' } }, null, 2) + '\n',
  );
  writeFileSync(join(out, '.gitignore'), 'node_modules/\n.DS_Store\n');
  writeFileSync(
    join(out, 'README.md'),
    `# ${name}\n\n${description}\n\nCreated from foxey-app-template (${template}).\n\n## Run\n\n\`\`\`sh\nnpm run dev   # app: http://127.0.0.1:5173/  design gallery: http://127.0.0.1:5173/gallery/\n\`\`\`\n\nThe design gallery shows the design system and every screen of this app on synthetic data. Add a page to \`public/gallery/pages.js\` for every new screen or state, and leave \`public/gallery/\` and \`public/design/gallery/\` out of a deployment. The design system is in \`public/design/\`. The rules are in \`docs/design-language.md\`.\nDo not edit \`public/design/css/tokens.css\` by hand; change tokens in the template repo and copy the design folder again.\n`,
  );
  writeFileSync(
    join(out, 'AGENTS.md'),
    `# ${name}\n\nRead \`docs/design-language.md\` before creating or changing any UI, copy or test.\n\n- Colours only from \`--md-sys-color-*\` and \`--fx-status-*\` variables, sizes from \`--fx-*\` tokens. No hex values or fixed px font sizes in app CSS.\n- Use the \`fx-\` components from \`public/design/css/components.css\`. The gallery shows each one.\n- Every status has an icon and a text label. Every action has a visible label. Text reflows at 200%.\n- Every new screen or state gets a page in \`public/gallery/pages.js\`; check \`/gallery/#/all\` after a change.\n- Never edit \`public/design/\`; update it from the template.\n`,
  );
  return { out, slug };
}

function parse(argv) {
  const [template, target, ...rest] = argv;
  const opts = { template, target };
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--name') opts.name = rest[++i];
    else if (rest[i] === '--description') opts.description = rest[++i];
    else if (rest[i] === '--logo') opts.logo = rest[++i];
  }
  return opts;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parse(process.argv.slice(2));
    if (!opts.template || !opts.target || !opts.name) {
      console.error('Usage: node scripts/create.mjs <website|spa|webapp> <target-dir> --name "My App" [--description "..."] [--logo front|side]');
      process.exit(2);
    }
    const { out } = createApp(opts);
    console.log(`Created ${out}\nNext: cd ${out} && npm run dev`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
