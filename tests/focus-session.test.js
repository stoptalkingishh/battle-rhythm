"use strict";
/* Unit tests for the focus-runner sequencing (js/data/focus-session.js).
 * Node built-ins only. Run: node --test tests/
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const F = require("../js/data/focus-session.js");

function session() {
  return {
    id: "s1",
    phases: {
      prep: { name: "Preparation", items: [{ id: "p1", label: "Prep Drill" }] },
      activity: { name: "Activity", items: [{ id: "a1", label: "Deadlift" }, { id: "a2", label: "Row" }] },
      recovery: { name: "Recovery", items: [{ id: "r1", label: "Stretch" }] }
    }
  };
}

test("steps flattens phases in canonical order", () => {
  const all = F.steps(session());
  assert.deepEqual(all.map((s) => s.item.id), ["p1", "a1", "a2", "r1"]);
  assert.deepEqual(all.map((s) => s.phase), ["prep", "activity", "activity", "recovery"]);
  assert.equal(all[0].phaseLabel, "Preparation");
  assert.equal(all[1].itemIndex, 0);
  assert.equal(all[2].itemIndex, 1);
});

test("steps skips empty phases and malformed items", () => {
  const s = session();
  s.phases.prep.items = [];
  s.phases.activity.items.push({ label: "no id" }, null);
  assert.deepEqual(F.steps(s).map((x) => x.item.id), ["a1", "a2", "r1"]);
  assert.deepEqual(F.steps(null), []);
  assert.deepEqual(F.steps({ phases: null }), []);
});

test("clamp bounds an index and survives junk", () => {
  assert.equal(F.clamp(0, 4), 0);
  assert.equal(F.clamp(2, 4), 2);
  assert.equal(F.clamp(9, 4), 3);
  assert.equal(F.clamp(-3, 4), 0);
  assert.equal(F.clamp("2", 4), 2);
  assert.equal(F.clamp("nope", 4), 0);
  assert.equal(F.clamp(2, 0), 0);
});

test("stepAt returns the step or null for an empty session", () => {
  assert.equal(F.stepAt(session(), 0).item.id, "p1");
  assert.equal(F.stepAt(session(), 99).item.id, "r1");
  assert.equal(F.stepAt({ phases: {} }, 0), null);
});

test("nextIndex / prevIndex stop at the ends", () => {
  assert.equal(F.nextIndex(0, 4), 1);
  assert.equal(F.nextIndex(3, 4), 3);
  assert.equal(F.prevIndex(2, 4), 1);
  assert.equal(F.prevIndex(0, 4), 0);
  assert.equal(F.isLast(3, 4), true);
  assert.equal(F.isLast(2, 4), false);
  assert.equal(F.isLast(0, 0), true);
});

test("progress counts the same done flags the tracker writes", () => {
  const entry = { results: { p1: { done: true }, a1: { done: true }, a2: { done: false }, r1: { done: true } } };
  assert.deepEqual(F.progress(session(), entry), { done: 3, total: 4, pct: 75 });
  assert.deepEqual(F.progress(session(), null), { done: 0, total: 4, pct: 0 });
  assert.deepEqual(F.progress({ phases: {} }, entry), { done: 0, total: 0, pct: 0 });
});
