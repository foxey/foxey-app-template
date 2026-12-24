# foxey-app-template

Starter templates for websites, single-page apps and installable web apps that look and behave like the
[Trombone](../org.fokke.trombone) Android app: the same teal and purple Material 3 palette (light and dark), the
Figtree typeface, the same shapes, spacing, status colours, notices, navigation and accessibility rules.

No framework, no build step, no runtime dependencies. Plain HTML, CSS custom properties and ES modules. Node 20+ is
only needed for the tooling (token build, tests, dev server, scaffolding).

## What is in here

| Path | What |
|---|---|
| `design/` | The design system: `tokens/tokens.json` (source), `css/` (generated tokens, base, components), `fonts/` (Figtree), `icons/` (Material Symbols Rounded and a sprite), `brand/` (placeholder mark and app icon), `js/` (theme, action feedback, announcements, haptics, icons) and `gallery/` (every token and component, with dark, offline and font-size switches) |
| `templates/website` | Multi-page static site: header, hero, cards, about, contact form with inline validation, 404 |
| `templates/spa` | Single-page app with a hash router that manages focus and the document title |
| `templates/webapp` | Installable app shell: bottom bar on phones, rail from 600 px, offline notice, activity list, detail flow with anchored actions, settings, manifest and service worker |
| `docs/design-language.md` | The rules (read this before designing a screen) |
| `scripts/` | `create`, `build-tokens`, `build-icons`, `check-contrast`, `dev-server` |
| `test/` | Token sync, contrast, no hex colours, icons exist, HTML landmarks, scaffold output, router, action controller |

## Use

```sh
npm run dev:gallery            # http://127.0.0.1:5173/gallery/
npm run dev:webapp             # also dev:website, dev:spa
npm run create -- webapp ../my-app --name "My App" --description "What it does."
cd ../my-app && npm run dev
```

`create` copies the template and the whole `design/` folder into `public/design/`, adds the licences, the design
language doc, a README, an `AGENTS.md` and a dev server. Serve over http: the icon sprite and ES modules do not work from `file://`.
Inside this repo the templates show `{{APP_NAME}}` placeholders; they are filled in by `create`.

## Change the design

1. Edit `design/tokens/tokens.json`.
2. `npm run build` (regenerates `design/css/tokens.css` and the icon sprite).
3. `npm test` (includes the contrast check for every pairing the components use).

To add an icon, download its SVG from Material Symbols Rounded into `design/icons/` and run `npm run build:icons`.

## Placeholders to replace in every app

- `design/brand/app-mark.svg`, `app-icon.svg` and the PNGs: a generic fox. The Trombone logo is not included.
  Keep the rule that the mark is drawn in three theme roles. Re-render the PNGs from `app-icon.svg` (192 and 512).
- Copy is English. Set `<html lang>` to match your language.
- `<meta name="theme-color">` and the manifest colours carry the two background hex values; keep them in step with the tokens.

## Where the values come from

Palette, shapes and spacing: `TromboneTheme.kt`, `TromboneShapes.kt`, `TromboneDimens.kt` and `StatusColors.kt` in the
Trombone repository. Rules: its `design-language` and `product` steering files, reduced to what applies to any app.
Medical, dose and backend rules are left out on purpose, and nothing from the private specs is copied.

## Licences

Figtree: SIL OFL 1.1 (`LICENSES/Figtree-OFL.txt`). Icons: Material Symbols, Apache 2.0 (`LICENSES/Apache-2.0.txt`).
Choose a licence for your own code before publishing this repository.
