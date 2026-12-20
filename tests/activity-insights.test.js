"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const TI = require("../js/data/activity-insights.js");

const WORKOUTS = [
  { d: "2026-04-06", t: 1, entries: [{ id: "bench", sets: [
    { w: 185, r: 5, done: true },
    { w: 95, r: 10, done: true, warmup: true },
    { w: 225, r: 1, done: true }
  ] }] },
  { d: "2026-04-08", t: 2, entries: [{ id: "bench", sets: [{ w: 195, r: 5, done: true }] }] },
  { d: "2026-04-09", t: 3, entries: [{ id: "squat", sets: [{ w: 275, r: 5, done: true }] }] },
  { d: "2026-04-03", t: 4, entries: [{ id: "squat", sets: [{ w: 100, r: 8, done: true }] }] }
];

test("week dates and weekSummary compute working volume, sets, reps, active days and PRs", () => {
  assert.deepEqual(TI.weekDates("2026-04-08", "monday"), [
    "2026-04-06", "2026-04-07", "2026-04-08", "2026-04-09", "2026-04-10", "2026-04-11", "2026-04-12"
  ]);
  assert.deepEqual(TI.weekDates("2026-04-08", "sunday"), [
    "2026-04-05", "2026-04-06", "2026-04-07", "2026-04-08", "2026-04-09", "2026-04-10", "2026-04-11"
  ]);
  const s = TI.weekSummary(WORKOUTS, "2026-04-08", { weekStartsOn: "monday" });
  assert.equal(s.start, "2026-04-06");
  assert.equal(s.end, "2026-04-12");
  assert.equal(s.sessions, 3);
  assert.equal(s.activeDays, 3);
  /* 185*5 + 225*1 + 195*5 + 275*5; warmup excluded */
  assert.equal(s.volume, 925 + 225 + 975 + 1375);
  assert.equal(s.sets, 4);
  assert.equal(s.reps, 5 + 1 + 5 + 5);
  assert.equal(s.prs, 4, "each first working set in its bucket is a PR event");
  assert.equal(s.daily["2026-04-06"].volume, 1150);
  assert.equal(s.daily["2026-04-06"].done, true);
  assert.equal(s.daily["2026-04-07"].done, false);
});

test("newPrEvents only counts beats over previous best in the same rep bucket", () => {
  const ev = TI.newPrEvents(WORKOUTS);
  const benchFive = ev.filter((e) => e.exId === "bench" && e.bucket === "4-6");
  assert.deepEqual(benchFive.map((e) => e.weight), [185, 195]);
  const benchOne = ev.filter((e) => e.exId === "bench" && e.bucket === "1");
  assert.equal(benchOne.length, 1);
  assert.equal(benchOne[0].weight, 225);
});

test("streak honours rest days within maxGapDays and reports longest/current", () => {
  const workouts = [
    { d: "2026-04-01", entries: [] }, { d: "2026-04-03", entries: [] },
    { d: "2026-04-05", entries: [] }, { d: "2026-04-12", entries: [] }
  ];
  const s = TI.streak(workouts, "2026-04-07", { maxGapDays: 3 });
  assert.equal(s.current, 3, "Apr 1 -> 3 -> 5 chain is still alive on Apr 7");
  assert.equal(s.longest, 3);
  assert.equal(TI.streak(workouts, "2026-04-10", { maxGapDays: 3 }).current, 0);
  assert.equal(TI.streak([], "2026-04-07").current, 0);
});

test("yearSummary and milestones aggregate the year", () => {
  const y = TI.yearSummary(WORKOUTS, "2026");
  assert.equal(y.year, "2026");
  assert.equal(y.sessions, 4);
  assert.equal(y.volume, 4300);
  assert.equal(y.prs, 5);
  assert.equal(y.topExercise.id, "squat");
  const ms = TI.milestones(WORKOUTS, "2026-04-09");
  const first = ms.find((m) => m.id === "first");
  assert.equal(first.earned, true);
  assert.equal(ms.find((m) => m.id === "sessions10").earned, false);
});

test("working-set totals ignore timed/cardio sets while preserving sessions and active days", () => {
  const cardio = [{ d: "2026-04-06", t: 1, entries: [{ id: "run", sets: [{ sec: 1200, done: true }] }] }];
  const strength = [{ d: "2026-04-06", t: 2, entries: [{ id: "bench", sets: [
    { w: 100, r: 5, done: true },
    { w: 0, r: 10, done: true },
    { w: 95, r: 10, done: true, warmup: true }
  ] }] }];
  const mixed = [{ d: "2026-04-06", t: 3, entries: [
    { id: "bench", sets: [{ w: 100, r: 5, done: true }] },
    { id: "run", sets: [{ sec: 1200, done: true }] },
    { id: "row", sets: [{ min: 20, speed: 8, done: true }] }
  ] }];

  assert.equal(TI.isWorkingSet({ w: 100, r: 5, done: true }), true);
  assert.equal(TI.isWorkingSet({ w: 0, r: 10, done: true }), true, "bodyweight reps still count");
  assert.equal(TI.isWorkingSet({ sec: 1200, done: true }), false, "timed/cardio is not a strength working set");
  assert.equal(TI.isWorkingSet({ min: 20, speed: 8, done: true }), false);
  assert.equal(TI.isWorkingSet({ w: 95, r: 10, done: true, warmup: true }), false);

  const cw = TI.weekSummary(cardio, "2026-04-08", { weekStartsOn: "monday" });
  assert.equal(cw.sessions, 1);
  assert.equal(cw.activeDays, 1);
  assert.equal(cw.sets, 0);
  assert.equal(cw.volume, 0);
  assert.equal(cw.reps, 0);
  assert.equal(cw.daily["2026-04-06"].done, true);

  const sw = TI.weekSummary(strength, "2026-04-08", { weekStartsOn: "monday" });
  assert.equal(sw.sets, 2);
  assert.equal(sw.reps, 15);
  assert.equal(sw.volume, 500);

  const mw = TI.weekSummary(mixed, "2026-04-08", { weekStartsOn: "monday" });
  assert.equal(mw.sessions, 1);
  assert.equal(mw.sets, 1);
  assert.equal(mw.reps, 5);
  assert.equal(mw.volume, 500);

  assert.equal(TI.yearSummary(cardio, "2026").sets, 0);
  assert.equal(TI.yearSummary(cardio, "2026").sessions, 1);
  assert.equal(TI.yearSummary(strength, "2026").sets, 2);
  assert.equal(TI.yearSummary(mixed, "2026").sets, 1);
  assert.equal(TI.yearSummary(mixed, "2026").volume, 500);
});
