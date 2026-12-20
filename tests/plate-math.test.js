"use strict";
/* Unit tests for the pure plate/warm-up maths (js/data/plate-math.js).
 * Node built-ins only. Run: node --test tests/
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const P = require("../js/data/plate-math.js");

test("bars and default plates are available per unit", () => {
  assert.deepEqual(P.UNITS, ["lb", "kg"]);
  assert.equal(P.bars("lb")[0].weight, 45);
  assert.equal(P.bars("kg")[0].weight, 20);
  assert.deepEqual(P.defaultPlates("lb"), [45, 35, 25, 10, 5, 2.5]);
  assert.equal(P.defaultBarWeight("kg"), 20);
});

test("roundToIncrement rounds to the smallest bar change", () => {
  assert.equal(P.roundToIncrement(112.5, "lb"), 115);
  assert.equal(P.roundToIncrement(56.25, "lb"), 55);
  assert.equal(P.roundToIncrement(92.4, "kg"), 92.5);
  assert.equal(P.roundToIncrement(0, "lb"), 0);
  assert.equal(P.roundToIncrement(-10, "lb"), 0);
});

test("platesPerSide: a 225 lb bar load is two 45s per side", () => {
  const r = P.platesPerSide(225, { unit: "lb", barWeight: 45 });
  assert.equal(r.ok, true);
  assert.equal(r.loaded, 225);
  assert.equal(r.remainder, 0);
  assert.deepEqual(r.perSide, [45, 45]);
  assert.equal(r.perSideText, "45 + 45");
});

test("platesPerSide: 185 and 135 lb resolve exactly", () => {
  assert.deepEqual(P.platesPerSide(185, { unit: "lb" }).perSide, [45, 25]);
  assert.deepEqual(P.platesPerSide(135, { unit: "lb" }).perSide, [45]);
});

test("platesPerSide: 100 lb uses the small plates", () => {
  const r = P.platesPerSide(100, { unit: "lb" });
  assert.equal(r.ok, true);
  assert.deepEqual(r.perSide, [25, 2.5]);
  assert.equal(r.loaded, 100);
});

test("platesPerSide: an unloadable target reports the closest loadable total", () => {
  const r = P.platesPerSide(227, { unit: "lb" });
  assert.equal(r.ok, false);
  assert.equal(r.loaded, 225);
  assert.equal(r.remainder, 2);
  assert.deepEqual(r.perSide, [45, 45]);
});

test("platesPerSide: a custom inventory is honoured", () => {
  const r = P.platesPerSide(225, { unit: "lb", inventory: [45, 25] });
  assert.equal(r.ok, true);
  assert.deepEqual(r.perSide, [45, 45]);
  assert.equal(r.loaded, 225, "two 45s still make 225 even without small plates");

  const noFours = P.platesPerSide(225, { unit: "lb", inventory: [25, 10] });
  assert.deepEqual(noFours.perSide, [25, 25, 25, 10]);
  assert.equal(noFours.loaded, 215);
  assert.equal(noFours.remainder, 10);

  const gap = P.platesPerSide(225, { unit: "lb", inventory: [35, 25] });
  assert.equal(gap.ok, false);
  assert.deepEqual(gap.perSide, [35, 35]);
  assert.equal(gap.loaded, 185);
  assert.equal(gap.remainder, 40);
});

test("platesPerSide: kg bar and plates", () => {
  const r = P.platesPerSide(100, { unit: "kg", barWeight: 20 });
  assert.equal(r.ok, true);
  assert.deepEqual(r.perSide, [25, 15]);
  assert.equal(r.loaded, 100);
});

test("platesPerSide: target below the bar is an explicit error", () => {
  const r = P.platesPerSide(40, { unit: "lb", barWeight: 45 });
  assert.equal(r.ok, false);
  assert.match(r.error, /lighter than the bar/);
  assert.deepEqual(r.perSide, []);
});

test("platesPerSide: no target is an explicit error, not a crash", () => {
  const r = P.platesPerSide("", { unit: "lb" });
  assert.equal(r.ok, false);
  assert.match(r.error, /Enter a target/);
  assert.equal(r.loaded, 45);
});

test("warmupRamp: MDL-style 25/40/50 percentages stay below the working weight", () => {
  const ramp = P.warmupRamp(225, { unit: "lb", barWeight: 45 });
  assert.deepEqual(ramp.map((s) => s.weight), [55, 90, 115]);
  assert.deepEqual(ramp.map((s) => s.reps), ["8-10", "6", "4"]);
  assert.deepEqual(ramp[0].perSide, [5]);
  assert.ok(ramp.every((s) => s.weight < 225));
});

test("warmupRamp: duplicates collapse and a light working set yields no ramp", () => {
  const ramp = P.warmupRamp(50, { unit: "lb", barWeight: 45 });
  assert.deepEqual(ramp.map((s) => s.weight), [45], "25% rounds up to the empty bar, 40/50% exceed it");

  const barOnly = P.warmupRamp(45, { unit: "lb", barWeight: 45 });
  assert.deepEqual(barOnly, []);
});

test("warmupRamp: custom steps and increment are respected", () => {
  const ramp = P.warmupRamp(200, {
    unit: "lb",
    steps: [{ pct: 0.5, reps: "5" }, { pct: 0.75, reps: "3" }],
    increment: 10
  });
  assert.deepEqual(ramp.map((s) => s.weight), [100, 150]);
});
