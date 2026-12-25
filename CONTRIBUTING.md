# Contributing

Thanks for helping. This repository is a design system and three starter templates, so a change usually touches
tokens, components, a template, or the rules that tie them together.

## Before you start

- Read `docs/design-language.md`. A change that breaks one of its rules needs a reason in the pull request, and the
  rule is updated in the same change if it is the rule that is wrong.
- For anything larger than a fix, open an issue first so the direction can be agreed.
- Security problems go through `SECURITY.md`, not a public issue.

## Set up

Node 20 or newer. There are no dependencies to install.

```sh
npm test                 # all checks
npm run dev:gallery      # http://127.0.0.1:5173/gallery/
npm run dev:webapp       # also dev:website and dev:spa
```

## How the pieces fit

| You change | Do this |
|---|---|
| a colour, size, shape or type value | edit `design/tokens/tokens.json`, run `npm run build`, commit the regenerated files (`design/css/tokens.css` and the Compose files in `templates/compose`) |
| an icon | add the SVG to `design/icons/`, run `npm run build:icons` |
| a logo | edit the app icon (`design/brand/app-icon.svg` or `app-icon-side.svg`, Inkscape works), then run `npm run build:brand` (macOS): it copies both icons' shapes into the theme-aware marks (`app-mark.svg`, `app-mark-side.svg`), re-renders the 512 and 192 PNGs and runs `npm run build` (sprite, Compose logo and launcher icon). A test fails when a mark and its icon drift apart. |
| a Compose screen or component | edit `templates/compose/shared/src/commonMain/kotlin/__PACKAGE__/`, add a page or section to `gallery/DesignGallery.kt`, and build a generated app (`npm run create -- compose /tmp/x --name X`, then `./gradlew :androidApp:assembleDebug :androidApp:lintVitalRelease :shared:allTests` there) |
| a component | edit `design/css/components.css`, add or update its sample in `design/gallery/base-pages.js` |
| a template screen or state | edit the template, then add a page for it to `templates/<name>/gallery/pages.js` (the gallery stays outside `public/`) |
| a template | edit `templates/<name>/public`; templates are plain files, `{{APP_NAME}}`, `{{APP_SLUG}}`, `{{APP_DESCRIPTION}}` and `{{YEAR}}` are filled in by `npm run create` |
| a rule | edit `docs/design-language.md` |

Never edit `design/css/tokens.css` or `design/icons/sprite.svg` by hand; tests fail when they drift from their sources.

## Rules the tests enforce

- No hex colours and no `px` font sizes in CSS outside `tokens.css`. Use the role variables.
- Every colour pairing the components use meets WCAG contrast (4.5:1 text, 3:1 non-text) in light and dark. A new
  pairing gets an entry in `scripts/check-contrast.mjs`.
- Every icon named in HTML or JS exists in the sprite. Every HTML page has `lang`, a title, a viewport, a `main`
  landmark and a skip link. Icon-only buttons have an accessible name.
- Scaffolded apps have no leftover placeholders and every local link and import resolves.
- Every gallery definition is valid, and every route (webapp, SPA) and HTML page (website) has a gallery page.

## Pull requests

- One topic per pull request. Describe what changed and why, and say how you checked it.
- Open `#/all` in the gallery of the template you touched and check that nothing failed. Then look at the pages you
  changed in a browser: light and dark, 360 px wide, 200% font size and with
  reduced motion. Automated checks do not replace this, and they cannot certify accessibility.
- Keep the stack simple: plain HTML, CSS custom properties and ES modules, no framework and no build step for apps.
  A new runtime dependency needs a strong reason.
- Copy states facts and offers an action. It does not give orders.
- New third-party material (fonts, icons, images) needs a compatible licence and a notice in `LICENSES/`.

## Licence

By contributing you agree that your contribution is licensed under GPL-3.0-or-later, like the rest of the project
(see `LICENSE`). Fonts and icons keep their own licences (`LICENSES/`).
