"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const BB = require("../js/data/body-map-builder.js");

const EXERCISES = [
  { id: "bench", name: "Bench Press", muscles: "Chest; secondary triceps, shoulders" },
  { id: "row", name: "Bent-Over Row", muscles: "Back, lats; secondary biceps" },
  { id: "squat", name: "Squat", muscles: "Quads, glutes; secondary core" },
  { id: "curl", name: "Bicep Curl", muscles: "Biceps" },
  { id: "plank", name: "Plank", muscles: "Core, abs" }
];

test("regions cover front and back views with valid muscle ids", () => {
  assert.ok(BB.regionsForView("front").length >= 5);
  assert.ok(BB.regionsForView("back").length >= 5);
  BB.REGIONS.forEach((r) => {
    assert.ok(r.x >= 0 && r.x + r.w <= 100, r.id + " x bounds");
    assert.ok(r.y >= 0 && r.y + r.h <= 200, r.id + " y bounds");
    r.muscles.forEach((m) => assert.ok(BB.musclesForRegion(r.id).includes(m)));
  });
  assert.deepEqual(BB.musclesForRegion("nope"), []);
});

test("front thigh regions do not overlap and adductors keep a readable short label", () => {
  const front = BB.regionsForView("front");
  const quads = front.filter((r) => r.label === "Quads");
  const adductors = front.find((r) => r.id === "adductors");
  assert.equal(quads.length, 2);
  assert.ok(adductors);
  assert.ok(adductors.short && adductors.short.length <= 6);
  const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  quads.forEach((q) => assert.equal(overlap(q, adductors), false, "adductors must not overlap " + q.id));
});

test("toggleRegion adds and removes a region's muscles", () => {
  let sel = BB.toggleRegion([], "chest");
  assert.deepEqual(sel, ["chest"]);
  sel = BB.toggleRegion(sel, "abs");
  assert.deepEqual(sel, ["chest", "core", "abs", "obliques"]);
  sel = BB.toggleRegion(sel, "chest");
  assert.deepEqual(sel, ["core", "abs", "obliques"]);
  assert.deepEqual(BB.toggleMuscle(sel, "abs"), ["core", "obliques"]);
  assert.deepEqual(BB.toggleMuscle(sel, "unknown"), ["core", "abs", "obliques"]);
});

test("matchingExercises ranks primary targets above secondary and respects limit", () => {
  const matches = BB.matchingExercises(EXERCISES, ["chest"], 10);
  assert.equal(matches[0].exercise.id, "bench");
  assert.equal(matches[0].score, 2);
  const tris = BB.matchingExercises(EXERCISES, ["triceps"], 10);
  assert.equal(tris[0].exercise.id, "bench");
  assert.equal(tris[0].score, 1);
  const core = BB.matchingExercises(EXERCISES, ["core", "abs"], 1);
  assert.equal(core.length, 1);
  assert.deepEqual(BB.matchingExercises(EXERCISES, [], 10), []);
});

test("buildItems produces session-builder item rows with unique ids", () => {
  let n = 0;
  const items = BB.buildItems([EXERCISES[0], EXERCISES[2]], () => "bb" + (++n));
  assert.equal(items.length, 2);
  assert.deepEqual(items.map((i) => i.id), ["bb1", "bb2"]);
  assert.equal(items[0].type, "exercise");
  assert.equal(items[0].ref, "bench");
  assert.equal(items[0].label, "Bench Press");
  assert.equal(items[0].sets, "3");
});
