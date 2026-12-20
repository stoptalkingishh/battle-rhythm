"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const SP = require("../js/data/session-picker.js");

const PRESET = {
  id: "pw-1", name: "Workout 1 (Upper Body Strength)", duration: 60, focus: "muscular-strength",
  tags: ["Upper Body", "Gym"], phases: { activity: { items: [{ label: "Barbell Bench Press", machine: "barbell" }] } }
};
const CUSTOM = {
  id: "s-1", name: "Ruck & Core", duration: 30, focus: "aerobic-endurance",
  tags: ["Ruck"], phases: { activity: { items: [{ label: "Ruck March", ref: "ruck" }] } }
};
const isPreset = (s) => s.id.startsWith("pw-");

test("filterSessions searches names, tags, focus, duration and items", () => {
  const list = [PRESET, CUSTOM];
  assert.equal(SP.filterSessions(list, { query: "bench press" })[0].id, "pw-1");
  assert.equal(SP.filterSessions(list, { query: "ruck" })[0].id, "s-1");
  assert.equal(SP.filterSessions(list, { query: "60" })[0].id, "pw-1");
  assert.equal(SP.filterSessions(list, { query: "muscular" })[0].id, "pw-1");
  assert.equal(SP.filterSessions(list, { query: "nothing" }).length, 0);
  assert.equal(SP.filterSessions(list, {}).length, 2);
});

test("filterSessions applies source and focus categories", () => {
  const list = [PRESET, CUSTOM];
  assert.deepEqual(SP.filterSessions(list, { category: "preset", isPreset }).map((s) => s.id), ["pw-1"]);
  assert.deepEqual(SP.filterSessions(list, { category: "custom", isPreset }).map((s) => s.id), ["s-1"]);
  assert.deepEqual(SP.filterSessions(list, { category: "aerobic-endurance", isPreset }).map((s) => s.id), ["s-1"]);
  assert.equal(SP.filterSessions(list, { category: "preset", query: "ruck", isPreset }).length, 0);
});

test("titleParts strips Workout N prefixes only for presets and keeps IDs stable", () => {
  assert.equal(SP.displayTitle(PRESET, true), "Upper Body Strength");
  assert.equal(SP.titleParts(PRESET, true).ref, "Workout 1");
  assert.equal(SP.titleParts(PRESET, true).index, 1);
  assert.equal(PRESET.id, "pw-1", "helper never mutates input");
  assert.equal(PRESET.name, "Workout 1 (Upper Body Strength)");
  const personal = { id: "s2", name: "Workout 1 (My Custom Name)" };
  assert.equal(SP.displayTitle(personal, false), "Workout 1 (My Custom Name)");
  assert.equal(SP.titleParts(personal, false).ref, "");
  assert.equal(SP.displayTitle({ id: "x", name: "Plain" }, true), "Plain");
});
