"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const CT = require("../js/data/circuit-timer.js");

test("normalizeConfig bounds rounds, work and rest", () => {
  assert.deepEqual(CT.normalizeConfig({}), { rounds: 3, work: 45, rest: 30 });
  assert.deepEqual(CT.normalizeConfig({ rounds: 0, work: 1, rest: -5 }), { rounds: 1, work: 5, rest: 0 });
  assert.deepEqual(CT.normalizeConfig({ rounds: 999, work: 99999, rest: 99999 }), { rounds: 50, work: 3600, rest: 3600 });
});

test("createPlan expands work/rest segments without a trailing rest", () => {
  const p = CT.createPlan({ rounds: 3, work: 45, rest: 30 });
  assert.deepEqual(p.segments.map((s) => [s.kind, s.round, s.seconds, s.startMs, s.endMs]), [
    ["work", 1, 45, 0, 45000],
    ["rest", 1, 30, 45000, 75000],
    ["work", 2, 45, 75000, 120000],
    ["rest", 2, 30, 120000, 150000],
    ["work", 3, 45, 150000, 195000]
  ]);
  assert.equal(p.totalMs, 195000);
  const noRest = CT.createPlan({ rounds: 2, work: 30, rest: 0 });
  assert.deepEqual(noRest.segments.map((s) => s.kind + s.round), ["work1", "work2"]);
  assert.equal(noRest.totalMs, 60000);
});

test("at() reports work/rest, remaining time and completed rounds at boundaries", () => {
  const p = CT.createPlan({ rounds: 2, work: 20, rest: 10 });
  assert.equal(CT.at(p, 0).kind, "work");
  assert.equal(CT.at(p, 0).round, 1);
  assert.equal(CT.at(p, 0).remainingSec, 20);
  assert.equal(CT.at(p, 0).roundsCompleted, 0);
  assert.equal(CT.at(p, 19999).remainingSec, 1);
  const rest = CT.at(p, 20000);
  assert.equal(rest.kind, "rest");
  assert.equal(rest.round, 1);
  assert.equal(rest.remainingSec, 10);
  assert.equal(rest.roundsCompleted, 1);
  const work2 = CT.at(p, 30000);
  assert.equal(work2.kind, "work");
  assert.equal(work2.round, 2);
  assert.equal(work2.roundsCompleted, 1);
  const done = CT.at(p, 99999);
  assert.equal(done.done, true);
  assert.equal(done.remainingMs, 0);
  assert.equal(done.roundsCompleted, 2);
  assert.equal(done.totalRounds, 2);
});

test("nextSegmentStartMs skips to the next phase or the end", () => {
  const p = CT.createPlan({ rounds: 2, work: 20, rest: 10 });
  assert.equal(CT.nextSegmentStartMs(p, 0), 20000);
  assert.equal(CT.nextSegmentStartMs(p, 20000), 30000);
  assert.equal(CT.nextSegmentStartMs(p, 30000), 50000);
  assert.equal(CT.nextSegmentStartMs(p, 50000), 50000);
});

test("format renders mm:ss", () => {
  assert.equal(CT.format(0), "00:00");
  assert.equal(CT.format(1000), "00:01");
  assert.equal(CT.format(61000), "01:01");
});
