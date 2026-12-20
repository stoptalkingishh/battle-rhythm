"use strict";
/* Validates the bundled 4-week strength & conditioning import file
 * (presets/four-week-strength-conditioning.plan.json) against the real plan
 * format, the exercise library, and the tracker/Builder schema. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const PS = require("../js/data/plan-share.js");
const TEXT = require("../js/data/session-text.js");

const root = path.resolve(__dirname, "..");
const planPath = path.join(root, "presets/four-week-strength-conditioning.plan.json");
const planText = fs.readFileSync(planPath, "utf8");
const doc = JSON.parse(planText);

function loadWindow(relative) {
  const file = path.join(root, relative);
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const allExercises = [
  ...Array.from(loadWindow("js/data/exercises.js").BR_EXERCISES),
  ...Array.from(loadWindow("js/data/exercises-atp.js").BR_ATP_EXERCISES)
];
const exerciseIds = new Set(allExercises.map((e) => e.id));
const machineValues = new Set(TEXT.MACHINE_OPTIONS.map((o) => o.value));

function sessionById(imported, id) {
  return imported.sessions.find((s) => s.id === id);
}
function itemsOf(session) {
  return session.phases.activity.items;
}
function byLabel(session, pattern) {
  return itemsOf(session).find((it) => pattern.test(it.label));
}

test("plan file is valid Battle Rhythm plan JSON and imports as a new block", () => {
  assert.deepEqual(Object.keys(doc).sort(), ["exportedAt", "format", "regiments", "sessions", "tags", "version"]);
  assert.equal(doc.format, PS.FORMAT);
  assert.equal(doc.version, PS.VERSION);
  assert.equal(doc.sessions.length, 13, "12 lifting sessions + 1 base-block run");
  assert.equal(doc.regiments.length, 4, "one regiment per week");
  const res = PS.importPlan(planText, { sessions: [], regiments: [] });
  assert.equal(res.added, 17);
  assert.equal(res.sessions.length, 13);
  assert.equal(res.regiments.length, 4);
});

test("every exercise ref resolves and every machine value is in the Builder vocabulary", () => {
  const res = PS.importPlan(planText, { sessions: [], regiments: [] });
  const missingRefs = [];
  const badMachines = [];
  const duplicateItemIds = new Set();
  const seenIds = new Set();
  for (const s of res.sessions) {
    for (const phaseKey of PS.PHASE_ORDER) {
      const phase = s.phases[phaseKey];
      for (const item of phase.items) {
        if (item.type === "exercise" && item.ref && !exerciseIds.has(item.ref)) {
          missingRefs.push(`${s.id}/${item.id} -> ${item.ref}`);
        }
        if (!machineValues.has(item.machine)) {
          badMachines.push(`${s.id}/${item.id} -> ${item.machine}`);
        }
        if (seenIds.has(item.id)) duplicateItemIds.add(item.id);
        seenIds.add(item.id);
      }
    }
  }
  assert.deepEqual(missingRefs, []);
  assert.deepEqual(badMachines, []);
  assert.deepEqual([...duplicateItemIds], []);
});

test("Weeks 1-2 render the base block (3x8 @ 67.5% anchors, accessories, warmup/cooldown)", () => {
  const imported = PS.importPlan(planText, { sessions: [], regiments: [] });
  for (const week of [1, 2]) {
    const d1 = sessionById(imported, `sc4-w${week}d1`);
    const d2 = sessionById(imported, `sc4-w${week}d2`);
    const d3 = sessionById(imported, `sc4-w${week}d3`);

    const bench = byLabel(d1, /^Bench Press/);
    assert.equal(bench.sets, "3");
    assert.equal(bench.reps, "8");
    assert.match(bench.label, /67\.5%/);
    assert.equal(byLabel(d1, /Incline Dumbbell Bench Press/).sets, "4");
    assert.equal(byLabel(d1, /Tricep Extensions/).sets, "3");
    assert.equal(byLabel(d1, /Cable Rear Delt Fly/).sets, "3");

    const squat = byLabel(d2, /^Back Squat/);
    assert.equal(squat.sets, "3");
    assert.equal(squat.reps, "8");
    assert.match(squat.label, /67\.5%/);
    assert.equal(byLabel(d2, /Lunges/).perside, true);
    assert.equal(byLabel(d2, /Seated Calf Extension/).sets, "4");

    const press = byLabel(d3, /^Military Press/);
    assert.equal(press.sets, "3");
    assert.equal(press.reps, "8");
    assert.match(press.label, /67\.5%/);
    assert.equal(byLabel(d3, /Dumbbell Bicep Curl/).perside, true);
    assert.equal(byLabel(d3, /^Abs/).sets, "3");

    assert.equal(d1.phases.prep.items.length, 1, "pre-workout stretch warmup is surfaced");
    assert.ok(d1.phases.prep.items[0].label.includes("Warmup"));
    assert.equal(d2.phases.recovery.items.length, 1, "optional post-workout cooldown is surfaced");
    assert.ok(d2.phases.recovery.items[0].label.includes("Cooldown"));
    assert.equal(d3.phases.prep.items.length, 1);
  }
  assert.match(sessionById(imported, "sc4-w1d1").notes, /RPE 7/);
  assert.match(sessionById(imported, "sc4-w1d1").notes, /double-discounted/);
});

test("Weeks 3-4 render the progression block with the Week 4 anchor bump", () => {
  const imported = PS.importPlan(planText, { sessions: [], regiments: [] });

  for (const [id, pct] of [["sc4-w3d1", "72.5%"], ["sc4-w3d2", "72.5%"], ["sc4-w3d3", "70%"]]) {
    const anchor = itemsOf(sessionById(imported, id))[0];
    assert.equal(anchor.sets, "3");
    assert.equal(anchor.reps, "6");
    assert.ok(anchor.label.includes(pct), id + " anchor " + anchor.label);
  }
  // Week 4 bumps 72.5 -> 75 and 70 -> 72.5 on primary anchors.
  for (const [id, pct] of [["sc4-w4d1", "75%"], ["sc4-w4d2", "75%"], ["sc4-w4d3", "72.5%"]]) {
    const anchor = itemsOf(sessionById(imported, id))[0];
    assert.equal(anchor.sets, "3");
    assert.equal(anchor.reps, "6");
    assert.ok(anchor.label.includes(pct), id + " anchor " + anchor.label);
  }
  // Updated accessory variations.
  assert.ok(byLabel(sessionById(imported, "sc4-w3d1"), /Incline Barbell Bench Press/));
  assert.ok(byLabel(sessionById(imported, "sc4-w3d2"), /Leg Extension/));
  assert.ok(byLabel(sessionById(imported, "sc4-w3d3"), /Cable Row/));
  assert.equal(byLabel(sessionById(imported, "sc4-w3d3"), /Hammer Curl/).perside, true);
  assert.ok(byLabel(sessionById(imported, "sc4-w4d3"), /Hammer Curl/));
  assert.match(sessionById(imported, "sc4-w4d1").notes, /72\.5% → 75%/);
});

test("regiments map Day 1-3 and the base 1x/week run onto weekdays", () => {
  const imported = PS.importPlan(planText, { sessions: [], regiments: [] });
  const regs = imported.regiments;
  const daysWithSessions = (r) => Object.fromEntries(
    r.days.filter((d) => d.sessions.length).map((d) => [d.name, d.sessions])
  );
  for (const r of regs) assert.ok(PS.PERIODS.includes(r.period), r.name + " period " + r.period);

  assert.deepEqual(daysWithSessions(regs[0]), {
    Mon: ["sc4-w1d1"], Wed: ["sc4-w1d2"], Fri: ["sc4-w1d3"], Sat: ["sc4-run-base"]
  });
  assert.deepEqual(daysWithSessions(regs[1]), {
    Mon: ["sc4-w2d1"], Wed: ["sc4-w2d2"], Fri: ["sc4-w2d3"], Sat: ["sc4-run-base"]
  });
  assert.deepEqual(daysWithSessions(regs[2]), {
    Mon: ["sc4-w3d1"], Wed: ["sc4-w3d2"], Fri: ["sc4-w3d3"]
  });
  assert.deepEqual(daysWithSessions(regs[3]), {
    Mon: ["sc4-w4d1"], Wed: ["sc4-w4d2"], Fri: ["sc4-w4d3"]
  });
  const run = sessionById(imported, regs[0].days.find((d) => d.name === "Sat").sessions[0]);
  assert.equal(run.focus, "aerobic-endurance");
  assert.match(run.notes, /Run 1x\/week/);
});

test("importing is additive, idempotent, and never touches existing sessions, regiments, or logs", () => {
  const current = {
    sessions: [{
      id: "existing-session", name: "Existing Session", duration: 45, focus: "muscular-strength",
      rpe: 7, format: "session", circuit: { rounds: 3, work: "45 sec", rest: "30 sec" },
      notes: "keep", tags: ["mine"], safetyConfirmed: true,
      phases: { prep: { name: "Preparation", items: [] }, activity: { name: "Activity", items: [] }, recovery: { name: "Recovery", items: [] } }
    }],
    regiments: [{ id: "existing-reg", name: "Existing Regiment", period: "Base", days: [{ name: "Mon", sessions: ["existing-session"] }] }]
  };
  const first = PS.importPlan(planText, current);
  assert.equal(first.added, 17);
  assert.deepEqual(first.sessions[0], current.sessions[0], "existing session untouched");
  assert.deepEqual(first.regiments[0], current.regiments[0], "existing regiment untouched");
  const second = PS.importPlan(planText, { sessions: first.sessions, regiments: first.regiments });
  assert.equal(second.added, 0, "re-import adds nothing and overwrites nothing");
  assert.equal(second.sessions.length, 14);
  assert.equal(second.regiments.length, 5);
  assert.equal("tracker" in doc, false, "plan carry only sessions/regiments, never workout logs");
  assert.equal("logs" in doc, false);
});
