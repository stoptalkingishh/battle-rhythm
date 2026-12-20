"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const ST = require("../js/data/set-types.js");
const SH = require("../js/data/set-history.js");
const TS = require("../js/data/tracker-schema.js");
const PR = require("../js/data/pr-records.js");

test("set types expose canonical ids, labels and volume policy", () => {
  assert.ok(ST.TYPES.length >= 5);
  assert.equal(ST.normalizeType("W"), "normal");
  assert.equal(ST.normalizeType("warm-up"), "warmup");
  assert.equal(ST.normalizeType("drop-set"), "drop");
  assert.equal(ST.normalizeType("bogus"), "normal");
  assert.equal(ST.labelOf("amrap"), "AMRAP");
  assert.equal(ST.isWarmup({ warmup: true }), true);
  assert.equal(ST.isWarmup({ type: "warmup" }), true);
  assert.equal(ST.countsVolume({ type: "drop" }), true);
  assert.equal(ST.countsVolume({ type: "warmup" }), false);
  const row = ST.apply({}, "failure");
  assert.equal(row.type, "failure");
  assert.equal(row.warmup, false);
  assert.deepEqual(ST.summary([{ type: "drop" }, { warmup: true }, { type: "amrap" }]), { drop: 1, warmup: 1, amrap: 1 });
});

test("legacy warmup sets still count as warm-ups in analytics and PRs", () => {
  const actual = { sets: [{ weight: "135", reps: "5", warmup: true, type: "warmup" }, { weight: "185", reps: "5", type: "drop" }] };
  const sets = SH.setsFromActual(actual);
  assert.equal(SH.isWarmupRow(sets[0]), true);
  assert.equal(SH.isWarmupRow(sets[1]), false);
  assert.equal(sets[1].type, "drop");
  const workouts = [{ d: "2026-01-01", t: 1, entries: [{ id: "bench", sets: sets }] }];
  assert.equal(PR.recordFor(workouts, "bench", "4-6").weight, 185);
});

test("tracker schema defaults setType on planned items and summaries note special sets", () => {
  const entry = TS.newEntry({ name: "S", phases: { prep: { items: [] }, activity: { items: [{ id: "i1", label: "Squat", sets: "3", reps: "5" }] }, recovery: { items: [] } } });
  assert.equal(entry.snapshot.phases.activity.items[0].setType, "normal");
  const sum = TS.actualSummary({ actual: { sets: [{ weight: "185", reps: "5", type: "amrap" }] } });
  assert.match(sum, /AMRAP/);
  assert.match(sum, /5 reps/);
});
