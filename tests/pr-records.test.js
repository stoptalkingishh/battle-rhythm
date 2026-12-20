"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const PR = require("../js/data/pr-records.js");

const WORKOUTS = [
  { d: "2026-01-01", t: 1, entries: [{ id: "bench", sets: [
    { w: 185, r: 5, done: true },
    { w: 135, r: 5, done: true, warmup: true },
    { w: 225, r: 1, done: true }
  ] }] },
  { d: "2026-01-08", t: 2, entries: [{ id: "bench", sets: [
    { w: 195, r: 3, done: true },
    { w: 155, r: 12, done: true }
  ] }] },
  { d: "2026-01-15", t: 3, entries: [{ id: "bench", sets: [
    { w: 185, r: 5, done: true },
    { w: 175, r: 8, done: true, type: "drop" }
  ] }] }
];

test("recordsFor keeps the best weight in each rep bucket", () => {
  const recs = PR.recordsFor(WORKOUTS, "bench");
  const by = Object.fromEntries(recs.map((r) => [r.bucket, r]));
  assert.equal(by["1"].weight, 225);
  assert.equal(by["2-3"].weight, 195);
  assert.equal(by["4-6"].weight, 185);
  assert.equal(by["7-10"].weight, 175);
  assert.equal(by["11-15"].weight, 155);
  assert.equal(by["16+"], undefined);
});

test("per-rep-range PRs are per exercise and ignore warmups/undone sets", () => {
  const workouts = [
    { d: "2026-02-01", t: 1, entries: [{ id: "squat", sets: [
      { w: 315, r: 5, done: true, warmup: true },
      { w: 500, r: 5, done: false }
    ] }] }
  ];
  assert.deepEqual(PR.recordsFor(workouts, "squat"), []);
  assert.equal(PR.count(WORKOUTS), 5);
  const all = PR.allRecords(WORKOUTS);
  assert.equal(all.length, 1);
  assert.equal(all[0].id, "bench");
});

test("pr records include drop/amrap/failure working sets and a record lookup", () => {
  const workouts = [{ d: "2026-03-01", t: 1, entries: [{ id: "x", sets: [
    { w: 100, r: 8, done: true, type: "amrap" },
    { w: 80, r: 12, done: true, type: "drop" }
  ] }] }];
  assert.equal(PR.recordFor(workouts, "x", "7-10").weight, 100);
  assert.equal(PR.recordFor(workouts, "x", "11-15").weight, 80);
  assert.equal(PR.recordFor(workouts, "x", "1"), null);
  assert.equal(PR.bucketFor(0), null);
});

test("newRecord detects a live beat over the existing best in that bucket", () => {
  assert.deepEqual(PR.newRecord(WORKOUTS, "bench", 200, 5), {
    bucket: "4-6", label: "4-6 reps", weight: 200, reps: 5, previous: 185
  });
  assert.equal(PR.newRecord(WORKOUTS, "bench", 185, 5), null, "a tie is not a new record");
  assert.equal(PR.newRecord(WORKOUTS, "bench", 150, 20).bucket, "16+", "first set in an empty bucket is a record");
  assert.equal(PR.newRecord(WORKOUTS, "bench", 0, 5), null);
});
