# Website audit implementation

This summary records the changes made after the [website audit](website-audit-handoff.md), from the original findings through the `battle-rhythm-68` preview. The audit captures the original baseline and proposed roadmap.

| Findings | Changes |
| --- | --- |
| BR-01, BR-04, BR-05, BR-06, BR-09 | Increased the size of primary mobile controls, put the weekly plan ahead of routines, labeled weigh-in and scheduling controls, added validation feedback, moved Language to Settings, and aligned navigation and empty-state wording. |
| BR-02 | Built a read-only workout preview with the full prescription, movement guides, and start, schedule, duplicate, copy, and share actions. The weekday chooser retains the previewed workout, identifies occupied days before replacement, and can clear a day to rest. |
| BR-03, BR-07 | Added a searchable, categorized picker for starting and scheduling workouts. Dialogs isolate background content, contain keyboard focus, and restore focus on close. Result and weekday lists use a single Tab stop with arrow-key navigation. The Today shortcut opens the picker directly for today and focuses Start workout after scheduling. |
| BR-08 | Organized Progress into Overview, Strength, Endurance, and Readiness, with contextual empty states and linked, keyboard-operable tabs. Home and Progress count completed cardio-only and distance-only sessions as activity. Working-set totals count completed rep-based sets, excluding warm-ups. Endurance history uses completed cardio results and preserves logged units. |
| BR-10 | Made descriptive workout titles prominent, retained Workout N as secondary context, and added search and filters to Home routines and Plan sessions. Preset IDs and stored names are preserved. |

The follow-up work also improved hash navigation, narrow-screen layouts, reduced-motion behavior, validation, modal overflow, select chevrons, and Progress cursor styles. Timed analytics use parseable logged durations, and distance-only entries stay out of timed-set totals.

## Verification

- The unit suite covers activity aggregation, duration parsing, scheduling, and offline shell version consistency.
- Chromium browser suites cover the workout preview, schedule replacement and clearing, picker navigation, dialog focus, Progress tabs, and responsive layouts from 320 to 1440 CSS pixels. The v68 local preview was also checked with keyboard input and a narrow viewport.
- The responsive audit recorded one local mobile baseline of 607 ms to DOMContentLoaded and 673 ms to load. These are baseline measurements from that run.
- The audit changes preserve existing storage keys, preset IDs, and data schemas. Browser tests use isolated profiles.

## Manual QA

- Exercise Google Drive OAuth, backup and restore conflicts, and production sync with a test account. Local automated runs used guest configuration.
- Test screen-reader behavior and contrast manually, including focus indicators and localized labels.
- Verify timers and workout recovery on physical phones through backgrounding, screen lock, and intermittent connectivity. See the [self-hosting guide](parity-and-self-hosting.md) for the current deployment and offline architecture.
