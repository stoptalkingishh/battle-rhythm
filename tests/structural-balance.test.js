"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const SB = require("../js/data/structural-balance.js");

test("structural balance reports ratios, statuses and the weakest lift", () => {
  const r = SB.analyze({ bench: 200, squat: 180, deadlift: 320, press: 110, row: 170 });
  assert.equal(r.ok, true);
  assert.equal(r.bench, 200);
  const by = Object.fromEntries(r.rows.map((x) => [x.id, x]));
  assert.equal(by.squat.status, "weak");
  assert.equal(by.squat.ratio, 0.9);
  assert.equal(by.deadlift.status, "balanced");
  assert.equal(by.deadlift.ratio, 1.6);
  assert.equal(by.press.status, "balanced");
  assert.equal(by.row.status, "balanced");
  assert.equal(r.weakest, "squat");
});

test("structural balance handles missing bench and missing lifts", () => {
  const noBench = SB.analyze({ squat: 300 });
  assert.equal(noBench.ok, false);
  assert.equal(noBench.weakest, null);
  assert.ok(noBench.rows.every((x) => x.status === "missing"));
  const partial = SB.analyze({ bench: 200, squat: 300 });
  assert.equal(partial.ok, true);
  const by = Object.fromEntries(partial.rows.map((x) => [x.id, x]));
  assert.equal(by.squat.status, "balanced");
  assert.equal(by.press.status, "missing");
  assert.equal(partial.weakest, null);
});

test("bestByKey keeps the highest estimate per key", () => {
  assert.deepEqual(SB.bestByKey([
    { id: "bench", est: 200 }, { id: "bench", est: 215 }, { id: "squat", est: 300 }, { id: "squat", est: 0 }
  ]), { bench: 215, squat: 300 });
});
