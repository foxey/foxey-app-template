#!/usr/bin/env node
// Scaffolds a new app from a template.
//   node scripts/create.mjs <website|spa|webapp|compose> <target-dir> --name "My App" [--description "One line."]
//        [--logo front|side] [--package org.example.myapp]   (--package: compose only)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TEMPLATES = ['website', 'spa', 'webapp', 'compose'];
const TEXT = new Set(['.html', '.js', '.json', '.webmanifest', '.md', '.css', '.txt', '.kt', '.kts', '.xml', '.toml', '.properties']);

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

const KOTLIN_KEYWORDS = new Set(['as', 'break', 'class', 'continue', 'do', 'else', 'false', 'for', 'fun', 'if', 'in',
  'interface', 'is', 'null', 'object', 'package', 'return', 'super', 'this', 'throw', 'true', 'try', 'typealias',
  'typeof', 'val', 'var', 'when', 'while']);

/** A Java/Kotlin package and Android application id: at least two lowercase segments, no keywords. */
export function validatePackage(pkg) {
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg ?? '') || pkg.split('.').some((p) => KOTLIN_KEYWORDS.has(p))) {
    throw new Error('--package must look like org.example.myapp: lowercase segments of letters, digits or _, no Kotlin keyword');
  }
}

/** Default package for a compose app: org.fokke.<slug without separators>. */
export const defaultPackage = (slug) => `org.fokke.${slug.replace(/[^a-z0-9]/g, '') || 'app'}`.replace(/\.(\d)/, '.app$1');

export function createApp({ template, target, name, description = 'A small, accessible app.', logo = 'front', pkg }) {
  if (!['front', 'side'].includes(logo)) throw new Error('--logo must be front or side');
  if (!TEMPLATES.includes(template)) throw new Error(`Template must be one of: ${TEMPLATES.join(', ')}`);
  validateName(name);
  validateDescription(description);
  if (pkg !== undefined && template !== 'compose') throw new Error('--package is for the compose template only');
  const out = resolve(target);
  if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} exists and is not empty`);
  if (template === 'compose') {
    const slug = slugify(name);
    const pkgName = pkg ?? defaultPackage(slug);
    validatePackage(pkgName);
    mkdirSync(out, { recursive: true });
    return createCompose({ out, name, description, logo, pkg: pkgName, slug });
  }
  mkdirSync(out, { recursive: true });

  // public/ is what gets deployed: the app and the design system, without the gallery. The gallery lives in gallery/
  // (its pages) and gallery/shell/ (the shared shell, design/gallery/ here); the dev server mounts them at /gallery/
  // and /design/gallery/, so a deployment of public/ can never include it.
  const pub = join(out, 'public');
  const gal = join(out, 'gallery');
  const designGallery = join(repo, 'design', 'gallery');
  cpSync(join(repo, 'templates', template, 'public'), pub, { recursive: true });
  cpSync(join(repo, 'design'), join(pub, 'design'), { recursive: true, filter: (p) => p !== designGallery && !p.startsWith(designGallery + sep) });
  cpSync(join(repo, 'templates', template, 'gallery'), gal, { recursive: true });
  cpSync(designGallery, join(gal, 'shell'), { recursive: true });
  // The shell's own index.html is the design-only gallery of this repository; an app uses gallery/index.html.
  rmSync(join(gal, 'shell', 'index.html'));
  cpSync(join(repo, 'LICENSES'), join(out, 'LICENSES'), { recursive: true });
  cpSync(join(repo, 'LICENSE'), join(out, 'LICENSE'));
  mkdirSync(join(out, 'docs'));
  cpSync(join(repo, 'docs/design-language.md'), join(out, 'docs/design-language.md'));
  mkdirSync(join(out, 'scripts'));
  cpSync(join(repo, 'scripts/dev-server.mjs'), join(out, 'scripts/dev-server.mjs'));

  if (logo === 'side') {
    // The side-view fox: point every page at its symbol and use its app icons for the manifest and touch icon.
    for (const size of [192, 512]) cpSync(join(pub, `design/brand/app-icon-side-${size}.png`), join(pub, `design/brand/app-icon-${size}.png`));
    for (const file of appFiles(pub, gal)) {
      writeFileSync(file, readFileSync(file, 'utf8').replaceAll('sprite.svg#mark"', 'sprite.svg#mark-side"'));
    }
  }

  const slug = slugify(name);
  const vars = { APP_NAME: name, APP_SLUG: slug, APP_DESCRIPTION: description, YEAR: String(new Date().getFullYear()) };
  const fill = (text) => text.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => vars[k] ?? m);
  for (const file of appFiles(pub, gal)) writeFileSync(file, fill(readFileSync(file, 'utf8')));

  writeFileSync(
    join(out, 'package.json'),
    JSON.stringify({ name: slug, version: '0.1.0', private: true, license: 'GPL-3.0-or-later', type: 'module', scripts: { dev: DEV_SCRIPT } }, null, 2) + '\n',
  );
  writeFileSync(join(out, '.gitignore'), 'node_modules/\n.DS_Store\n');
  writeFileSync(
    join(out, 'README.md'),
    `# ${name}

${description}

Created from foxey-app-template (${template}).

## Run

\`\`\`sh
npm run dev   # app: http://127.0.0.1:5173/  design gallery: http://127.0.0.1:5173/gallery/
\`\`\`

## Layout

- \`public/\`: the app. This is the folder to deploy. \`public/design/\` is the design system.
- \`gallery/\`: the design gallery (the design system and every screen of this app on synthetic data). It is outside
  \`public/\`, so a deployment never contains it; \`npm run dev\` mounts it at \`/gallery/\` and its shell
  (\`gallery/shell/\`) at \`/design/gallery/\`. Add a page to \`gallery/pages.js\` for every new screen or state.

The rules are in \`docs/design-language.md\`. Do not edit \`public/design/\` or \`gallery/shell/\` by hand: change them in
the template repository and copy them again (\`design/\` without \`design/gallery/\` to \`public/design/\`, and
\`design/gallery/\` to \`gallery/shell/\`).
`,
  );
  writeFileSync(
    join(out, 'AGENTS.md'),
    `# ${name}\n\nRead \`docs/design-language.md\` before creating or changing any UI, copy or test.\n\n- Colours only from \`--md-sys-color-*\` and \`--fx-status-*\` variables, sizes from \`--fx-*\` tokens. No hex values or fixed px font sizes in app CSS.\n- Use the \`fx-\` components from \`public/design/css/components.css\`. The gallery shows each one.\n- Every status has an icon and a text label. Every action has a visible label. Text reflows at 200%.\n- Every new screen or state gets a page in \`gallery/pages.js\`; check \`/gallery/#/all\` after a change.\n- The gallery stays outside \`public/\` (only \`public/\` is deployed).\n- Never edit \`public/design/\` or \`gallery/shell/\`; update them from the template.\n`,
  );
  return { out, slug };
}

/** Serves public/ with the gallery mounted, like the template repository's dev scripts. */
export const DEV_SCRIPT = 'node scripts/dev-server.mjs --root public --mount /gallery=gallery --mount /design/gallery=gallery/shell';

/** The app's own text files: public/ and gallery/, without the copied design system and gallery shell. */
function appFiles(pub, gal) {
  const skip = [join(pub, 'design') + sep, join(gal, 'shell') + sep];
  return [...walk(pub), ...walk(gal)].filter((f) => TEXT.has(extname(f)) && !skip.some((s) => f.startsWith(s)));
}

/** The Compose Multiplatform starter: a Gradle project with the generated theme, components, app and gallery. */
function createCompose({ out, name, description, logo, pkg, slug }) {
  const src = join(repo, 'templates/compose');
  const skip = (p) => /[\\/](build|\.gradle|\.kotlin|\.idea)([\\/]|$)/.test(p.slice(src.length));
  cpSync(src, out, { recursive: true, filter: (p) => !skip(p) });

  // __PACKAGE__ folders become the package path.
  const pkgPath = pkg.split('.');
  for (const dir of walkDirs(out).filter((d) => d.endsWith('__PACKAGE__')).sort((a, b) => b.length - a.length)) {
    const dest = join(dirname(dir), ...pkgPath);
    mkdirSync(dirname(dest), { recursive: true });
    renameSync(dir, dest);
  }

  // Figtree from the design system, the chosen launcher foreground.
  const fontDir = join(out, 'shared/src/commonMain/composeResources/font');
  mkdirSync(fontDir, { recursive: true });
  for (const f of readdirSync(join(repo, 'design/fonts'))) cpSync(join(repo, 'design/fonts', f), join(fontDir, f));
  const drawable = join(out, 'androidApp/src/main/res/drawable');
  renameSync(join(drawable, `ic_launcher_foreground_${logo}.xml`), join(drawable, 'ic_launcher_foreground.xml'));
  rmSync(join(drawable, `ic_launcher_foreground_${logo === 'front' ? 'side' : 'front'}.xml`));

  const vars = { APP_NAME: name, APP_SLUG: slug, APP_DESCRIPTION: description, PACKAGE: pkg, LOGO: logo === 'side' ? 'Side' : 'Front', YEAR: String(new Date().getFullYear()) };
  const fill = (text) => text.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => vars[k] ?? m);
  for (const file of walk(out)) if (TEXT.has(extname(file))) writeFileSync(file, fill(readFileSync(file, 'utf8')));

  cpSync(join(repo, 'LICENSES'), join(out, 'LICENSES'), { recursive: true });
  cpSync(join(repo, 'LICENSE'), join(out, 'LICENSE'));
  mkdirSync(join(out, 'docs'), { recursive: true });
  cpSync(join(repo, 'docs/design-language.md'), join(out, 'docs/design-language.md'));
  writeFileSync(join(out, 'README.md'), `# ${name}

${description}

Created from foxey-app-template (compose): Kotlin Multiplatform with Compose Multiplatform, Android target, package
\`${pkg}\`.

## Build and run

JDK 17 (\`mise install\`) and the Android SDK (\`ANDROID_HOME\` or \`sdk.dir\` in \`local.properties\`).

\`\`\`sh
./gradlew :androidApp:assembleDebug     # APK in androidApp/build/outputs/apk/debug/
./gradlew :shared:allTests              # host tests, including the colour contrast check
\`\`\`

Debug builds have a second launcher entry, "${name} design": the design gallery with the design system and every
screen of this app on synthetic data. Add a page to \`shared/.../gallery/DesignGallery.kt\` for every new screen or
state.

## Design system

\`ui/theme/FoxeyTokens.kt\`, \`ui/brand/AppMarks.kt\` and the launcher icon colours are generated by the template
repository from its design tokens. Do not edit them here; regenerate them there and copy them over. The rules are in
\`docs/design-language.md\` (see "Compose").
`);
  writeFileSync(join(out, 'AGENTS.md'), `# ${name}

Read \`docs/design-language.md\` (including "Compose") before creating or changing any UI, copy or test.

- Colours only from \`MaterialTheme.colorScheme\` and \`MaterialTheme.statusColors\`, sizes from \`FoxeyDimens\` and \`FoxeyShapes\`. No hex colours or sp sizes in screens.
- All UI text in \`composeResources/values/strings.xml\`.
- Every status has an icon and a text label. Every action has a visible label. Text reflows at 200% font scale.
- Expressive APIs carry a per-declaration \`@OptIn(ExperimentalMaterial3ExpressiveApi::class)\`.
- Every new screen or state gets a page in the design gallery.
- Never edit the generated files (\`FoxeyTokens.kt\`, \`AppMarks.kt\`, launcher colours and foreground).
`);
  writeFileSync(join(out, '.gitattributes'), 'gradlew text eol=lf\n*.bat text eol=crlf\n*.jar binary\n*.ttf binary\n');
  return { out, slug, pkg };
}

function walkDirs(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? [p, ...walkDirs(p)] : [];
  });
}

function parse(argv) {
  const [template, target, ...rest] = argv;
  const opts = { template, target };
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--name') opts.name = rest[++i];
    else if (rest[i] === '--description') opts.description = rest[++i];
    else if (rest[i] === '--logo') opts.logo = rest[++i];
    else if (rest[i] === '--package') opts.pkg = rest[++i];
  }
  return opts;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parse(process.argv.slice(2));
    if (!opts.template || !opts.target || !opts.name) {
      console.error('Usage: node scripts/create.mjs <website|spa|webapp|compose> <target-dir> --name "My App" [--description "..."] [--logo front|side] [--package org.example.app]');
      process.exit(2);
    }
    const { out } = createApp(opts);
    console.log(`Created ${out}\nNext: cd ${out} && ${opts.template === 'compose' ? './gradlew :androidApp:assembleDebug' : 'npm run dev'}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
