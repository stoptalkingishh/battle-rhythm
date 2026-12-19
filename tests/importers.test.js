"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const IMP = require("../js/data/importers.js");
const SH = require("../js/data/set-history.js");
const HA = require("../js/data/history-adapter.js");

test("parseCSV handles quotes, escaped quotes, CRLF and BOM", () => {
  const rows = IMP.parseCSV('\uFEFFDate,Exercise,Notes\r\n2026-01-02,"Back Squat","felt ""good"""\r\n\r\n');
  assert.deepEqual(rows, [
    ["Date", "Exercise", "Notes"],
    ["2026-01-02", "Back Squat", 'felt "good"']
  ]);
});

test("normalizeDate accepts ISO, slash, and word dates and rejects impossible ones", () => {
  assert.equal(IMP.normalizeDate("2026-04-06"), "2026-04-06");
  assert.equal(IMP.normalizeDate("4/6/2026"), "2026-04-06");
  assert.equal(IMP.normalizeDate("April 6, 2026"), "2026-04-06");
  assert.equal(IMP.normalizeDate("2026-02-30"), "");
  assert.equal(IMP.normalizeDate("nonsense"), "");
});

test("Strong CSV parses into workouts with exercise sets", () => {
  const csv = [
    "Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,RPE",
    "2026-04-01,Upper A,55,Bench Press,1,135,8,,,warmup,6",
    "2026-04-01,Upper A,55,Bench Press,2,185,5,,,top set,8",
    "2026-04-01,Upper A,55,Bench Press,3,185,5,,,repeat,9",
    "2026-04-03,Lower A,60,Back Squat,1,225,5,,,felt strong,8"
  ].join("\n");
  const res = IMP.parseWorkoutFile(csv);
  assert.equal(res.source, "strong");
  assert.equal(res.workouts.length, 2);
  assert.equal(res.workouts[0].date, "2026-04-01");
  assert.equal(res.workouts[0].name, "Upper A");
  assert.equal(res.workouts[0].entries.length, 1);
  assert.equal(res.workouts[0].entries[0].exercise, "Bench Press");
  assert.equal(res.workouts[0].entries[0].sets.length, 3);
  assert.equal(res.workouts[0].entries[0].sets[1].weight, 185);
  assert.equal(res.workouts[1].entries[0].exercise, "Back Squat");
});

test("Hevy CSV uses kg weights and set_type", () => {
  const csv = [
    "title,start_time,end_time,description,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe",
    "Push Day,2026-04-02 07:00,2026-04-02 07:45,,Overhead Press,,,0,warmup,40,8,,,6",
    "Push Day,2026-04-02 07:00,2026-04-02 07:45,,Overhead Press,,,1,normal,60,5,,,8",
    "Push Day,2026-04-02 07:00,2026-04-02 07:45,,Pull-Up,,,0,normal,0,10,,,9"
  ].join("\n");
  const res = IMP.parseWorkoutFile(csv);
  assert.equal(res.source, "hevy");
  assert.equal(res.workouts.length, 1);
  const sets = res.workouts[0].entries[0].sets;
  assert.equal(sets[0].unit, "kg");
  assert.equal(sets[0].weight, 40);
  assert.equal(sets[0].warmup, true);
  assert.equal(res.workouts[0].entries[1].exercise, "Pull-Up");
});

test("FitNotes CSV and generic CSV import; bad rows are skipped", () => {
  const fit = "Date,Exercise,Category,Weight,Reps,Distance,Time,Notes\n2026-04-04,Rowing,Machine,0,0,2000,8:30,steady";
  const r1 = IMP.parseWorkoutFile(fit);
  assert.equal(r1.source, "fitnotes");
  assert.equal(r1.workouts.length, 1);
  const generic = "date,exercise,weight,reps\nnot-a-date,Deadlift,225,5\n2026-04-05,Deadlift,225,5\n2026-04-05,,300,5";
  const r2 = IMP.parseWorkoutFile(generic);
  assert.equal(r2.source, "generic");
  assert.equal(r2.workouts.length, 1);
  assert.equal(r2.workouts[0].entries[0].sets[0].weight, 225);
  assert.ok(r2.warnings.some((w) => /skipped/.test(w)));
});

test("workoutsToLogs materializes completed entries that feed history adapter and PRs", () => {
  const csv = [
    "Date,Workout Name,Exercise Name,Weight,Reps",
    "2026-04-01,Upper A,Bench Press,185,5",
    "2026-04-08,Upper A,Bench Press,195,5"
  ].join("\n");
  const parsed = IMP.parseWorkoutFile(csv);
  assert.equal(parsed.workouts.length, 2);
  const res = IMP.workoutsToLogs(parsed.workouts, null);
  assert.equal(res.added, 2);
  const again = IMP.workoutsToLogs(parsed.workouts, res.logs);
  assert.equal(again.added, 0);
  assert.equal(again.skipped, 2);
  const workouts = HA.workoutsFromLogs(res.logs);
  assert.equal(workouts.length, 2);
  const sets = workouts[0].entries[0].sets;
  assert.equal(sets[0].w, 185);
  assert.equal(sets[0].r, 5);
  assert.equal(SH.workoutVolume(workouts[1]), 975);
  assert.ok(res.logs["2026-04-01"].sessions);
});

test("parseExerciseFile accepts JSON and CSV custom exercise lists", () => {
  const json = JSON.stringify([{ name: "Sandbag Carry", equipment: "Sandbag", muscles: "Core, forearms; secondary back", component: "muscular-endurance" }]);
  const r1 = IMP.parseExerciseFile(json);
  assert.equal(r1.exercises.length, 1);
  assert.equal(r1.exercises[0].name, "Sandbag Carry");
  assert.equal(r1.exercises[0].source, "custom");
  const csv = "name,equipment,muscles,component,cues\nSled Drag,Sled,\"quads, glutes; secondary core\",muscular-strength,Drive through legs;Keep chest up\n";
  const r2 = IMP.parseExerciseFile(csv);
  assert.equal(r2.exercises.length, 1);
  assert.equal(r2.exercises[0].equipment, "Sled");
  assert.ok(Array.isArray(r2.exercises[0].cues));
  assert.equal(IMP.parseExerciseFile("not json or csv").exercises.length, 0);
});

test("oversized and empty files fail clearly", () => {
  assert.throws(() => IMP.parseWorkoutFile("x".repeat(IMP.MAX_FILE_BYTES + 1)), /too large/i);
  assert.deepEqual(IMP.parseExerciseFile(""), { exercises: [], warnings: ["The file is empty."] });
});

test("workoutsToLogs gives every imported item a store-unique id and accepts ref resolution", () => {
  const csv = [
    "Date,Workout Name,Exercise Name,Weight,Reps",
    "2026-04-01,Upper A,Bench Press,185,5",
    "2026-04-02,Upper B,Squat,225,5"
  ].join("\n");
  const parsed = IMP.parseWorkoutFile(csv);
  const res = IMP.workoutsToLogs(parsed.workouts, null, {
    exerciseIdFor: (name) => (name === "Bench Press" ? "s3-bench-press" : name === "Squat" ? "s2-squat" : "")
  });
  const ids = [];
  Object.keys(res.logs).filter((k) => k !== "schemaVersion").forEach((date) => {
    Object.values(res.logs[date].sessions).forEach((session) => {
      session.snapshot.phases.activity.items.forEach((item) => {
        ids.push(item.id);
        assert.ok(["s3-bench-press", "s2-squat"].includes(item.ref), "known exercise resolves to a real library ref");
      });
    });
  });
  assert.equal(ids.length, 2);
  assert.equal(new Set(ids).size, 2, "imported item ids must not collide across workouts");
});

test("workout CSV set types map warm-up, drop, AMRAP, failure and back-off", () => {
  const csv = [
    "Date,Workout Name,Exercise Name,Weight,Reps,Set Type",
    "2026-04-01,Types,Deadlift,95,5,warmup",
    "2026-04-01,Types,Deadlift,185,5,working",
    "2026-04-01,Types,Deadlift,155,6,backoff",
    "2026-04-01,Types,Deadlift,135,8,drop set",
    "2026-04-01,Types,Deadlift,185,3,AMRAP",
    "2026-04-01,Types,Deadlift,205,1,failure"
  ].join("\n");
  const parsed = IMP.parseWorkoutFile(csv);
  const sets = parsed.workouts[0].entries[0].sets;
  assert.deepEqual(sets.map((x) => x.type), ["warmup", "normal", "backoff", "drop", "amrap", "failure"]);
  assert.equal(sets[0].warmup, true);
  assert.equal(sets[1].warmup, false);
});
