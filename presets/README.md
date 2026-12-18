# Battle Rhythm presets

`four-week-strength-conditioning.plan.json` is an importable Battle Rhythm plan
(export format version 1) for the transcribed 4-week strength & conditioning
block.

Import it from **Builder → Saved Sessions → Import plan**. The import is
additive: sessions/regiments are matched by name and existing entries are left
untouched. Workout logs (`br_tracker`) are not part of a plan file and are never
modified.

After importing, the four weekly regiments appear under **Builder → Regiments**.
Use **Plan week** on the current week's regiment to push its sessions into the
Home weekly plan. Battle Rhythm's weekly plan stores one repeating week, so
switch regiments each week rather than expecting a 4-week calendar.

Mapping notes:

- Day 1 → Mon, Day 2 → Wed, Day 3 → Fri; the base-block run → Sat (the sheet
  only labels Day 1–3, so weekdays are an assumption and can be rescheduled).
- Period `Progression` maps to the app's valid period `Build`; weeks 1–2 are
  `Base`.
- The base 1x/week run is only on Weeks 1–2, matching the sheet's conditioning
  note; the progression sheet lists no conditioning session.
- Percentages live in item labels (`Bench Press — 67.5% 1RM`) and session notes
  because planned items have no percentage field. The app has no built-in
  %1RM calculator, so the sheet's RPE-7 rule is preserved in notes without
  computing loads.
- Missing exact library movements use the closest in-app exercise ref:
  incline dumbbell bench → FW5 Incline Bench, cable rear delt fly → Cable Face
  Pull, lying leg curl → Seated Leg Curl Machine, seated calf extension →
  ST1.2 Incline Calf Raise, military press → Overhead Push-Press, dumbbell
  bicep/hammer curl → FW16 Biceps Curl, incline bench rear delt fly → FW12
  Bent-Arm Lateral Raise, abs → CD2.2 Supine Bicycle.
