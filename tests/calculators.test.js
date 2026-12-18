"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const CALC = require("../js/data/calculators.js");

test("there are 12 calculators with unique ids and fields", () => {
  assert.equal(CALC.CALCULATORS.length, 12);
  const ids = CALC.CALCULATORS.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  CALC.CALCULATORS.forEach((c) => {
    assert.ok(c.name && c.blurb, c.id + " copy");
    assert.ok(Array.isArray(c.fields) && c.fields.length, c.id + " fields");
    assert.equal(typeof c.compute, "function");
  });
});

test("1RM estimator computes Epley and rejects >12 reps", () => {
  const r = CALC.compute("one-rm", { weight: 200, reps: 5, formula: "epley" });
  assert.match(r.primary, /233\.3/);
  assert.equal(CALC.compute("one-rm", { weight: 200, reps: 15 }).error, true);
  assert.equal(CALC.compute("one-rm", { weight: 0, reps: 5 }).error, true);
});

test("percent of 1RM and plate loader", () => {
  assert.match(CALC.compute("percent-1rm", { oneRm: 225, pct: 80 }).primary, /180/);
  const plates = CALC.compute("plate-load", { target: 225, bar: 45, plates: "45, 35, 25, 10, 5, 2.5" });
  assert.equal(plates.primary, "45 + 45 per side");
  assert.match(plates.detail, /225 total/);
  const off = CALC.compute("plate-load", { target: 230, bar: 45, plates: "45, 10, 5" });
  assert.match(off.lines.join(" "), /Closest loadable/);
});

test("warmup ramp ascends to working weight", () => {
  const r = CALC.compute("warmup-ramp", { target: 225, bar: 45, inc: 5 });
  assert.equal(r.error, undefined);
  assert.match(r.primary, /ramp to 225/);
  assert.match(r.lines[r.lines.length - 1], /^225 x work/);
  assert.ok(r.lines.length >= 3);
});

test("volume, RPE/RIR and unit conversions", () => {
  assert.match(CALC.compute("volume", { weight: 135, reps: 8, sets: 3 }).primary, /3240/);
  const rpe = CALC.compute("rpe-rir", { rpe: 8, oneRm: 225 });
  assert.equal(rpe.primary, "RIR 2");
  assert.equal(rpe.lines[0], "RPE 8 = RIR 2");
  assert.match(CALC.compute("unit-convert", { kind: "lb-kg", value: 225 }).primary, /102\.1 kg/);
});

test("pace and split time handle mm:ss and bare minutes", () => {
  assert.equal(CALC.timeToSec("15:30"), 930);
  assert.equal(CALC.timeToSec("1:00:00"), 3600);
  assert.equal(CALC.timeToSec("20"), 1200);
  const pace = CALC.compute("pace", { distance: 2, unit: "mi", time: "15:30" });
  assert.equal(pace.primary, "7:45 /mi");
  const split = CALC.compute("split-time", { distance: 2, unit: "mi", pace: "7:45" });
  assert.equal(split.primary, "15:30");
});

test("body fat, BMI and hydration produce sane values", () => {
  const bf = CALC.compute("body-fat", { sex: "male", height: 70, neck: 15, waist: 34 });
  assert.match(bf.primary, /%/);
  assert.equal(bf.error, undefined);
  assert.equal(CALC.compute("body-fat", { sex: "female", height: 65, neck: 13, waist: 30 }).error, true);
  const bmi = CALC.compute("bmi", { weight: 180, height: 70, unit: "imperial" });
  assert.match(bmi.primary, /25\.8/);
  const hyd = CALC.compute("hydration", { weight: 180, hours: 1 });
  assert.match(hyd.primary, /102 oz\/day/);
});

test("unknown calculator and missing inputs return explicit errors", () => {
  assert.equal(CALC.compute("nope", {}).error, true);
  assert.equal(CALC.byId("nope"), null);
});
