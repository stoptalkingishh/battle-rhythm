# Battle Rhythm — Website Audit & Development Handoff

This handoff records the original audit. See the [implementation summary](website-audit-implementation.md) for changes and verification.

- **Audit date:** December 20, 2026
- **Preview:** http://localhost:8123/index.html#home
- **Application:** Battle Rhythm — H2F Workout Planning & Tracking
- **Observed asset version:** `battle-rhythm-59`
- **Status at the time of the audit:** Live preview reachable in the browser. No source changes made during this audit.

## 1. Purpose and developer instructions

Continue improving Battle Rhythm, an unofficial Army Holistic Health and Fitness (H2F) workout planning and tracking application. This handoff captures the live website review and converts it into an actionable development backlog.

**Primary objective:** Make the existing functionality easier to discover, faster to operate, more accessible, and more reliable, particularly on phones during PT. Preserve the current data, military-inspired dark/gold design, offline-first approach, and existing training content. Do not rebuild the entire application or duplicate functionality already implemented.

Before editing:
1. Locate the actual repository and static-server document root. The preview was accessible from the browser, but the audit chat's filesystem did not contain the application source and its shell could not reach port 8123.
2. Read project-level instructions, README, current git status, and existing tests. Avoid overwriting unrelated work.
3. Inspect current implementation of each proposed change before coding. Distinguish missing functionality from existing features that need refinement.
4. Make incremental, reviewable changes. Verify each phase against the preview and existing user data/schema. Do not deploy or commit/push unless authorized by the user or established project workflow.

## 2. Current state and audit scope

The live app includes:
- Dashboard with Today's Routine, streak status, weekly strip and metrics.
- 32 built-in workout sessions and 10 programs.
- Planning tabs: My Sessions, Programs, Regiments & rotations, Body map.
- Exercise Library with 267 exercises, text search, filters, movement guides, custom exercises.
- Workout launcher with date and session selector.
- Progress: Coach check-in, Year in review, Rep & set history, Personal records by rep range, Structural balance, Block analytics, Activity (last 12 months), Body readiness.
- Menu: Home, Plan, Train & Log, Progress, Library, Doctrine, Calculators, Settings.
- Preferences for units, 1RM formula, effort tracking, week start, appearance, accent color.
- Google Drive backup, JSON export and import are advertised in Settings.
- Mobile bottom navigation: Home, Plan, Start, Progress, Library.
- Unofficial-product disclaimer and links to military publications.

### Testing performed

| Check | Result |
|---|---|
| Preview initial load | Passed |
| Navigation between Home, Plan, Progress, Library | Passed |
| Built-in workout detail | Opened successfully |
| Workout launcher and cancellation | Passed |
| Library search for "ruck" | Returned one matching exercise |
| Settings dialog | Opened successfully |
| Default viewport | 760 × 948 inspected |
| Phone viewport | 390 × 844 inspected; no document-level horizontal overflow on Home |
| Console error/warning check | None observed during tested interactions |
| Full workout save, offline persistence, Google Drive synchronization | Not tested end-to-end |
| Accessibility and performance benchmark | Not tested exhaustively |

No workout data, preferences, or source files were intentionally modified. The viewport was restored and preview returned to Home. Findings are live-review observations, not a complete code audit.

### Subjective design ratings

| Area | Score |
|---|---:|
| Overall | 7.5/10 |
| Visual identity | 8/10 |
| Available features | 9/10 |
| Mobile experience | 7/10 |
| Navigation | 7/10 |
| Ease of use | 6/10 |
| Accessibility | 6/10 |

These are qualitative ratings, not automated test scores.

## 3. Prioritized findings

| ID | Priority | Finding | Proposed remediation |
|---|---|---|---|
| BR-01 | High | Several Home buttons are only 28 CSS px tall; primary Start is 36px. This creates touch friction in a gym or outdoor environment. | Target 44–48px for primary mobile controls, with sufficient spacing and visible focus. |
| BR-02 | Medium | Viewing built-in sessions exposes a long, disabled editing form, including fields irrelevant to a quick workout preview. | Separate readable workout details from session editing. |
| BR-03 | Medium | Workout-launch modal uses a native dropdown listing 32 sessions. Weekly scheduling repeats similarly large dropdowns for all seven days. | Shared searchable, categorized session picker with keyboard support and a manageable list. |
| BR-04 | Medium | Weekly scheduling appears after a long routine carousel; important daily actions require more scrolling. | Bring the active weekly plan and today's assignment closer to the top. |
| BR-05 | Medium | Home weigh-in date, weight, note, and goal controls lacked associated accessible labels in inspection; weekday selectors were also not clearly labeled in the accessibility tree. | Use programmatic labels, clear error feedback, explicit units and descriptive control names. |
| BR-06 | Medium | Language selector is inside Weekly Plan rather than Preferences. | Move to Settings > Preferences and preserve localization state. |
| BR-07 | Medium | While Start Workout modal is open, background controls remain exposed in the accessibility snapshot; duplicate Cancel controls caused ambiguous lookup. | Verify modal isolation, focus trap, Escape handling, scroll lock and focus restoration; make background inert when open. |
| BR-08 | Low | Progress is a long list of empty analytics sections for new users. | Show helpful contextual empty states and group analytics into tabs. |
| BR-09 | Low | Tracker, Builder, Train & Log, and Plan appear as inconsistent labels for related destinations. | Adopt one vocabulary across navigation, copy, settings and help. |
| BR-10 | Low | Routine carousel and plan lists require discovery; preset names have repetitive Workout N prefixes. | Make title the main visual label, keep number as secondary metadata, add search and filters, and preserve preset IDs. |

Priorities are recommendations from the audit, not confirmed severity from production telemetry.

## 4. Proposed Home redesign

Preserve the dark slate background, gold primary action, compact athletic identity, and recognizable navigation. Improve hierarchy rather than adding decorative panels.

### Proposed information architecture

```text
HEADER: Battle Rhythm                  Menu / Settings

Today's training                     Sunday, Dec 20
[Mon] [Tue] [Wed] [Thu] [Fri] [Sat] [Sun]

TODAY'S WORKOUT
Assigned session: title, focus, duration
—or— No session planned
[ Start workout ]
[ Plan / change today's session ]

WEEKLY ACTIVITY                  View progress
[Sessions] [Volume] [PRs]

QUICK ACCESS
[My routines]        [Training plan]
[Exercise library]  [AFT readiness]

Optional contextual sections
- Recent workouts
- Coach check-in (when there is useful data)

BOTTOM NAV: Home | Plan | Train | Progress | Library
```

Requirements:
- Make Start Workout the strongest and easiest-to-reach action.
- Show assigned workout, duration, focus, and completion status immediately.
- Make the weekly strip interactive or clearly label it informational; schedule changes must be easy to discover.
- For empty schedules, provide distinct Plan and Start actions. Avoid the confusing "Choose a different workout" wording when no workout is selected.
- Reduce excessive scrolling and use routine filters/search instead of relying solely on horizontal cards.
- Move detailed body-weight logging and longer analytics to Progress or an intentional expandable panel.
- Keep relevant body-weight fields optional and accessible.
- Use consistent typography, spacing, and contrast; retain gold as action/selection color rather than applying it to all text.

## 5. Proposed workout selection and execution

Present three clear routes into the same tracker:
1. **Planned workout:** Open today's assigned session (or offer scheduling if absent).
2. **Saved routine:** Search personal sessions, presets and program workouts by name, tags, equipment, duration and training focus.
3. **Freestyle workout:** Start an empty workout and add exercises as needed.

For the active workout experience, inspect and verify existing capabilities before implementing:
- One-tap set completion and clear pending/completed state.
- Previous session load, reps, duration and progression prefills.
- Auto-start or manually start rest timers, with visible remaining time.
- Exercise substitutions and easy exercise addition/removal.
- Supersets, circuits and timed/cardio exercises.
- Save draft/resume unfinished workouts; prevent silent data loss.
- Screen wake lock where supported, graceful fallback where unsupported.
- Large touch targets and simple one-handed phone use.
- Clear finish and save confirmation, with correct date and local unit handling.

Do not record example workouts as real user history while testing; use isolated test data/storage.

## 6. Dedicated workout preview

Replace the disabled-form presentation of a locked preset with a dedicated read-only detail screen or panel. Continue to use the existing editor for New, Duplicate & Edit, and editable personal sessions.

Example layout:

```text
< Back to routines
Upper Body Strength (Workout 1)
Muscular Strength · 60 min · RPE 8 · 14 items

Preparation
- Cardio warmup                  5 min
- Preparation drill              5–10 reps
...

Main activity
- Barbell overhead press          3 × 8 · 75s rest
...

Recovery
- Existing prescribed cooldown items

[ Start workout ]
[ Duplicate & edit ]    [ Schedule workout ]
[ Share / copy ]
```

This is a partial illustrative layout, not a replacement exercise prescription. Populate the entire preview from the existing canonical workout data.

Requirements:
- Preserve all preparation/activity/recovery phases, prescribed sets, reps, time, rest and equipment references.
- Display scaling, alternatives and safety notes in readable sections rather than clipped textareas.
- Open existing movement guides when an exercise is selected.
- Provide a visible back action and clear indicators for built-in vs personal routines.
- Avoid exposing editing-only metadata unless the user expands additional details.
- Preserve current workout IDs and duplication semantics.

## 7. Progress information architecture

Group the long progress page into task-oriented areas:

| Tab | Contents |
|---|---|
| Overview | Weekly/monthly activity, consistency, volume, milestones, contextual coach check-in |
| Strength | Personal records, estimated 1RM, lift trends, rep/set history, structural balance |
| Endurance | Running/ruck pace, duration, distance, cardio history |
| Readiness | AFT history, training balance, readiness and recovery indicators, with appropriate limitations |

First-run experience:
- Display one clear call to start/log a workout.
- Explain what data unlocks each analytic feature.
- Avoid rendering large blank charts and duplicate zero-state panels.
- Show relevant analytics after real history has been logged.
- Do not fabricate scores, training data, medical readiness or estimated improvements.
- Keep rule-based coach outputs transparent, evidence-linked to logged data, and appropriately qualified.

## 8. Military-specific product opportunities

These are optional improvements to evaluate after fixing the core workflow. Several already have partial implementation; do not assume they are absent.

| Feature | Why it matters |
|---|---|
| AFT readiness dashboard | Compare actual results with verified, versioned Army standards |
| School preparation programs | Organize progressive training for Ranger, Air Assault and other schools |
| Squad/PT planner | Assemble and distribute sessions to a unit or training group |
| Ruck tracking | Record load, pace, distance and duration distinctly |
| Equipment substitutions | Adapt a session based on available facilities |
| Profile-aware alternatives | Allow user-selected restrictions and approved alternatives; not a substitute for medical advice or profile instructions |
| QR and file sharing | Share portable workout/program definitions without leaking private logs |
| Offline operation | Support workouts without a reliable network |
| Group analytics | Evaluate a training block using actual logs, and respect privacy/security boundaries |

Verify current official Army standards with primary publications before updating doctrine or test thresholds. Preserve the unofficial-product disclaimer.

## 9. Technical observations and reliability review

Visible stylesheet: `css/styles.css?v=battle-rhythm-59`.

The page loaded over 60 JavaScript script references. This is an observation, not proof of a performance issue. Measure before optimizing. Observed paths include:

- `js/app.js`, `js/config.js`, `js/chart.js`
- `js/timer.js`, `js/data/timer-core.js`, `js/data/circuit-timer.js`
- `js/data/preset-workouts.js`, `js/data/preset-programs.js`
- `js/data/exercises.js`, `exercises-atp.js`, `exercise-extras.js` under `js/data/`
- `js/data/focus-session.js`, `freestyle-prefill.js`, `set-history.js`, `set-types.js`, `pr-records.js`, `progression.js`
- `js/data/weekly-plan.js`, `training-cycles.js`, `regiment-analytics.js`
- `js/data/bodyweight.js`, `activity-insights.js`, `structural-balance.js`, `local-coach.js`, `recovery.js`
- `js/data/aft-standards.js`, `aft-results.js`, `doctrine.js`
- `js/sync-core.js`, `js/drive.js`, `js/cloud.js`, `js/data/data-export.js`, `drive-status.js`, `importers.js`
- `js/data/wakelock.js`, `notifications.js`, `capabilities.js`, `i18n.js`, and locale files

Paths were read from script elements in the running page; their contents were not audited. Do not presume implementation quality or completeness from names.

### Technical work items
- Profile load and startup performance on phone-sized and desktop viewports; investigate initial rendering of 267 exercise cards and 32 sessions, lazy rendering or pagination as appropriate.
- Review service-worker/cache invalidation, versioning and update lifecycle; verify offline reload and recovery.
- Inspect local data persistence, migrations, duplicate IDs, invalid/corrupted imports, and deletion recovery.
- Validate unit conversions (lb/kg) in history and analytics without silently rewriting old records.
- Test rest/circuit timing across app backgrounding, reload, and clock changes.
- Verify Google Drive backup/restore conflicts, authentication failures and offline behavior with test accounts/data.
- Test JSON export/import round trip, schema validation and privacy of sharing payloads.
- Confirm accessibility: labels, headings, landmark semantics, keyboard navigation, focus restoration, contrast, reduced motion and tap targets.
- Verify responsiveness at 320, 390, 768, 1024, and 1440 CSS px, including zoom and long localized text.
- Add automated unit, persistence, interaction and responsive regression tests using the existing project's tooling.

## 10. Implementation roadmap

### Phase 1 — Usability fixes (first priority)
- [ ] Locate repository and inspect baseline tests.
- [ ] Increase important mobile control touch target sizes.
- [ ] Correct form labeling and modal focus behavior.
- [ ] Simplify Home, improve weekly scheduling visibility.
- [ ] Move language selection into Settings.
- [ ] Normalize wording across navigation and empty states.
- [ ] Validate no data schema changes or regressions, no console errors.

### Phase 2 — Training experience
- [ ] Build dedicated read-only workout preview from existing data.
- [ ] Replace oversized selection flows with accessible search/category filtering.
- [ ] Make planned, saved and freestyle entry routes clear.
- [ ] Audit active workout UI, timers, set logging and prior-session prefills.
- [ ] Verify session recovery and save/finish behavior.

### Phase 3 — Analytics and Army-specific workflows
- [ ] Reorganize Progress into sensible categories and improve empty states.
- [ ] Verify AFT dashboard and standards provenance.
- [ ] Improve unit/squad planning and program scheduling.
- [ ] Verify ruck/cardio tracking and equipment substitution functionality.
- [ ] Keep advice grounded in logged data and official references.

### Phase 4 — Reliability and optimization
- [ ] Audit offline/PWA behavior and cache updates.
- [ ] Test backup/restore, import/export and migration compatibility.
- [ ] Measure performance and optimize demonstrated bottlenecks.
- [ ] Add comprehensive automated regression coverage.
- [ ] Document changes and test evidence.

## 11. Acceptance criteria

| Area | Acceptance criteria |
|---|---|
| Dashboard | Today's assignment and the primary action are immediately apparent on a phone; no confusing empty-state actions. |
| Navigation | All existing destinations remain accessible and consistently named; browser back/hash routing continues working. |
| Mobile | Critical controls are at least 44px tall where practicable; no inadvertent document overflow, clipped controls, or bottom-nav obstruction at target widths. |
| Workout preview | Built-in workouts show all relevant prescription data clearly, with start, schedule and duplicate/edit actions; preset remains immutable. |
| Accessibility | Interactive controls have accessible names, modals isolate background and restore focus, keyboard navigation works, text/controls meet appropriate contrast targets. |
| Data integrity | Existing saved workouts, history, settings and plans survive upgrades; no fake entries from tests. |
| Tracking | Starting, pausing, resuming, completing and saving a session works across strength, timed and endurance modes. |
| Offline | Core workflows continue when offline and after a reload, with recovery of unfinished workouts. |
| Backup/import | Export/import round trips preserve valid data; errors/conflicts are explicit and never silently destroy existing records. |
| Performance | Record baseline and after-change measurements rather than claiming improvement without evidence. |
| Regression | Existing automated tests pass; new scenarios cover changes; no new console errors/warnings in tested paths. |

## 12. Handoff to next developer/agent

Begin by locating the source repository/document root and confirming the preview matches the checked-out code. Start with Phase 1; avoid unnecessary redesign of working features. Keep a regression checklist and inspect existing implementations before introducing new code. Present the user with changes made, tests run, remaining issues and any implementation decisions requiring review.

The original audit did not make code changes or validate the complete workout-saving, cloud-sync, offline, accessibility, or performance lifecycle. All proposed features are recommendations, and the existing app may already implement parts of them. The visual mockups from the chat have been translated into textual wireframes for this Markdown handoff.
