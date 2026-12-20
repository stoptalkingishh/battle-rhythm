# Parity with openGym / GymMane and self-hosting

This document records the parity work that fits Battle Rhythm's **static,
no-build, offline-first** architecture, the features that do not fit without a
backend or native shell, and how to self-host the result.

## Clean-room and licensing

Battle Rhythm is MIT-licensed. openGym is AGPL-3.0 and GymMane is GPL-3.0
(including its §7(b) attribution term "Based on GymMane by InlitX"). No source
code, images, SVG paths, or other assets from either project were copied or
vendored. Features were reimplemented from scratch in Battle Rhythm's UMD
`window.BR_*` style with `node:test` coverage. See `CONTRIBUTING.md` for the
working rule.

## Implemented parity

| Feature | Where it lives | UI entry point |
|---|---|---|
| CSV workout import (Strong, Hevy, FitNotes, generic) | `js/data/importers.js` | Settings, Tracker → Training Log |
| CSV/JSON custom exercise import | `js/data/importers.js` | Settings, Library → Custom exercises |
| Per-set types: working, warm-up, drop, AMRAP, failure, back-off | `js/data/set-types.js` | Builder planned items and Tracker set rows |
| Per-rep-range personal records | `js/data/pr-records.js` | Progress → Personal records by rep range |
| Sixteen offline calculators (1RM, %1RM, plates, warm-up ramp, volume, RPE/RIR, pace, split time, body fat, BMI, hydration, units, FFMI, Wilks, macro split, protein target) | `js/data/calculators.js` | Header/drawer **Calculators** |
| Body-map tap-to-build | `js/data/body-map-builder.js` | Builder → Body-map builder |
| Rotations and deload planner | `js/data/training-cycles.js` | Builder → Regiments → Rotations & deload planner |
| Deterministic local coach | `js/data/local-coach.js` | Home and Progress → Coach check-in |
| Broader exercise library + movement guides | `js/data/exercise-extras.js` | Library, Builder, body-map matcher |
| Extra locales: Spanish, French, German, Portuguese | `js/data/locale-*.js` | Settings → Preferences → Language |
| PWA install prompt and Web Share | `js/app.js` | Home, Settings, session actions |
| Offline shell, focus mode, plate math, printable lane card | `sw.js`, `js/data/focus-session.js`, `js/data/plate-math.js` | Tracker / PWA shell |
| Freestyle sessions with history/progression prefill | `js/data/freestyle-prefill.js` | Tracker → Freestyle session |
| Advanced Builder item controls (mode, per-side, bodyweight, effort, set type) | `js/data/tracker-schema.js`, `js/data/plan-share.js` | Builder → item controls; Tracker result form |
| Per-set RPE/RIR and cardio result fields | `js/data/set-history.js`, `js/data/data-export.js` | Tracker result form / Progress / export |
| Circuit / interval timer | `js/data/circuit-timer.js` | Tracker → Circuit / interval timer |
| Shareable URL-fragment plan links + offline QR | `js/data/plan-share.js`, `js/data/qr-code.js` | Builder → Share plan link / QR |
| Preferences (unit, 1RM formula, effort scale, week start, dark/light/system theme, 8 accent colors) | `js/app.js` (`br_settings`), `css/styles.css` | Settings → Preferences |
| UI localization (en/es/fr/de/pt) | `js/data/locale-*.js`, `js/data/i18n.js` | Language selector / static `data-i18n` chrome |
| Mobile-first Today dashboard (week strip, streak, today's routine, Start workout / Do again, This Week volume/sets/PRs/days ring, routine carousel, bottom nav + Start FAB) | `js/data/activity-insights.js`, `js/app.js` | Home → Today hub and Routines |
| Mobile-first navigation shell (single app bar, hamburger page drawer with purpose lines/tools, bottom bar Home · Plan · Start · Progress · Library, clear page headers, collapsed Tracker tools/log, Plan tools, Library filters) | `index.html`, `js/app.js`, `css/styles.css` | Header menu button / bottom tab bar; all views |
| Phase 1 usability fixes (44px-class phone controls, labelled weigh-in/goal fields with validation, weekly plan near Today with Edit schedule + empty Start/Plan actions, Language in Settings, inert/focus-trapped/restoring modals) | `index.html`, `js/app.js`, `css/styles.css` | Home, Settings, Tracker/Plan dialogs |
| Phase 2 training experience (dedicated read-only workout preview, shared searchable/categorized session picker for Start + weekly scheduling, descriptive preset titles with Workout N metadata, routine/session search and category filters) | `js/data/session-picker.js`, `js/app.js`, `index.html`, `css/styles.css` | Plan/Home cards, Start launcher, weekly schedule, read-only preview modal |
| Phase 3 analytics IA (Progress tabs Overview / Strength / Endurance / Readiness, first-run and per-panel contextual empty states, weekly/monthly summary, endurance history from logged cardio fields, read-only AFT history) | `index.html`, `js/app.js`, `css/styles.css` | Progress |
| Phase 4 reliability/accessibility checks (responsive sweep 320-1440px, keyboard/arrow picker navigation, nested modal focus restoration, reduced motion, performance baseline test) | `tests/e2e/phase2-4.e2e.mjs`, `tests/session-picker.test.js`, `css/styles.css` | Automated regression suite |
| Quick Start workout picker with focus mode, last-time prefills and live New PR callout | `js/data/pr-records.js`, `js/data/set-history.js` | Today hub, routine cards, bottom nav Start FAB |
| Year-in-review recap with milestone badges | `js/data/activity-insights.js` | Progress → Year in review |
| Structural-balance ratios between major lifts and weakest-link callout | `js/data/structural-balance.js` | Progress → Structural balance |
| SVG plates for the 24 field-library extras | `assets/plates/svg/fx*.svg`, `js/data/exercise-extras.js` | Library / exercise guide modal |
| UX audit hardening (hash routing with history Back/Forward, inline AFT validation, solid non-animated modals, tablet-safe drawer close, single select chevrons, grouped equipment filter, symmetric body-map regions, wrapped mobile sub-navs, copy/content deduplication, notification grouping) | `js/app.js`, `index.html`, `css/styles.css`, `js/data/body-map-builder.js`, `js/data/locale-*.js` | All views; regressions in `tests/e2e/ux-audit-fixes.e2e.mjs` |

CSV workouts materialize as ordinary completed tracker entries with synthetic
snapshots, so Progress, PR records, heatmap, recovery, export, and Drive sync all
reuse the existing storage schema. Importing the same workout file twice skips
already-present entries; custom exercise imports skip names that already exist.

Set rows keep the legacy `warmup` boolean and add an optional `type` field
(`normal`, `warmup`, `drop`, `amrap`, `failure`, `backoff`) plus optional
per-set `rpe`/`rir`. Cardio items log duration, distance, and speed. The 24
field-library extras carry their own committed SVG plates and movement guides.
Plan links encode custom sessions/regiments only (built-in presets are already
on every device) in a URL fragment; QR rendering uses a bundled MIT-licensed
encoder documented in `docs/THIRD-PARTY.md`. Localization covers static
interface chrome, forms/dialogs, and primary dynamic controls/statuses;
doctrine quotations, exercise/preset names and generated training content
remain in their source language. Warm-up sets count
as performed sets but are excluded from working volume, 1RM/PRs and recovery.
Legacy logs and exports remain readable.

The local coach is a deterministic rules engine (consistency, volume jumps,
plateaus, deload timing, body-weight trend, broad muscle-group balance). It uses
only local history and body-weight records, has no network or account
dependency, and is not medical advice.

## Architecture-limited features (not implemented)

These features from the reference platforms need architecture Battle Rhythm
deliberately does not have. They are documented rather than faked:

- **True server authentication, passkeys/WebAuthn verification, multi-user
  accounts, and server-enforced sharing.** Battle Rhythm is a static site;
  Google Drive backup is opt-in per user and there is no server-side identity or
  authorization authority. Client-side-only auth would be security theatre.
- **Server-side AI coaching or generated plans.** The in-app coach is local and
  rules-based. Any cloud model would require shipping API keys or running a
  backend; neither belongs in a static offline app.
- **Native Health platform integrations (Health Connect / Apple HealthKit),
  NFC, home-screen widgets, and Wear OS apps.** These need native app shells
  and permissions outside the browser/PWA model.
- **Real-time collaborative editing.** Shared plans are snapshots imported into
  each device's local storage, not a live document (see `docs/sharing.md`).

## Self-hosting

Battle Rhythm has no build step and zero npm dependencies. A clone is a
deployable static site.

### GitHub Pages

Push to a repository and serve the repository root from GitHub Pages (or use the
provided `.github/workflows/ci.yml` deploy job). `index.html`, `sw.js`,
`manifest.webmanifest`, `css/`, `js/`, and `assets/` must be published together.
`docs/`, `research/`, `tests/`, `scripts/`, and `blender/` are source-only
material and are not needed at runtime.

Optional Google Drive backup is configured through `js/config.js` or the deploy
workflow's `BR_GOOGLE_CLIENT_ID` / `BR_DRIVE_TOKEN_PROXY` values. Without them
the app deploys and runs fully offline in guest mode with all workout features
available.

### Any static host or local machine

Serve the repository root with any static file server, for example:

```bash
python3 -m http.server 8123
# open http://localhost:8123
```

Serve over HTTPS for service-worker/offline and install support (localhost is
treated as secure by browsers). The service worker is skipped on loopback unless
you add `?sw=1` to the URL, so local testing does not race a stale cache. On a
real host, open the site once online to let `sw.js` precache the shell; after
that the app opens offline.

### Updating a hosted copy

After changing anything under `js/`, `css/`, or `assets/`, bump the cache-buster
and then update the service-worker cache version to match:

```bash
npm run bump:bust
# update CACHE_VERSION in sw.js and every ?v=battle-rhythm-N in its PRECACHE list
npm run check:bust
npm test
npm run check
npm run test:e2e
```

The `tests/service-worker.test.js` guard fails if `index.html` and `sw.js`
disagree on the version or if any local script/link is missing from `PRECACHE`.

### Installing and sharing

- Browsers that support installation fire `beforeinstallprompt`; Battle Rhythm
  captures it and reveals **Install app** on Home and in Settings. Other browsers
  can use their menu's "Install app / Add to Home Screen" action.
- Session **Share** actions use the Web Share API when available and fall back
  to a copyable text dialog with no network request.
