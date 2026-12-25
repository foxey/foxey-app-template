# TODO

Open work, newest decisions first. Move an item to the release notes when it ships.

## Compose Multiplatform support

Done (branch `feature/compose-template`):

1. **Kotlin theme generator** `scripts/build-compose.mjs` (`npm run build:compose`): colour schemes, status colours,
   dimens, shapes, the colour-role list, the marks as `ImageVector`s in theme roles, the launcher foregrounds and the
   window colours, from `design/tokens/tokens.json` and `design/brand/`. A test fails when they drift.
2. **Compose starter template** `templates/compose` and `npm run create -- compose`: KMP project with an Android
   host, Figtree in `composeResources`, a bottom-bar shell, components, a detail page with an undo dialog, a contrast
   host test and a debug-only design gallery.
3. **Compose section** in `docs/design-language.md`.

Decisions taken with the defaults this TODO proposed: Android only; the same versions as Trombone; no Trombone code
copied (the theme code is generated fresh from the tokens). minSdk is 26, not Trombone's 24, because the launcher icon
is adaptive only.

Still open:

- **Checked on a device**: not yet. A generated app builds (debug and release), passes release lint and its host
  tests, and the APK has both launcher entries; nobody has looked at the screens on a phone or emulator.
- **Other targets** (iOS, desktop, web) are not set up. Each needs a host module and a check of the Expressive APIs
  used in common code.
- **UI tests**: the starter has host tests for contrast only, no Compose UI tests (Trombone uses Robolectric for those).

## Design system updates in generated apps

There is no update script: a web app picks up design changes by replacing `public/design/` by hand and bumping `CACHE`
in `public/sw.js` (webapp); a Compose app by copying the regenerated `FoxeyTokens.kt`, `AppMarks.kt` and launcher
files. Decide whether a script is worth it once there are several apps.
