# Foxey design language

The rules behind `design/`. They come from the Trombone Android app (Material 3 Expressive, Figtree, a teal and
purple palette) and are written here for the web: websites, single-page apps and installable web apps. Values live in
`design/tokens/tokens.json`; this file holds the rules. If a rule and the code disagree, fix the code or ask, do not
pick silently.

## Principles

1. **Report, do not instruct.** Copy states a fact and offers an action: "Today's task: not done yet" plus a button.
   Not "Do your task now". Instructions are the exception and each one is deliberate and approved.
2. **The most important thing today is never harder to see.** It wins any layout conflict. Decide what that is for
   your app, put it first, and do not let notices, promos or banners push it below the first screen at 360 x 640.
3. **Never status by colour alone.** Every status has an icon and a text label. Colour reinforces.
4. **Honest about data age and sync.** Cached, stale and not-yet-sent data is labelled. Nothing says "done", "sent"
   or "saved" before the server has said so. A local-only write says "Saved on this device, not sent yet".
5. **Easy for everyone, fast for daily use.** Large targets, high contrast, plain words, no gesture-only actions.
   Routine, reversible actions need no confirmation dialog. Hard-to-reverse or significant ones always ask.

## Colour

- Use the roles (`var(--md-sys-color-primary)` and so on). Never a hex value or a colour name in app CSS.
- The palette is fixed so every app looks like part of the same family: primary teal `#006A61` (light) and `#88DCD0`
  (dark), purple tertiary, mint-tinted surfaces. Error colours are the Material 3 defaults and mean "something failed".
- Light and dark both ship. The page follows `prefers-color-scheme`; `data-theme="light|dark"` on `<html>` forces
  one. `design/js/theme-init.js` in `<head>` applies a saved choice before first paint.
- **Status colours** are derived from the roles, not separate values (`--fx-status-<name>-container` and `-on`):

  | Status | Meaning | Source roles (light) |
  |---|---|---|
  | `due` | needs attention today | primaryContainer, onSurface |
  | `done` | completed and confirmed | secondaryContainer, primary |
  | `overdue` | missed. Shares the error pair on purpose, so the icon and text tell it from a failure | errorContainer |
  | `stale` | cached data past its freshness | surfaceVariant |
  | `pending` | saved on this device, not sent | tertiaryContainer (purple) |
  | `inverse` | a state that must look unlike all others | inverseSurface |

- Contrast: 4.5:1 for text, 3:1 for large text and non-text indicators, in both themes.
  `npm run check:contrast` checks every pairing the components use. A new pairing needs an entry in
  `scripts/check-contrast.mjs`. For long text on a `secondaryContainer` surface use `onSurface`, not
  `onSecondaryContainer` (its margin is thin).
- Forced colours (Windows high contrast) keep borders on cards, notices, chips and buttons.

## Typography

- Figtree, bundled in `design/fonts/` (SIL OFL). Never loaded from a CDN. Regular, SemiBold and Bold exist; weight
  500 uses the SemiBold file. No italics.
- The stock Material 3 type scale, as `.fx-type-*` classes and `--md-sys-typescale-*` variables. Sizes are `rem`, so
  the browser's font size setting scales everything. Do not invent sizes and do not set `px` font sizes.
- Everything must reflow up to 200%: no clipped or truncated text the user needs to read. Long values wrap.
- Page title `h1` is `headline-large`, section `h2` is `headline-small`. Card titles are `title-large`. Body text and
  notices are `body-large`. Buttons and chips are `label-large`, semibold.

## Shape, space and size

- **Cards, notices and fields: 14 px corners.** Buttons are fully rounded (pill). This is deliberate: a card never
  looks like something to tap by shape alone. Chips are 8 px. Dialogs are 28 px.
- Spacing tokens: 4, 8, 16, 24, 32, 40 px (`--fx-space-xs` to `-xxl`). Page padding and card padding are 24 px.
- Touch targets: 48 px minimum for an action, 56 px for a row or card that is one tap target. Put the target on the
  whole card (`.fx-card--link` with a stretched link), not on a small arrow.
- **Compact form controls on wide landscape windows** (840 px and wider, landscape: desktop, tablet in landscape).
  Buttons, the back row, icon buttons, fields, selects, switches, checkboxes and radios take the GitHub Primer sizes:
  32 px controls, 40 px for a large button (`--fx-size-control-compact`, `-compact-large`), 14 px field text, 8 px
  field corners. Buttons stay pills. On a touch screen the tap area of a compact button stays at least 44 px (an
  invisible box around it) and fields stay 40 px with 16 px text, because iOS zooms into a focused field with smaller
  text. Portrait windows and phones keep the 48 and 56 px sizes. Cards, rows, notices and navigation do not change.
- Breakpoints (Material 3 window size classes): under 600 px is compact, 600 and up uses a navigation rail.
  Content is at most 1200 px wide and reading text at most 720 px.

## Icons

- Material Symbols Rounded through the sprite (`design/icons/sprite.svg`, add icons with `npm run build:icons`).
- An icon that carries meaning or starts an action has a visible text label next to it. Decorative icons are
  `aria-hidden="true"`.
- **One exception: app-bar actions** (for example "Choose date") may be icon-only, with `aria-label` and a `title`
  tooltip that say the same. Any other icon-only action needs its own approved, documented exception.
- There is never an icon-only back button. The back row is an arrow plus the word "Back", and browser back works.
- The logo is drawn in three theme roles (`--fx-logo-fill`, `-accent`, `-line`) and is never recoloured or tinted
  elsewhere. Keep that rule when you replace the placeholder mark.

## Notices

A notice is a rounded surface with a fixed icon on the left and the message in `body-large`: 14 px corners, 24 px
horizontal and 20 px vertical padding, 16 px between icon and text, full width.

| Level | Container | Use | Dismissable | Live region |
|---|---|---|---|---|
| Info | `secondaryContainer` | offline, cache age, sync pending | no | polite (`role="status"`) |
| Caution | `--fx-status-due` | reduced mode, advisories | only advisories | polite |
| Critical | `errorContainer` | something failed, a security problem | no | assertive (`role="alert"`) |

- Offline and any reduced mode are merged into one permanent container at the top. It is never dismissable.
- Each notice kind has one fixed icon. Model notices as data (kind, level, dismissable, message) and keep the merge
  and ordering rule in one pure function.
- Cache-age notices appear only when the data is really stale (default: older than 48 hours).

## Action feedback

Every action that changes something goes through the same states (`design/js/action.js`):

| State | Behaviour |
|---|---|
| Idle | Enabled, icon and label. |
| Inactive | Only where allowed (a send button with no text, a save button of an incomplete form): disabled and exposed as disabled, same size, position, icon and label. Elsewhere leave the action out, never show it disabled. |
| Pending | Loading indicator replaces the icon, `aria-busy="true"`. A second activation does nothing. |
| Saved on device | Its own label ("Saved on this device, not sent yet"), same haptic as confirmed. |
| Confirmed | Only after the server said so. Checkmark and text, polite announcement, haptic tick. |
| Failed | Nothing morphs. Inline error with a retry action, assertive announcement, reject haptic. |

- Never auto-confirm and never retry by itself. Every write is an explicit activation.
- Haptics (`navigator.vibrate`) are on by default, configurable, and independent of the motion setting.
- A confirmation dialog is for hard-to-reverse or significant actions (undo of a recorded state, deleting, anything
  another party sees). Dialogs stack their actions at full width, safest first, each with icon and visible label.
  Escape, a tap outside and system back are "Cancel".

## Layout

- **Main sections** (Home, Calendar, Contact, More or your equivalents) use navigation with always-visible labels:
  a bottom bar on compact windows, a rail from 600 px. The header with logo and app name is for full-screen flows
  only, not for the main sections.
- **Full-screen flows** (sign-in, wizards, detail pages) hide the bar and use `.fx-flow`: content scrolls above, one
  action area is anchored at the bottom and is identical on every step, so buttons never move. When a page does not
  fit, it scrolls and the actions follow the content.
- Cards keep their actions inside the card.
- Detail pages: back row, title, one hero fact (large) with a status chip, label-above-value rows, one primary
  action. A fact the data does not have is left out: no dash, no placeholder, nothing invented.
- Lists with dates are an activity list: month header, day label left of the cards (today in a filled circle and the
  word "today" in the spoken text), rows of at least 56 px with the kind icon on the left (never the status).

## Forms

- A visible label above every field that says whether it is required or optional ("Name (required)"). Never a
  placeholder alone.
- Inline errors sit at the field: icon, text in the error colour, `role="alert"`. A field that is merely empty shows
  no error. A filled field that breaks a rule shows its error at once, and it goes when the field is valid again.
- Text areas with a limit show a counter "n of max" from 90% of the limit. Input beyond the maximum is refused.
- Yes/no is a switch (the whole row toggles), a multiple choice is checkboxes, one of a few is radios, a long fixed
  list is a select.
- Offline, an action that needs the network is replaced by a plain instruction, not a disabled form.

## Empty states

The whole body is the message: a decorative picture with the text centred below it, 24 px between and around, centred
in the free space. The text carries the meaning. Never an empty message without it on a screen that can be empty.

## Motion

- Motion is functional and expressive (springy for movement, plain for colour). Under `prefers-reduced-motion` every
  transition and animation is off and a morph becomes an instant state change.
- Motion is never the only way to show state.

## Accessibility checklist

- `<html lang>`, a `<title>` per page and per route, one `<h1>`, landmarks (`header`, `nav`, `main`, `footer`), a skip
  link to `#main`.
- In a single-page app, move focus to the new page's heading after navigation and update `document.title`
  (`templates/spa/public/src/router.js` does).
- Keyboard: everything works with Tab, Enter, Space and Escape. Focus is always visible (3 px primary outline).
- Announce changes that have no focus change with `design/js/announce.js`.
- Test at 200% font size, in dark mode and with reduced motion. Automated checks cannot certify accessibility; try a
  screen reader before calling a screen accessible.

## Copy

- Plain language over jargon, informal "you". Neutral status wording. Strings are not hard-coded in components;
  keep them in one place when an app is translated. Dutch is the default language of the Trombone app family; set
  `<html lang>` to match your copy.
- Say the same thing the same way everywhere (one term per concept).

## Design gallery

Every app keeps a design gallery at `/gallery/` that shows the design system and **every screen and state of the
app** on synthetic data, in five categories: Tokens, Components, Details, Sections, Flows. A new screen or state gets
a gallery page in the same change. Pages use the real views, never copies, and a fixture is made in the gallery and
never sent anywhere. A sample shown among others (`#/all`) does not open dialogs, take focus or scroll the page by
itself. The gallery is not deployed: in a web app it lives in `gallery/`, outside `public/` (the folder that is
deployed), and the dev server mounts it at `/gallery/`; in a Compose app it is in the debug build only.

## Compose

The same rules for a Compose Multiplatform app made with `npm run create -- compose ...`. Each rule above maps to:

| Rule | In Compose |
|---|---|
| Colour roles, never hex | `MaterialTheme.colorScheme.*`. The schemes are `FoxeyLightColors` and `FoxeyDarkColors` in the generated `ui/theme/FoxeyTokens.kt`; no dynamic (wallpaper) colour, so the brand is the same on every device. |
| Status colours | `MaterialTheme.statusColors.due` (and `done`, `overdue`, `stale`, `pending`, `inverse`, `staleNotice`), each a `StatusColor(container, onContainer)` derived from the scheme by the generated `foxeyStatusColors`. Show a status with `StatusChip`: icon, text and colour together. |
| Typography | `MaterialTheme.typography.*`, the stock Material 3 scale with Figtree from `composeResources/font`. No `sp` sizes in screens. Larger text comes from the system font scale; every screen reflows at 200%. |
| Space, size, shape | `FoxeyDimens` (spacing, `Target` 48 dp, `Row` 56 dp, notice paddings) and `FoxeyShapes` (`Card`, `Notice`, `Chip`, `Field`, `Dialog`), generated. Buttons keep the Material 3 pill shape. |
| Compact controls | `FoxeyTheme` provides `LocalControlSizes`: touch sizes by default, `CompactControlSizes` on a window of 840 dp and wider in landscape (`isCompactWindow`): 32 dp controls, 40 dp large ones, Primer's 6 dp button padding. `LocalMinimumInteractiveComponentSize` is 44 dp there, so the touch target stays large. Use `LocalControlSizes.current` for a control's min height and content padding, never `FoxeyDimens.Target` or `Row` directly. Cards and rows (`LinkRow`) keep their size. |
| Theme and motion | `FoxeyTheme` is a `MaterialExpressiveTheme` with `MotionScheme.expressive()`. The host provides `LocalReduceMotion` from the system "remove animations" setting; under it a morph is an instant change. |
| Expressive APIs | `ShortNavigationBar`, `LoadingIndicator` and the other Expressive components need a per-declaration `@OptIn(ExperimentalMaterial3ExpressiveApi::class)`. Recheck on every Material 3 upgrade. |
| Icons | `Icons.Rounded.*` (`Icons.AutoMirrored.Rounded.*` where a mirrored variant exists). Decorative icons get `contentDescription = null`; an icon that carries meaning has a visible label. |
| Logo | `AppMark` draws the generated `ImageVector` (`AppMarks.front` or `side`) in the three `LogoPalette` roles. `AppHeader` (mark and app name) is for full-screen flows only. |
| Notices | `Notice(level, icon, text)`: Info, Caution, Critical, with polite or assertive live regions. |
| Action feedback | `ActionController` with `ActionButton`: idle, pending (`LoadingIndicator`, button disabled), confirmed or saved on this device (Confirm haptic), failed (Reject haptic, inline error). The tick plays as soon as the result arrives, so it also plays when the screen swaps the button out because the action succeeded. Haptics follow `LocalHapticsEnabled`. |
| Settings | `UserSettings` (shared interface), stored by the host: `PreferenceUserSettings` on SharedPreferences on Android, with a separate file for the gallery so it never changes the app's settings. `App` and `DesignGallery` provide it as `LocalUserSettings` and set `LocalHapticsEnabled` from it. Never keep a setting in `remember` or `rememberSaveable` only: it is lost when the page closes or the app restarts. |
| Back | `BackRow` (arrow and visible label) plus `NavigationBackHandler` for system back. Never an icon-only back button. |
| Layout | Main sections sit behind `ShortNavigationBar` with labels always shown; a full-screen page hides the bar. `FlowScaffold` anchors the actions of a flow. `LinkRow` is a card that is one tap target of at least 56 dp. `DetailRow` puts the label above the value. |
| Strings | `composeResources/values/strings.xml` through `stringResource(Res.string.*)`, never inline in screens. |
| Saved state | `rememberSaveable` holds names and ids only, never user data. |
| Gallery | `DesignGallery` in `gallery/`, opened from the debug-only launcher entry "<app> design" (`androidApp/src/debug`). Same five categories and the Dark, Offline and Text size switches as the web galleries. |

The generated files (`FoxeyTokens.kt`, `AppMarks.kt`, the launcher colours and foreground) come from
`design/tokens/tokens.json` and `design/brand/` in the template repository (`npm run build:compose`). Change the tokens
there, not in an app.

## Never

- Hard-coded colours, hex values or px font sizes in app CSS.
- Colour as the only status signal. A dose-style "done" shown before the server confirmed it.
- Icon-only actions outside the app bar. An icon-only back button.
- Buttons that move between steps of one flow.
- A dismissable offline or reduced-mode notice.
- Motion without a reduced-motion fallback.
- Text that clips or truncates at 200%.
- A placeholder or dash for a missing fact.
- Instructional copy ("Do this now") outside an explicitly approved exception.
- A fixed root font size (`html { font-size: 16px }`).
