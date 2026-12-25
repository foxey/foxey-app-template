# foxey-app-template

Starter templates for websites, single-page apps, installable web apps and Compose Multiplatform apps that look
and behave like the
Trombone Android app: the same teal and purple Material 3 palette (light and dark), the
Figtree typeface, the same shapes, spacing, status colours, notices, navigation and accessibility rules.

No framework, no build step, no runtime dependencies. Plain HTML, CSS custom properties and ES modules. Node 20+ is
only needed for the tooling (token build, tests, dev server, scaffolding).

## What is in here

| Path | What |
|---|---|
| `design/` | The design system: `tokens/tokens.json` (source), `css/` (generated tokens, base, components), `fonts/` (Figtree), `icons/` (Material Symbols Rounded and a sprite), `brand/` (placeholder mark and app icon), `js/` (theme, action feedback, announcements, haptics, icons) and `gallery/` (the gallery shell and the design system's own samples) |
| `templates/website` | Multi-page static site: header, hero, cards, about, contact form with inline validation, 404 |
| `templates/spa` | Single-page app with a hash router that manages focus and the document title |
| `templates/webapp` | Installable app shell: bottom bar on phones, rail from 600 px, offline notice, activity list, detail flow with anchored actions, settings, manifest and service worker |
| `templates/compose` | Compose Multiplatform app (Android target): Gradle project with the generated theme and logo, components, a bottom-bar shell with Today, Calendar, Contact and More, a detail page with an undo dialog, and a debug-only design gallery |
| `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md` | GPL-3.0-or-later, how to report a vulnerability, how to contribute |
| `templates/*/gallery/` | A design gallery per template, like the Trombone design gallery: the design system plus every screen and state of that template on synthetic data (see below) |
| `docs/design-language.md` | The rules (read this before designing a screen) |
| `scripts/` | `create`, `build-tokens`, `build-icons`, `check-contrast`, `dev-server` |
| `test/` | Token sync, contrast, no hex colours, icons exist, HTML landmarks, scaffold output, router, action controller |

## Use

```sh
npm run dev:gallery            # design system only: http://127.0.0.1:5173/gallery/
npm run dev:webapp             # app: http://127.0.0.1:5173/  gallery: http://127.0.0.1:5173/gallery/
                               # also dev:website and dev:spa
npm run dev:webapp -- --host 0.0.0.0   # reachable from a phone on the same Wi-Fi; prints the LAN address
npm run create -- webapp ../my-app --name "My App" --description "What it does." [--logo side]
npm run create -- compose ../my-app --name "My App" [--package org.example.myapp] [--logo side]
cd ../my-app && npm run dev
```

`create` copies the template and the whole `design/` folder into `public/design/`, adds the licences, the design
language doc, a README, an `AGENTS.md` and a dev server. Serve over http: the icon sprite and ES modules do not work from `file://`.
Inside this repo the templates show `{{APP_NAME}}` placeholders; they are filled in by `create`.

## Design galleries

Every template has a gallery at `/gallery/`, modelled on the Trombone design gallery:

- Five categories behind a navigation bar with visible labels: **Tokens** and **Components** (the design system's
  samples), **Details**, **Sections** and **Flows** (the template's own screens and states).
- A fixed top row with **Dark**, **Offline** and **Text size** (100, 130, 200%) switches. They affect only the gallery.
  Offline makes the real views behave as offline (`design/js/connectivity.js`), so a save ends as "saved on this device".
- A page shows a real screen on synthetic data, with the bar hidden. "Back to <category>" and browser back return to
  the same category at the same scroll position. In the webapp and SPA galleries, links inside a page open the linked
  route in the same page, so a list row opens its detail page. The website gallery shows each HTML page in a frame and
  produces form states by filling in and submitting the real form; nothing is sent.
- `#/all` renders every sample one after the other, with a count of failures at the top: a quick check after a change.

Apps created with `npm run create` keep their gallery, **outside `public/`**, so deploying `public/` never includes it:

```
public/          the app and public/design/ (deployed)
gallery/         index.html and pages.js: this app's gallery pages (not deployed)
gallery/shell/   the shared gallery shell, a copy of design/gallery/
```

`npm run dev` mounts `gallery/` at `/gallery/` and `gallery/shell/` at `/design/gallery/`, so the URLs and relative
imports are the same as if it were inside `public/`. Add a page to `gallery/pages.js` for every new screen or state;
the tests fail when a route (webapp, SPA) or an HTML page (website) has none, and when `public/` contains a gallery
file. The gallery pages are also marked `noindex`.

## Compose Multiplatform

`npm run create -- compose <dir> --name "My App"` makes a Kotlin Multiplatform project with Compose Multiplatform and
an Android target, on the same versions as the Trombone app (Kotlin 2.4.21, Compose Multiplatform 1.12.2, material3
1.12.0-alpha03, AGP 9.5.1, Gradle 9.9.1, minSdk 26). `--package` sets the package and application id (default
`org.fokke.<name>`). Then:

```sh
cd <dir>
./gradlew :androidApp:assembleDebug :shared:allTests   # JDK 17 and the Android SDK needed
```

- The theme (`FoxeyTokens.kt`: colour schemes, status colours, dimens, shapes), the logo (`AppMarks.kt`, drawn in
  theme roles) and the launcher icon are generated from the same `design/tokens/tokens.json` and `design/brand/` as
  the web templates (`npm run build:compose`), so web and Compose apps share one design.
- Figtree is copied from `design/fonts/` into `composeResources`.
- Debug builds have a second launcher entry, "<app> design", with the design gallery. Release builds do not.
- `docs/design-language.md`, section "Compose", maps every rule to its Compose API.

## Change the design

1. Edit `design/tokens/tokens.json`.
2. `npm run build` (regenerates `design/css/tokens.css`, the icon sprite and the Compose theme, logo and launcher
   icon in `templates/compose`).
3. `npm test` (includes the contrast check for every pairing the components use).

To add an icon, download its SVG from Material Symbols Rounded into `design/icons/` and run `npm run build:icons`.

## Placeholders to replace in every app

- `design/brand/`: two placeholder marks, a fox seen from the front (`app-mark.svg`, the default) and a pouncing fox
  seen from the side (`app-mark-side.svg`, `npm run create -- ... --logo side`), each with an app icon (SVG and
  192/512 PNG). The Trombone logo is not included. Keep the rule that a mark is drawn in three theme roles
  (`--fx-logo-fill`, `-accent`, `-line`). Edit the app icons (`app-icon*.svg`) and run `npm run build:brand`: it
  updates the marks, the PNGs, the sprite and the Compose logo and launcher icon (macOS, for the PNG render).
- Copy is English. Set `<html lang>` to match your language.
- `<meta name="theme-color">` and the manifest colours carry the two background hex values; keep them in step with the tokens.

## Where the values come from

The palette, shapes, spacing and status colours are the ones the Trombone Android app uses, and the rules in
`docs/design-language.md` are its design rules, reduced to what applies to any app. Medical, dose and backend rules
are left out on purpose.

## Licences

Figtree: SIL OFL 1.1 (`LICENSES/Figtree-OFL.txt`). Icons: Material Symbols, Apache 2.0 (`LICENSES/Apache-2.0.txt`).
The template's own code is GPL-3.0-or-later (`LICENSE`, copyright Michiel Fokke). Apps created with `npm run create`
copy that code, so they start under the same licence and carry the `LICENSE` file. Replace it only if you hold the
copyright to every file you copied, and keep the font and icon notices in `LICENSES/`.
