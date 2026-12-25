# TODO

Open work, newest decisions first. Move an item to the release notes when it ships.

## Compose Multiplatform support

The tokens, the Figtree files and the principles of `docs/design-language.md` already apply to Compose; nothing
else does yet. Planned, in this order:

1. **Kotlin theme generator.** A script that writes the Compose theme from `design/tokens/tokens.json`, like
   `tokens.css` for the web: light and dark `ColorScheme`, the derived status colours, Figtree typography, shapes and
   dimens. A test fails when the generated Kotlin drifts from the tokens.
2. **Compose starter template** (`templates/compose`). A KMP project with an Android host and a shared module:
   generated theme, Figtree in `composeResources`, the logo as a vector drawable recoloured to theme roles at load
   time (CSS `var()` does not work there), a bottom-bar shell and a design gallery. `npm run create` gets a
   `compose` option that also sets the package name.
3. **Compose section in the design language.** Map each rule to its Compose API (notices, action feedback, reduced
   motion, touch targets).

Open questions:

- Scope: the generator only, or all three steps?
- Targets: Android only, or also iOS, desktop or web?
- Versions: the same as Trombone (Compose Multiplatform 1.12.2, material3 1.12.0-alpha03, Gradle 9.9.1, AGP 9.5.1)?
- Reusing Trombone's own theme code (GPLv3+, same author) as the starting point: maintainer's decision. Only generic
  theme, shape, dimension, typography and logo-colouring code would qualify.

## Design system updates in generated apps

There is no update script: an app picks up design changes by replacing `public/design/` by hand and bumping `CACHE`
in `public/sw.js` (webapp). Decide whether a script is worth it once there are several apps.
