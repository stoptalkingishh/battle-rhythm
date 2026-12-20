# Battle Rhythm

### Plan with purpose. Train with a rhythm.

Battle Rhythm brings workout planning, training logs, and progress tracking together in one place. Built for Soldiers, H2F instructors, and unit leaders, it makes it easier to turn a plan into today's training.

**[Open Battle Rhythm](https://stoptalkingishh.github.io/battle-rhythm/)** · [Explore features](#features) · [Run locally](#run-locally--self-host)

![Battle Rhythm Today dashboard showing the weekly overview and workout launcher](docs/images/dashboard.jpg)

## Your training, from plan to progress

**Start with a plan.** Choose from 32 built-in sessions and 10 training programs, or build a session around your own exercises, equipment, and goals. Assign workouts to your week and adjust when plans change.

**Train and log.** Open a workout in focus mode, record sets and cardio results, use rest and interval timers, and pick up where you left off. Previous values and progression suggestions help guide your next session.

**See the bigger picture.** Follow your training activity, personal records, strength trends, endurance history, and recorded AFT results in one place.

**Take it with you.** Use the installable web app on your phone or desktop. Core training tools work offline after the app has been cached. Your data is stored in your browser, with optional Google Drive backup when configured.

## Find the right movement

Search a library of 267 exercises and activities by training focus, equipment, or AFT event. Open movement guides for form cues, programming, and safety notes, or add your own exercises.

![Battle Rhythm exercise library showing search, filters, and exercise cards](docs/images/library.jpg)

## Get started

1. [Open the app](https://stoptalkingishh.github.io/battle-rhythm/) and choose a built-in routine, or create your own in **Plan**.
2. Schedule it for your week or select **Start workout** to begin.
3. Log your training and visit **Progress** to review your history.

Battle Rhythm is an unofficial H2F-inspired training tool. It is not an official Department of the Army product or medical advice. Follow current unit policy and your individual profile.

---

## Features

- **Mobile-first interface** — phones get a single compact app bar with a **hamburger menu** opening a page drawer (each page shows a one-line purpose plus Calculators, Settings, and Install shortcuts), a **Today** dashboard (week strip, streak pill, today's routine, Start workout / Do again CTA, This Week volume/sets/PRs/days ring), one-tap routine cards, and a bottom tab bar around a center Start FAB (**Home · Plan · Start · Progress · Library**). Every page has a clear eyebrow/title/purpose header; secondary controls collapse cleanly (Home sessions, Tracker Session tools and Training Log, Plan tools, mobile Library filters). Train & Log puts the active session and focus mode first. Desktop keeps one slim header with horizontal page tabs and utility buttons. Phase 1 usability fixes add 44px-class touch targets on phones, labelled weigh-in/goal fields with visible validation feedback, explicit weekly-schedule links and separate empty-state Start/Plan actions, language selection in Settings, and modal isolation/focus trap/Escape/focus restoration across dialogs. The visual system supports dark/light/system appearance and eight accent colors.
- **Exercise Library** — 243 exercises and activities from FM 7-22 / ATP 7-22.02 across all six H2F components, each with a component tag, form cues, programming, safety notes, AFT-event mapping, and doctrine citation, plus **24 field-library extras** (goblet squat, RDL, carries, accessories) with movement guides and their own committed SVG technical plates. Every doctrine exercise has a visual plate: an AI-generated anatomy illustration where approved, otherwise a generated SVG technical card.
- **Session Builder** — compose a training session using the doctrinal **preparation → activity → recovery** structure; add exercises and drills, set sets/reps/rest, target RPE and focus component, and pair adjacent exercises into **supersets**. Exercise items expose logging mode (reps, timed, cardio), per-side and bodyweight toggles, planned effort, and set type; preview any exercise or drill in a guide modal before adding it.
- **Built-in workouts** — 32 complete, locked preset sessions: the original 20 H2F/FT sessions, plus maximal-strength and strength-endurance blocks, progressive ruck marches, selection test rehearsals, and school-preparation sessions for Ranger/RASP, Airborne/Air Assault/Pathfinder, mountain/cold-weather, and jungle/hot-weather courses. Every session has prep, prescribed activity (sets, reps, rest, load, effort, per-side/superset flags), recovery, and goal/scaling/alternate/safety notes grounded in `research/army-school-prep-references.md`. Presets refresh in place when their content version advances without touching custom sessions, duplicates, regiments, or tracker logs. The UI shows the descriptive title first (for example **Upper Body Strength**) with **Workout 1** as secondary metadata while storage names and IDs stay canonical. **View** opens a dedicated read-only preview with readable notes, every phase, clickable exercise guides, and Start / Schedule / Duplicate & edit / Copy / Share actions — locked presets never open the disabled editor. **Schedule** keeps the previewed workout fixed, asks which weekday to place it on, shows the existing assignment before replacing it, and can clear an occupied day to a rest day.
- **Training Programs** — 10 goal-driven multi-week plans, including Foundation Strength & Conditioning, AFT / 2-Mile Run Prep, Speed & Anaerobic Development, Reconditioning & Profile-Aware Week, Maximal Strength & Durability, and Army school preparation blocks for selection foundations, Ranger/RASP, Airborne/Air Assault/Pathfinder, mountain/cold-weather, and jungle/hot-weather courses, plus standalone extras. Open a program to review each week, load one week into the Home weekly plan, or add all weeks to Regiments; adding is idempotent and preserves your edits.
- **Regiments** — group saved sessions across the training week and tag a periodization phase (base / build / peak / recovery).
- **Rotations & deload planner** — pick saved sessions, set the week count and deload cadence (including optional weekends/taper), and materialize ordinary week regiments. Deload weeks copy the movements at about half the working sets and lower RPE.
- **Body-map builder** — tap front/back muscle regions to find matching exercises, then build a session draft from the matches.
- **Tracker** — check off exercises, mark sessions complete, review your training log, and see a **live session summary** (sets / reps / volume) as you log results. The Today hub, routine cards, and bottom FAB open a **Start a workout** launcher with a shared searchable, categorized session picker (All / Built-in / My sessions / training focus, keyboard arrow navigation, duration/tag/item search) and jump straight into focus-mode logging, pre-filled from last-time values and progression; saving a heavier working set fires a **New PR** callout. Strength results are logged **per set** with a set type (working, warm-up, drop, AMRAP, failure, back-off), optional per-set RPE/RIR, and cardio fields (duration/distance/speed). Warm-up sets stay out of volume, 1RM and progression, while other set types count as training work. When you open an empty strength result, it's **pre-filled to your next working weight** from the automatic progression (down to the planned set count).
- **Freestyle sessions** — start an unscheduled session in the Tracker, pick exercises on the fly, and have each result row prefilled from your last logged values and progression rules (`freestyle-prefill.js`).
- **Circuit / interval timer** — a work/rest round timer in the Tracker that loads the active circuit session's rounds/work/rest, with start, pause, skip-phase and reset controls.
- **Shareable plan links & QR** — Builder's **Share plan link / QR** encodes custom sessions and regiments into a no-server URL fragment (`#plan=...`), renders an offline SVG QR code when the link fits, and imports a shared link when opened.
- **Focus mode** — run a tracked session one exercise at a time with a progress bar, previous/next controls, last-time numbers, the same result form and inline rest/set timers. The underlying tracker entry is unchanged, so you can switch between focus and the full checklist at any point.
- **Plate & warm-up math** — a Tracker helper that shows plates per side for lb/kg bars (including the 60 lb MDL hex bar), honours an edited plate inventory, reports the closest loadable weight when the tree has gaps, and builds a 25% / 40% / 50% warm-up ramp.
- **Printable lane card** — print a session (planned or tracked) as a clean check-off card for the lane, with phases, targets, logged actuals, notes and the safety line; navigation and forms are hidden by print styles.
- **Offline / installable (PWA)** — `manifest.webmanifest` and a service worker (`sw.js`) precache the app shell and runtime-cache same-origin plates, so the app opens and runs without a network connection. Google Drive calls stay network-only. When the browser offers install, Home and Settings show an **Install app** button. On loopback the worker is skipped unless the URL carries `?sw=1`.
- **Share** — session actions and Settings use the Web Share API where supported, with a copy-to-clipboard dialog fallback.
- **Screen stays awake** — starting the stopwatch requests the Screen Wake Lock, so the display doesn't sleep mid-session; it's released when you reset the stopwatch.
- **Body weight** — log daily weigh-ins on the Home tab with a trend chart, a goal line, and gain/loss colored by whether it moves toward your goal.
- **Weekly plan & reschedule** — assign a saved session to each weekday on the Home tab and move a session to another day without touching the rest of the week. Each day uses the same searchable picker via a compact summary button (including **No session / rest day**), and the Today week strip follows the **week starts on** preference (Monday or Sunday). Routine cards and the Plan session list include search and category filters.
- **Custom exercises** — add your own movements from the Library (they join the searchable grid and can be added to sessions), plus a missed-session reminder on the Home tab.
- **Copy to Notes** — generate a clean text summary of any exercise, session, or regiment and copy it straight into your notes app (Apple Notes, Google Keep, etc.).
- **Doctrine tab** — the Army Fitness Test (AFT) five events, session structure, drills, load/HR zones, periodization, weekly splits, sample templates, training strategies, safety & compliance, and all sources.
- **Personal AFT history** — record dated event results and personal notes in your own Drive-synced data. These records are not official scores or medical readiness determinations.
- **Progress** — organized into **Overview / Strength / Endurance / Readiness** tabs with contextual empty states and a first-run Start card instead of blank analytics: Overview has weekly/monthly activity, coach check-in, year recap with milestones, and the 12-month heatmap; Strength has the per-exercise estimated 1RM chart (Epley/Brzycki/Lombardi), rep/set history, **per-rep-range personal records** (1, 2-3, 4-6, 7-10, 11-15, 16+), and **structural-balance ratios** between major lifts; Endurance lists logged cardio/ruck duration, distance, and speed; Readiness shows the **body-readiness panel**, recorded AFT history, and block analytics. Completed sessions count in activity history on both Home and Progress even when they contain only timed/cardio or distance-only results; working-set/set/volume totals count only rep-based working sets, so timed cardio does not inflate strength totals. Endurance lists only completed endurance/cardio items (timed strength/mobility and incomplete sessions are excluded), and per-set distance values are never converted into invented minutes. Progress tabs follow the ARIA tab pattern with linked panels and arrow/Home/End keyboard navigation. Exercise cards also show the muscle groups each lift targets.
- **Set types & smart volume** — log each set as working, warm-up, drop, AMRAP, failure, or back-off. Warm-up sets count as performed sets but stay out of working volume, 1RM, PRs, and recovery; all other types count as real training work.
- **Calculators** — sixteen offline calculators opened from the header/drawer: 1RM estimator, percent of 1RM, plate loader, warm-up ramp, volume/tonnage, RPE/RIR converter, run pace, goal split time, Army body-fat tape estimate, BMI, daily hydration, unit conversion, FFMI, Wilks score, macro split, and protein target.
- **Import history & exercises** — import a workout CSV (Strong, Hevy, FitNotes, or generic Date/Exercise/Weight/Reps) from Settings or the Tracker as completed tracker entries; duplicate workouts are skipped. Import custom exercises from CSV or JSON from Settings or the Library.
- **Extra languages** — the language selector includes English, Spanish, French, German, and Portuguese catalogs. Static interface chrome, navigation, forms, dialogs, and primary dynamic controls/statuses are localized (with per-key English fallback); doctrine quotations, exercise/session names and generated coaching/training data remain in their source language.
- **Preferences** — Settings saves preferred weight unit (used by plate math and body-weight logging), 1RM formula (used by Progress and the 1RM calculator), effort tracking display (RPE and RIR, RPE only, RIR only, or off), week start (Monday or Sunday, used by the Today week strip and week stats), appearance (dark, light, or match system), accent color (gold, blue, green, red, purple, teal, orange, pink), and language (English, Spanish, French, German, Portuguese). Stored in `br_settings` / `br_locale` and included in JSON export.
- **Accessible & responsive** — tested at 320/390/768/1024/1440px with no page-level horizontal overflow, 44px-class phone controls, labelled weigh-in/weekday controls and inline validation, reduced-motion support, inert/focus-trapped/Escapable modals with focus restoration, hash-addressable views with browser Back/Forward, and no console errors on tested paths. Dialogs use solid surfaces with no opacity bleed-through, mobile sub-navs wrap instead of clipping, and selects show one custom chevron.

## Current doctrine

The AFT (**Army Fitness Test**) replaced the historic Army Combat Fitness Test on **1 June 2025** per Army Directive 2025-06. It has **five events** — MDL, HRP, SDC, PLK, 2MR — the Standing Power Throw is not a current AFT event. The Combat Field Test (CFT) is in its initial implementation period for designated combat specialties under AD 2026-07; consult current Army policy for applicability and standards.

## Google Drive backup

Sessions, regiments, tracker logs, and tag groups can be backed up to your own Google Drive (same mechanism as the `openquiz` app). With the keys below configured, the Settings modal gains a **Google Drive backup** section:

- **Continue with Google** signs you in via Google Identity Services (scope limited to `drive.file` — only files this app creates).
- Data is stored as JSON files in a per-user **"Battle Rhythm"** folder: `sessions.json`, `regiments.json`, `tracker.json`, `groups.json`.

### Storage & sync (source of truth, offline-first)

`localStorage` is the **fast device-local cache and the source the UI renders from**; Drive is the **durable sync target**. Records are never silently lost:

- **Guest mode (no keys / not signed in):** fully offline, everything lives in `localStorage`, no sign-in UI — identical behaviour to before. Nothing is written to Drive.
- **Signed in — durable writes:** every save appends a pending op to a small, append-only **outbox** (persisted in `localStorage` under `brsync_outbox`) and schedules a debounced flush. An op is only removed after Drive **confirms** the upload *and* returns the file's new `modifiedTime`; a failed or offline write stays queued with its attempt count bumped and is retried on the next save, the next `online` event, or a manual **Sync now** in Settings.
- **No silent overwrite — reconcile first:** before it overwrites a collection, the cloud layer reads the current Drive `modifiedTime`. If it differs from the last modifiedTime this device wrote, the remote collection is **merged into local** (Drive wins id collisions; local-only rows are kept) before anything is pushed, so a collection changed from another device/browser is reconciled rather than clobbered.
- **Healthy conflict/`modifiedTime` plumbing:** `js/drive.js` reads and writes expose `modifiedTime`; the cloud layer records the last verified base modifiedTime per file (`brsync_mtime_*`) so it can detect a changed remote.
- **Bootstrap restore:** if `localStorage` is cleared or empty but Drive has records, sign-in pulls Drive into local (local-only reconciliation keeps both). Sign-out keeps the outbox device-local so queued changes flush on the next sign-in.
- Sign-in uses the OAuth 2.0 **Authorization Code flow with PKCE** and `access_type=offline`, so Google issues a refresh token. Sync therefore survives the ~1 hour access token and the browser's Google session cookie. This is a public client with no server, so there is **no client secret**; PKCE supplies that protection.

Sync state is surfaced in the Settings → *Google Drive backup* section: `syncing`, `pending` (N offline changes queued, + a Sync now button), `ready` (synced), `guest`, and `off`.

To enable it:

1. In the [Google Cloud Console](https://console.cloud.google.com), create/select a project, enable the **Google Drive API**.
2. Create an **OAuth 2.0 Client ID** of type *Web application*, then add:
   - this site's origin (e.g. `https://stoptalkingishh.github.io`) under **Authorized JavaScript origins**;
   - this page's full URL (e.g. `https://stoptalkingishh.github.io/battle-rhythm/`) under **Authorized redirect URIs**. The PKCE flow redirects back to this exact URL, so a missing redirect URI fails at sign-in with `redirect_uri_mismatch`.
3. Create an **API key** (restricted to the Drive API and your site's referrer).
4. Add both as repository secrets — `BR_GOOGLE_CLIENT_ID` and `BR_GOOGLE_API_KEY` (Settings → Secrets and variables → Actions). The deploy job runs `scripts/write-config.mjs` to generate `js/config.js` in the published artifact, so the values never enter git history and `scripts/check-config.mjs` keeps its guarantee that the tracked file stays empty.

Both values are public browser-side identifiers, readable by anyone who views the deployed page source — the normal pattern for a browser-only OAuth client, and the same approach the `openquiz` sibling takes with `NEXT_PUBLIC_GOOGLE_*`. Without the secrets the site still deploys and runs fully offline; only the Drive button is hidden.

## Repository layout

```text
index.html                        App shell, nav, modals; cache-busted script tags
manifest.webmanifest              PWA metadata (standalone, icons, theme)
sw.js                             Offline shell: precache app shell, runtime-cache plates
css/styles.css                    All styles (including print lane-card layout)
js/app.js                         Views, state, localStorage, builder/tracker logic
js/data/plate-math.js             Pure per-side plate loading + warm-up ramp maths
js/data/focus-session.js          Pure focus-runner step order/progress
js/data/circuit-timer.js          Pure work/rest interval plan + state lookup
js/data/qr-code.js                Offline MIT-licensed QR encoder (UMD bundle)
js/data/freestyle-prefill.js      Freestyle last-time/progression prefill
js/data/set-types.js              Working/warm-up/drop/AMRAP/failure/back-off set policy
js/data/pr-records.js             Per-rep-range PR aggregation + live new-record check
js/data/session-picker.js         Shared session search/category filter + display-title helper
js/data/activity-insights.js      Week summary, streaks, year recap and milestones
js/data/structural-balance.js     Major-lift ratio comparisons and weakest link
js/data/importers.js              CSV/JSON workout-history and custom-exercise import
js/data/calculators.js            Sixteen declarative offline calculators
js/data/body-map-builder.js       Tap-to-select muscle regions + matching exercises
js/data/training-cycles.js        Rotation weeks + deload session copies
js/data/local-coach.js            Deterministic local coaching rules
js/data/exercise-extras.js        Field-library exercises + movement guides
js/data/locale-*.js               English/Spanish/French/German/Portuguese catalogs
docs/parity-and-self-hosting.md   Parity matrix, architecture limits, self-hosting
docs/THIRD-PARTY.md               License notices for bundled QR encoder derivative
scripts/generate-extra-plates.mjs Generates field-library SVG plates
js/config.js                      Google client ID + API key (committed empty; written at deploy time)
js/drive.js                       OAuth Authorization Code + PKCE auth, Drive v3 storage layer (reads/writes expose modifiedTime)
js/cloud.js                       Hybrid sync: durable outbox, retry/online replay, reconcile-before-overwrite
js/sync-core.js                   Pure merge/outbox/reconcile logic (window.BRSync); unit-tested in Node
js/exercise-coach.js              Inline muscle-map coach figure renderer
js/run-visual.js                  Run-track visualization for run events
js/data/exercises.js              80 exercise schema entries
js/data/exercises-atp.js          163 exercise schema entries from ATP 7-22.02
js/data/doctrine.js               Doctrine content (components, drills, AFT, programming)
js/data/movement-guides.js        Coach-figure pose/pattern definitions
js/data/muscle-maps.js            Muscle map geometry used by the coach figure
js/data/workout-cards.js          Generated 80-entry card manifest (do not hand-edit)
js/data/aft-standards.js          AFT standards tables
assets/plates/ai/*.webp           Approved AI anatomy plates (60 registered)
assets/plates/ai/registry.js      Browser registry for approved AI plates
assets/plates/svg/*.svg           Generated SVG fallback cards for every exercise
assets/plates/atp/*.webp          Official public-domain ATP 7-22.02 figures
assets/plates/ai-image-prompts.json  Master prompt store (80 prompts, source of truth)
assets/plates/workout-cards.json  Manifest for card generation + plate intake
scripts/generate-workout-cards.mjs  Regenerates SVG cards + js/data/workout-cards.js
scripts/import-ai-plates.mjs      Local AI-plate import/validation tool
scripts/write-config.mjs          Deploy-time writer for js/config.js (Google credentials)
scripts/extract-atp-figures.py    Extracts public-domain figures from the ATP PDF
scripts/generate-atp-exercises.py Regenerates js/data/exercises-atp.js
blender/                          Source-only MakeHuman/Blender render pipeline (kept for reference)
research/                         Web-reference research docs behind the exercise data
```

## Visual plates

An exercise's visual is resolved in this order, first match wins (`workoutCard()` in `js/exercise-coach.js`):

1. **Official figure** (`assets/plates/atp/*.webp`) — figures extracted from ATP 7-22.02, mapped per exercise in `js/data/atp-figures.js`. Public domain, and preferred over generated art because it is the authoritative depiction.
2. **SVG card** (`assets/plates/svg/*.svg`) — generated technical cards, one per exercise, so no tile is ever empty.
3. **AI plate** (`assets/plates/ai/*.webp`) — original AI-generated anatomy illustrations, registered in `registry.js` (`window.BR_AI_PLATES`) with per-image provenance (generator, provider, date, prompt ID, license assertion).

Because official figures outrank AI plates, the two counts are different numbers and both matter:

| tier | core exercises | note |
|---|---|---|
| official ATP figure | 28 | wins outright |
| AI plate | 37 | the tier actually displayed for these |
| SVG card | 15 | the 10 AFT events and 5 stability/recovery drills |

`BR_AI_PLATES` registers 60 plates, but only 37 are ever displayed — for 23 of them an official figure takes precedence. The remaining 23 are still shipped, and remain the fallback if an official figure is ever unavailable.

Where an exercise has no official figure and no AI plate, the guide modal falls back to the inline coach figure (a generated three-frame movement sequence from `js/data/movement-guides.js`). The library tiles always show a compact card; the plate renders inside the guide modal. See `assets/plates/README.md` and `assets/plates/AI-ASSET-INTAKE.md` for the plate pipeline and intake workflow.

## Third-party assets

The licence position for the bundled imagery is genuinely **mixed**, so it is recorded rather than summarised:

- `assets/plates/atp/` — 254 figures extracted from **ATP 7-22.02**, an official US Army publication in the **public domain**. See [`assets/plates/ATTRIBUTION.md`](assets/plates/ATTRIBUTION.md) for the extraction provenance.
- `assets/plates/ai/` — 60 original AI-generated anatomy illustrations. Each carries per-image provenance (generator, provider, date, prompt id, licence assertion) in `assets/plates/ai/registry.js`, and each was reviewed on intake. See [`assets/plates/AI-ASSET-INTAKE.md`](assets/plates/AI-ASSET-INTAKE.md).
- `assets/plates/svg/` — 80 **original** doctrine SVG technical cards generated by `scripts/generate-workout-cards.mjs`, plus 24 original field-library plates generated by `scripts/generate-extra-plates.mjs`. No third-party source.
- `js/data/qr-code.js` — offline QR encoder derived from Kazuhiko Arase's MIT-licensed **QRCode for JavaScript** (see [`docs/THIRD-PARTY.md`](docs/THIRD-PARTY.md)); bundled into one no-build UMD file.

No openGym source, images or SVG paths are vendored. Parts of the app's behaviour were adopted from openGym (AGPL-3.0) by **clean-room reimplementation** — logic was reimplemented from scratch in this codebase and each ported module is a pure-logic UMD file with its own test. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the rule.

Code is MIT licensed (see [`LICENSE`](LICENSE)). The imagery above carries its own terms as described in the linked files.

## Development workflow

The [website audit handoff](docs/website-audit-handoff.md) records the original findings and acceptance criteria. The [implementation summary](docs/website-audit-implementation.md) records the changes, automated verification, and remaining manual checks.

- **Cache busting:** every script/link tag in `index.html` carries `?v=battle-rhythm-N`. Bump N on any change so GitHub Pages serves fresh assets — and bump it on **every** tag in the same commit, not just the file you touched. Mismatched versions let a warm browser cache pair a new `js/app.js` with an old `js/sync-core.js`, which fails at runtime rather than at build time. `node scripts/check-cache-buster.mjs` (run in CI) fails the build if the versions disagree.
- **Tests:** pure logic lives in dependency-free modules (no browser globals) and is unit-tested with Node's built-in `node:test` — no installs, no build step. Coverage spans the sync queue/merge/reconcile math in `js/sync-core.js`, 1RM estimation, the activity heatmap, body-weight tracking, supersets, plan sharing, notifications, the screen wake lock, and a DOM-shimmed timer test. `tests/data-integrity.test.js` additionally checks cross-references in the data blobs (unique ids, no collisions between the two exercise libraries, valid components, no dangling plate or figure references):

  ```bash
  npm test          # runs every tests/*.test.js with Node's test runner
  npm run check     # node --check over every file in js/ and tests/
  ```
- **Exercise data:** edit `js/data/exercises.js`, `js/data/movement-guides.js`, and add a manifest entry to `assets/plates/workout-cards.json`, then regenerate the SVG cards and `js/data/workout-cards.js`:

  ```bash
  node scripts/generate-workout-cards.mjs
  ```

- **AI plates:** generate images from `assets/plates/REMAINING-PROMPTS.md`, save as `<id>.webp` under `assets/plates/ai/`, and run `node scripts/import-ai-plates.mjs` (see `AI-ASSET-INTAKE.md`).

## Run locally / self-host

```bash
python3 -m http.server 8123
# open http://localhost:8123
```

Battle Rhythm is a static site with no build step: clone the repo and serve the
root from GitHub Pages or any static host. See
[`docs/parity-and-self-hosting.md`](docs/parity-and-self-hosting.md) for the
parity matrix, architecture-limited features, and deployment/cache-version
steps.

## Disclaimer

This is an unofficial product and **not** an official Department of the Army publication. It is not medical advice. Soldiers should train per their current profile (DA Form 3349 / DD Form 689) and unit policy; leaders apply risk management per ATP 5-19.

## Sources

- FM 7-22, Holistic Health and Fitness (2020, INC C2 2025)
- ATP 7-22.01 / ATP 7-22.02
- Army Directive 2025-06 (AFT) and AD 2026-07 (CFT)
- TB MED 507 / 508, AR 350-1, AR 40-501, AR 600-9, AR 40-5, ATP 5-19, AR 385-10
