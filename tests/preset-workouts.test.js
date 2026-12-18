"use strict";
/* Validates the complete structured preset workouts (js/data/preset-workouts.js)
 * against the exercise/drill libraries, the Builder/tracker schema, and the
 * additive preset refresh path used by seedPresets(). */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const PLAN = require("../js/data/plan-share.js");
const TEXT = require("../js/data/session-text.js");

const root = path.resolve(__dirname, "..");
function loadWindow(relative) {
  const file = path.join(root, relative);
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const presetWindow = loadWindow("js/data/preset-workouts.js");
const presets = Array.from(presetWindow.BR_PRESET_WORKOUTS);
const presetsVersion = presetWindow.BR_PRESET_WORKOUTS_VERSION;
const exercises = [
  ...Array.from(loadWindow("js/data/exercises.js").BR_EXERCISES),
  ...Array.from(loadWindow("js/data/exercises-atp.js").BR_ATP_EXERCISES)
];
const exerciseIds = new Set(exercises.map((e) => e.id));
const drills = Array.from(loadWindow("js/data/doctrine.js").BR_DOCTRINE.drills);
const drillIds = new Set(drills.map((d) => d.id));
const components = new Set(Array.from(loadWindow("js/data/doctrine.js").BR_DOCTRINE.components).map((c) => c.id));
const machineValues = new Set(TEXT.MACHINE_OPTIONS.map((o) => o.value));
const PERIODS = new Set(PLAN.PERIODS);

const PHASES = ["prep", "activity", "recovery"];

function eachItem(fn) {
  presets.forEach((s) => {
    PHASES.forEach((pk) => {
      const phase = s.phases && s.phases[pk];
      assert.ok(phase && Array.isArray(phase.items), `${s.id}.phases.${pk} missing`);
      phase.items.forEach((item) => fn(s, pk, item));
    });
  });
}

test("all 20 presets are present with stable ids, version, and valid session metadata", () => {
  assert.equal(presets.length, 20);
  assert.equal(typeof presetsVersion, "number");
  assert.ok(presetsVersion >= 2, "content version is bumped for in-place preset refresh");
  const ids = presets.map((p) => p.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], "duplicate preset ids");
  const problems = [];
  presets.forEach((p) => {
    if (!p.name || typeof p.name !== "string") problems.push(`${p.id}: missing name`);
    if (!components.has(p.focus)) problems.push(`${p.id}: bad focus ${p.focus}`);
    if (!(p.rpe >= 1 && p.rpe <= 10)) problems.push(`${p.id}: bad rpe ${p.rpe}`);
    if (!(p.duration >= 10 && p.duration <= 600)) problems.push(`${p.id}: bad duration ${p.duration}`);
    if (!Array.isArray(p.tags) || !p.tags.length) problems.push(`${p.id}: no tags`);
    if (!(p.format === "session" || p.format === "circuit")) problems.push(`${p.id}: bad format ${p.format}`);
    if (!p.circuit || !(p.circuit.rounds >= 1)) problems.push(`${p.id}: bad circuit`);
    if (p.safetyConfirmed !== true) problems.push(`${p.id}: safety not confirmed`);
    if (!p.notes || p.notes.length > 2000) problems.push(`${p.id}: notes missing or too long (${(p.notes || "").length})`);
    PHASES.forEach((pk) => {
      if (!p.phases || !p.phases[pk] || !p.phases[pk].items || !p.phases[pk].items.length) {
        problems.push(`${p.id}: empty ${pk} phase`);
      }
    });
  });
  assert.deepEqual(problems, []);
});

test("every preset normalizes cleanly through the plan-share session whitelist", () => {
  presets.forEach((p) => {
    const n = PLAN.normalizeSession(p);
    assert.ok(n, `${p.id} dropped by normalizeSession`);
    assert.equal(n.id, p.id);
    assert.equal(n.name, p.name);
    assert.equal(n.notes, p.notes, `${p.id} notes would be truncated`);
    assert.equal(n.focus, p.focus);
    PHASES.forEach((pk) => {
      assert.equal(n.phases[pk].items.length, p.phases[pk].items.length, `${p.id}/${pk} item count changed`);
    });
  });
});

test("every exercise and drill ref resolves, machines are valid, and item ids are unique", () => {
  const badRefs = [];
  const badDrills = [];
  const badMachines = [];
  const longLabels = [];
  const seen = new Set();
  const dupes = new Set();
  eachItem((s, pk, item) => {
    if (seen.has(item.id)) dupes.add(item.id);
    seen.add(item.id);
    if (!item.label || item.label.length > 140) longLabels.push(`${s.id}/${item.id}`);
    if (item.type === "exercise") {
      if (item.ref && !exerciseIds.has(item.ref)) badRefs.push(`${s.id}/${item.id} -> ${item.ref}`);
      if (!machineValues.has(item.machine)) badMachines.push(`${s.id}/${item.id} -> ${item.machine}`);
    } else if (item.type === "drill") {
      if (!drillIds.has(item.ref)) badDrills.push(`${s.id}/${item.id} -> ${item.ref}`);
      if (item.machine && !machineValues.has(item.machine)) badMachines.push(`${s.id}/${item.id} -> ${item.machine}`);
    } else {
      badRefs.push(`${s.id}/${item.id}: bad type ${item.type}`);
    }
  });
  assert.deepEqual(badRefs, [], "unknown exercise refs");
  assert.deepEqual(badDrills, [], "unknown drill refs");
  assert.deepEqual(badMachines, [], "invalid machine values");
  assert.deepEqual(longLabels, [], "overlong item labels");
  assert.deepEqual([...dupes], [], "duplicate item ids");
  assert.ok(seen.size > 120, "presets should contain a full structured item set");
});

test("every activity item has a usable prescription and notes carry the structure", () => {
  const unprescribed = [];
  const notesProblems = [];
  presets.forEach((s) => {
    const activity = s.phases.activity.items;
    activity.forEach((it) => {
      const hasSetsReps = Boolean(it.sets && it.reps);
      const hasDuration = Boolean(it.duration);
      if (!hasSetsReps && !hasDuration) unprescribed.push(`${s.id}/${it.id} ${it.label}`);
      if (it.sets && it.reps && !it.rest) unprescribed.push(`${s.id}/${it.id} missing rest`);
    });
    ["Goal:", "How:", "Scaling:", "Alternate:", "Safety:"].forEach((label) => {
      if (s.notes.indexOf(label) === -1) notesProblems.push(`${s.id} notes missing ${label}`);
    });
  });
  assert.deepEqual(unprescribed, [], "activity items without sets/reps or duration, or sets without rest");
  assert.deepEqual(notesProblems, []);
});

test("structured fields are valid and key sessions expose modern training details", () => {
  eachItem((s, pk, item) => {
    if ("perside" in item && typeof item.perside !== "boolean") assert.fail(`${s.id}/${item.id} perside not boolean`);
    if ("bodyweight" in item && typeof item.bodyweight !== "boolean") assert.fail(`${s.id}/${item.id} bodyweight not boolean`);
    if ("mode" in item && !["reps", "time"].includes(item.mode)) assert.fail(`${s.id}/${item.id} mode ${item.mode}`);
    if ("superset" in item && typeof item.superset !== "string") assert.fail(`${s.id}/${item.id} superset not string`);
    if ("effort" in item && typeof item.effort !== "string") assert.fail(`${s.id}/${item.id} effort not string`);
  });
  const byId = (id) => presets.find((p) => p.id === id);
  const act = (id, needle) => byId(id).phases.activity.items.find((it) => it.label.includes(needle));

  assert.equal(act("pw-1-upper-strength", "Single-Arm Dumbbell Row").perside, true);
  assert.ok(act("pw-1-upper-strength", "Barbell Overhead Press").superset);
  assert.ok(act("pw-1-upper-strength", "Barbell Overhead Press").effort);
  assert.equal(act("pw-3-lower-strength", "Single-Leg RDL").perside, true);
  assert.equal(act("pw-7-lower-emphasis", "Dumbbell Rear Lunges").perside, true);
  assert.equal(act("pw-17-gym-strength", "Single-Arm Dumbbell Row").perside, true);
  assert.equal(act("pw-19-combatives", "Forward Lunge").perside, true);
  assert.equal(act("pw-20-profile-lowimpact", "Supine Bicycle (slow)").perside, true);
  assert.ok(machineValues.has(act("pw-17-gym-strength", "Bench Press").machine) && act("pw-17-gym-strength", "Bench Press").machine === "barbell");

  // Every strength session carries at least one effort target on a main lift.
  presets.filter((p) => p.focus === "muscular-strength").forEach((p) => {
    assert.ok(p.phases.activity.items.some((it) => it.effort), `${p.id} has no effort target`);
  });
});

test("mergePresetSessions seeds new presets, refreshes built-ins on version bump, and preserves custom data", () => {
  const custom = {
    id: "custom-session",
    name: "My Custom Session",
    duration: 30,
    focus: "muscular-strength",
    rpe: 6,
    format: "session",
    circuit: { rounds: 3, work: "45 sec", rest: "30 sec" },
    notes: "keep me",
    tags: ["Mine"],
    safetyConfirmed: true,
    phases: { prep: { items: [] }, activity: { items: [] }, recovery: { items: [] } }
  };
  const oldPreset = {
    id: "pw-1-upper-strength",
    name: "Workout 1 (Upper Body Strength)",
    duration: 60,
    focus: "muscular-strength",
    rpe: 8,
    format: "session",
    circuit: { rounds: 3, work: "45 sec", rest: "30 sec" },
    notes: "old flat version",
    tags: ["Old"],
    safetyConfirmed: true,
    phases: { prep: { items: [] }, activity: { items: [] }, recovery: { items: [] } }
  };
  const existing = [custom, oldPreset];
  const hidden = ["pw-19-combatives"];

  // First seed of this build: missing presets are added, old seeded copy is not
  // refreshed until the version bump signal is given, hidden preset is skipped.
  const first = PLAN.mergePresetSessions(existing, presets, { hidden, refresh: false });
  assert.equal(first.added, 18);
  assert.equal(first.refreshed, 0);
  assert.equal(first.sessions.length, 20);
  assert.deepEqual(first.sessions[0], custom, "custom session untouched");
  assert.equal(first.sessions[1].notes, "old flat version", "existing preset unchanged without refresh");
  assert.equal(first.sessions.some((s) => s.id === "pw-19-combatives"), false, "hidden preset not seeded");
  assert.equal(existing.length, 2, "input array not mutated");

  // Version bump: the already-seeded preset is refreshed in place; custom and
  // all other additions are unaffected.
  const second = PLAN.mergePresetSessions(existing, presets, { hidden, refresh: true });
  assert.equal(second.refreshed, 1);
  assert.equal(second.added, 18);
  assert.equal(second.sessions[0].id, "custom-session");
  assert.deepEqual(second.sessions[0], custom, "custom session untouched on refresh");
  assert.match(second.sessions[1].notes, /Goal:/, "seeded preset refreshed from new content");
  assert.equal(second.sessions[1].notes, PLAN.normalizeSession(presets[0]).notes);

  // Idempotent when nothing changed and no version bump is signalled.
  const third = PLAN.mergePresetSessions(second.sessions, presets, { hidden, refresh: false });
  assert.equal(third.added, 0);
  assert.equal(third.refreshed, 0);
  assert.equal(third.sessions.length, second.sessions.length);
});
