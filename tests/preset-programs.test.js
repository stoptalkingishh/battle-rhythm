"use strict";
/* Cross-reference and behavior tests for the preset program catalog
 * (js/data/preset-programs.js): every program week and day must point at a
 * real preset session, use a doctrine period, and materialize into valid saved
 * regiments without clobbering existing ones. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const PROG = require("../js/data/preset-programs.js");
const PLAN = require("../js/data/plan-share.js");

const root = path.resolve(__dirname, "..");
function loadWindow(relative) {
  const file = path.join(root, relative);
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const presets = Array.from(loadWindow("js/data/preset-workouts.js").BR_PRESET_WORKOUTS);
const presetIds = new Set(presets.map((p) => p.id));
const presetNames = {};
presets.forEach((p) => { presetNames[p.id] = p.name; });
const doctrine = loadWindow("js/data/doctrine.js").BR_DOCTRINE;
const componentIds = new Set(Array.from(doctrine.components).map((c) => c.id));
const periodNames = new Set(Array.from(doctrine.programming.periods).map((p) => p.name));
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

test("program catalog has unique ids, valid metadata, and doctrine periods", () => {
  assert.ok(PROG.PROGRAMS.length >= 3, "expected the core program catalog");
  assert.equal(PROG.PROGRAMS.length, 10);
  const names = PROG.PROGRAMS.map((p) => p.name);
  ["Maximal Strength & Durability", "Army School Prep: Selection Foundation", "Ranger & RASP Prep",
    "Airborne, Air Assault & Pathfinder Prep", "Mountain & Cold-Weather Course Prep",
    "Jungle & Hot-Weather Course Prep"].forEach((name) => assert.ok(names.includes(name), `missing program ${name}`));
  const ids = PROG.PROGRAMS.map((p) => p.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], "duplicate program ids");
  assert.deepEqual(PROG.WEEKDAY_ORDER, WEEKDAYS);
  PROG.PROGRAMS.forEach((p) => {
    assert.ok(p.name && p.goal && p.who && p.equipment && p.progression && p.scaling && p.safety, `${p.id} missing copy`);
    assert.ok(p.weekCount >= 2, `${p.id} should be multi-week`);
    assert.equal(p.schedule.length, p.weekCount, `${p.id} weekCount must match schedule`);
    assert.equal(p.daysPerWeek, 4, `${p.id} declared days/week`);
    assert.ok(Array.isArray(p.components) && p.components.length, `${p.id} components`);
    p.components.forEach((c) => assert.ok(componentIds.has(c), `${p.id} bad component ${c}`));
    assert.ok(Array.isArray(p.tags) && p.tags.length, `${p.id} tags`);
    p.schedule.forEach((week, i) => {
      assert.equal(week.week, i + 1, `${p.id} weeks sequential`);
      assert.ok(periodNames.has(week.period), `${p.id} W${week.week} bad period ${week.period}`);
      assert.ok(PLAN.PERIODS.includes(week.period), `${p.id} W${week.week} period not storable`);
      assert.ok(week.focus && week.notes, `${p.id} W${week.week} missing focus/notes`);
      assert.equal(week.days.length, p.daysPerWeek, `${p.id} W${week.week} day count`);
      const seenDays = new Set();
      week.days.forEach((d) => {
        assert.ok(WEEKDAYS.includes(d.day), `${p.id} W${week.week} bad weekday ${d.day}`);
        assert.equal(seenDays.has(d.day), false, `${p.id} W${week.week} duplicate day ${d.day}`);
        seenDays.add(d.day);
        assert.ok(presetIds.has(d.sessionRef), `${p.id} W${week.week} ${d.day} unknown session ${d.sessionRef}`);
        assert.ok(d.cue && typeof d.cue === "string", `${p.id} W${week.week} ${d.day} missing cue`);
      });
    });
  });
});

test("every preset is used by a program or listed as a standalone extra", () => {
  const used = new Set();
  PROG.PROGRAMS.forEach((p) => {
    PROG.sessionRefs(p).forEach((ref) => {
      assert.ok(presetIds.has(ref), `program ${p.id} references unknown session ${ref}`);
      used.add(ref);
    });
  });
  const standaloneRefs = new Set();
  PROG.STANDALONE.forEach((entry) => {
    assert.ok(presetIds.has(entry.sessionRef), `standalone references unknown session ${entry.sessionRef}`);
    assert.ok(entry.why && entry.why.length > 10, `${entry.sessionRef} needs a reason`);
    assert.equal(standaloneRefs.has(entry.sessionRef), false, `duplicate standalone ${entry.sessionRef}`);
    assert.equal(used.has(entry.sessionRef), false, `${entry.sessionRef} is both standalone and in a program`);
    standaloneRefs.add(entry.sessionRef);
  });
  const uncovered = presets.map((p) => p.id).filter((id) => !used.has(id) && !standaloneRefs.has(id));
  assert.deepEqual(uncovered, [], "presets not offered by any program or standalone entry");
  assert.equal(used.size + standaloneRefs.size, presets.length);
});

test("weekRegiment materializes one valid saved regiment per week", () => {
  PROG.PROGRAMS.forEach((p) => {
    assert.equal(PROG.regimentsFor(p).length, p.weekCount);
    p.schedule.forEach((week) => {
      const r = PROG.weekRegiment(p, week.week);
      assert.ok(r, `${p.id} W${week.week}`);
      assert.equal(r.id, `${p.id}-w${week.week}`);
      assert.ok(r.name.length <= 80, `${r.name} exceeds plan-share name limit`);
      assert.equal(r.period, week.period);
      assert.deepEqual(r.days.map((d) => d.name), WEEKDAYS);
      r.days.forEach((day) => {
        day.sessions.forEach((ref) => {
          assert.ok(presetIds.has(ref), `${r.id}/${day.name} unknown session ${ref}`);
          assert.ok(PLAN.normalizeRegiment(r), `${r.id} must normalize`);
        });
      });
      const scheduled = r.days.flatMap((d) => d.sessions).sort();
      const expected = week.days.map((d) => d.sessionRef).sort();
      assert.deepEqual(scheduled, expected, `${r.id} placed sessions on wrong days`);
      const normalized = PLAN.normalizeRegiment(r);
      assert.equal(normalized.id, r.id);
      assert.equal(normalized.name, r.name);
      assert.equal(normalized.period, r.period);
      assert.deepEqual(normalized.days.map((d) => ({ name: d.name, sessions: d.sessions })), r.days);
    });
    assert.equal(PROG.weekRegiment(p, 99), null, "unknown week returns null");
  });
});

test("mergeRegiments is additive, idempotent, and never overwrites existing regiments", () => {
  const program = PROG.PROGRAMS[0];
  const generated = PROG.regimentsFor(program);
  const custom = { id: "custom-reg", name: "My Regiment", period: "Base", days: [{ name: "Mon", sessions: [] }] };
  const edited = { id: generated[0].id, name: "My Edited Week 1", period: "Base", days: [{ name: "Mon", sessions: [] }] };
  const existing = [custom, edited];
  const first = PROG.mergeRegiments(existing, program);
  assert.equal(first.added, program.weekCount - 1);
  assert.equal(first.skipped, 1);
  assert.equal(existing.length, 2, "input not mutated");
  assert.equal(first.regiments.length, 2 + program.weekCount - 1);
  assert.deepEqual(first.regiments[0], custom);
  assert.deepEqual(first.regiments[1], edited, "existing matching regiment left untouched");
  const addedIds = first.regiments.slice(2).map((r) => r.id);
  assert.deepEqual(addedIds, generated.slice(1).map((r) => r.id));

  const second = PROG.mergeRegiments(first.regiments, program);
  assert.equal(second.added, 0);
  assert.equal(second.skipped, program.weekCount);
  assert.equal(second.regiments.length, first.regiments.length);

  // Every program can be materialized into a valid plan-share export.
  PROG.PROGRAMS.forEach((p) => {
    const all = PROG.mergeRegiments([], p).regiments;
    const doc = PLAN.exportPlan(presets, all);
    assert.equal(doc.regiments.length, p.weekCount);
    assert.equal(doc.sessions.length, presets.length);
  });
});

test("program plain text includes goal, weeks, days, and resolved session names", () => {
  const p = PROG.PROGRAMS[1];
  const text = PROG.text(p, (ref) => presetNames[ref] || ref);
  assert.ok(text.includes("BATTLE RHYTHM - PROGRAM"));
  assert.ok(text.includes(p.name.toUpperCase()));
  assert.ok(text.includes("Goal: " + p.goal));
  assert.ok(text.includes("Scaling: " + p.scaling));
  assert.ok(text.includes("Safety: " + p.safety));
  p.schedule.forEach((week) => {
    assert.ok(text.includes("WEEK " + week.week + " (" + week.period + ")"));
    week.days.forEach((d) => {
      assert.ok(text.includes(d.day + " - " + presetNames[d.sessionRef]));
      assert.ok(text.includes(d.cue));
    });
  });
  const fallback = PROG.text(p);
  assert.ok(fallback.includes(p.schedule[0].days[0].sessionRef), "resolver fallback prints the ref");
  assert.equal(PROG.text(null), "");
});
