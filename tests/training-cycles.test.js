"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const CYC = require("../js/data/training-cycles.js");
const PLAN = require("../js/data/plan-share.js");

function session(id, sets, duration, rpe) {
  return {
    id, name: id, duration: duration || 60, focus: "muscular-strength", rpe: rpe || 8,
    format: "session", circuit: { rounds: 3, work: "45 sec", rest: "30 sec" }, notes: "",
    tags: [], safetyConfirmed: true,
    phases: {
      prep: { name: "Preparation", items: [{ id: "p", type: "drill", ref: "pd", label: "Prep", sets: "", reps: "", duration: "5 min", rest: "" }] },
      activity: { name: "Activity", items: [{ id: "a", type: "exercise", ref: "s1-deadlift", label: "Deadlift", sets: String(sets || 5), reps: "5", duration: "", rest: "120s", machine: "barbell" }] },
      recovery: { name: "Recovery", items: [{ id: "r", type: "drill", ref: "rd", label: "Recovery", sets: "", reps: "", duration: "5 min", rest: "" }] }
    }
  };
}

test("isDeloadWeek marks every Nth week", () => {
  assert.equal(CYC.isDeloadWeek(4, 4), true);
  assert.equal(CYC.isDeloadWeek(8, 4), true);
  assert.equal(CYC.isDeloadWeek(3, 4), false);
  assert.equal(CYC.isDeloadWeek(4, 0), false);
});

test("rotation cycles sessions across weekdays and inserts deload weeks", () => {
  const weeks = CYC.rotation(["a", "b", "c"], { weeks: 8, deloadEvery: 4 });
  assert.equal(weeks.length, 8);
  assert.equal(weeks[0].days[0].sessions[0], "a");
  assert.equal(weeks[0].days[1].sessions[0], "b");
  assert.equal(weeks[0].days[2].sessions[0], "c");
  assert.equal(weeks[0].days[3].sessions.length, 0);
  assert.equal(weeks[3].deload, true);
  assert.equal(weeks[3].phase, "Recovery");
  assert.equal(weeks[7].deload, true);
  assert.equal(weeks[3].days[0].sessions[0], "a", "rotation continues across deload weeks");
  assert.equal(weeks[1].days[0].sessions[0], "a", "three-session roster restarts each week");
});

test("rotation handles empty roster and caps weeks", () => {
  assert.deepEqual(CYC.rotation([], { weeks: 4 }), []);
  assert.equal(CYC.rotation(["a"], { weeks: 99 }).length, 52);
  assert.equal(CYC.rotation(["a", "b"], { weeks: 2, includeWeekends: true }).length, 2);
});

test("deloadSession halves working sets, cuts duration and caps RPE without mutation", () => {
  const base = session("heavy", 5, 60, 9);
  const copy = JSON.parse(JSON.stringify(base));
  const d = CYC.deloadSession(base);
  assert.deepEqual(base, copy, "input not mutated");
  assert.equal(d.id, "heavy-deload");
  assert.match(d.name, /Deload/);
  assert.equal(d.phases.activity.items[0].sets, "2");
  assert.equal(d.duration, 42);
  assert.equal(d.rpe, 6);
  assert.ok(d.tags.includes("Deload"));
  assert.equal(d.phases.prep.items[0].duration, "5 min", "drills untouched");
});

test("materialize emits valid plan-share sessions and regiments with deload copies", () => {
  const sessions = [session("a", 3), session("b", 5)];
  const out = CYC.materialize("Field Rotation", ["a", "b"], sessions, { weeks: 4, deloadEvery: 4 });
  assert.equal(out.regiments.length, 4);
  assert.equal(out.regiments[3].name, "Field Rotation - Week 4 (Deload)");
  assert.equal(out.regiments[3].period, "Recovery");
  assert.ok(out.sessions.some((s) => s.id === "a-deload"));
  assert.ok(out.sessions.some((s) => s.id === "b-deload"));
  out.sessions.forEach((s) => assert.ok(PLAN.normalizeSession(s), "session normalizes: " + s.id));
  out.regiments.forEach((r) => {
    assert.ok(PLAN.normalizeRegiment(r));
    assert.match(r.id, /^rotation-field-rotation-w\d$/);
  });
  const exported = PLAN.exportPlan(out.sessions, out.regiments);
  assert.equal(exported.regiments.length, 4);
  assert.equal(exported.sessions.length, 4);
});
