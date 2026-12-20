"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const COACH = require("../js/data/local-coach.js");

function workout(d, ex, w, r) {
  return { d, t: Date.parse(d), entries: [{ id: ex, sets: [{ w, r, done: true }] }] };
}

test("empty history returns a start baseline tip", () => {
  const tips = COACH.buildTips({ workouts: [] }, { today: "2026-04-10" });
  assert.equal(tips.length, 1);
  assert.equal(tips[0].id, "start");
});

test("consistency rule detects a long gap and an on-track streak", () => {
  const gap = COACH.buildTips({ workouts: [workout("2026-03-01", "squat", 225, 5)] }, { today: "2026-04-10" });
  assert.ok(gap.some((t) => t.id === "gap" && t.level === "warn"));
  const recent = [
    workout("2026-04-06", "squat", 225, 5),
    workout("2026-04-08", "squat", 225, 5),
    workout("2026-04-09", "squat", 225, 5)
  ];
  const on = COACH.buildTips({ workouts: recent }, { today: "2026-04-10" });
  assert.ok(on.some((t) => t.id === "on-track" && t.level === "good"));
});

test("volume jump above 30% is flagged", () => {
  const w = [
    workout("2026-04-06", "squat", 100, 10),
    workout("2026-04-07", "squat", 100, 10),
    workout("2026-04-13", "squat", 200, 10),
    workout("2026-04-14", "squat", 200, 10)
  ];
  const tips = COACH.buildTips({ workouts: w }, { today: "2026-04-15" });
  assert.ok(tips.some((t) => t.id === "volume-jump"));
});

test("plateau rule fires after three flat sessions", () => {
  const w = [
    workout("2026-04-01", "bench", 185, 5),
    workout("2026-04-03", "bench", 185, 5),
    workout("2026-04-05", "bench", 185, 5)
  ];
  const tips = COACH.buildTips({ workouts: w }, { today: "2026-04-06" });
  assert.ok(tips.some((t) => t.id === "plateau:bench"));
});

test("deload suggestion fires after four consecutive load weeks near peak", () => {
  const w = [];
  ["2026-03-02", "2026-03-09", "2026-03-16", "2026-03-23"].forEach((d) => {
    w.push({ d, t: Date.parse(d), entries: [{ id: "squat", sets: [{ w: 200, r: 5, done: true }] }] });
  });
  const tips = COACH.buildTips({ workouts: w }, { today: "2026-03-25" });
  assert.ok(tips.some((t) => t.id === "deload"));
});

test("bodyweight trend rule and balance rule", () => {
  const tips = COACH.buildTips({
    workouts: [
      { d: "2026-04-01", t: 1, entries: [{ id: "squat", sets: [{ w: 200, r: 5, done: true }], muscleGroups: ["quads", "glutes"] }] }
    ],
    bodyweight: [
      { date: "2026-03-01", weight: 190, unit: "lb" },
      { date: "2026-04-01", weight: 184, unit: "lb" }
    ]
  }, { today: "2026-04-02" });
  assert.ok(tips.some((t) => t.id === "bodyweight"));
  assert.ok(tips.some((t) => t.id === "balance"));
});

test("weeklySummary buckets by Monday and counts working volume only", () => {
  const weeks = COACH.weeklySummary([
    { d: "2026-04-06", entries: [{ id: "x", sets: [
      { w: 100, r: 5, done: true },
      { w: 50, r: 10, done: true, warmup: true }
    ] }] }
  ]);
  assert.equal(weeks.length, 1);
  assert.equal(weeks[0].week, "2026-04-06");
  assert.equal(weeks[0].volume, 500);
  assert.equal(weeks[0].workSets, 1);
  assert.equal(COACH.daysBetween("2026-04-01", "2026-04-08"), 7);
});
