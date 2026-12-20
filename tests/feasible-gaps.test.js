"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PS = require("../js/data/plan-share.js");
const TS = require("../js/data/tracker-schema.js");
const SH = require("../js/data/set-history.js");
const EXP = require("../js/data/data-export.js");
const AFT = require("../js/data/aft-results.js");
const BW = require("../js/data/bodyweight.js");
const CUST = require("../js/data/custom-exercises.js");
const EN = require("../js/data/locale-en.js");

const root = path.resolve(__dirname, "..");
const CTX = { planShare: PS, trackerSchema: TS, aft: AFT, bodyweight: BW, custom: CUST };

const SESSION = {
  id: "s-link", name: "Link Session", duration: 30, focus: "muscular-strength", rpe: 7,
  format: "session", circuit: { rounds: 3, work: "45 sec", rest: "30 sec" }, notes: "", tags: ["t"], safetyConfirmed: true,
  phases: {
    prep: { name: "Preparation", items: [] },
    activity: { name: "Activity", items: [{ id: "i1", type: "exercise", ref: "s1-deadlift", label: "Deadlift", sets: "2", reps: "5", duration: "", rest: "60s", machine: "barbell", mode: "reps" }] },
    recovery: { name: "Recovery", items: [] }
  }
};

test("plan links encode/decode/import via URL fragment, including unicode", () => {
  const sessions = [SESSION, Object.assign({}, SESSION, { id: "s-uni", name: "Séance — Dos" })];
  const payload = PS.encodePlanLink(sessions, [{ id: "r1", name: "Régiment", period: "Base", days: [{ name: "Mon", sessions: ["s-link"] }] }]);
  assert.match(payload, /^[A-Za-z0-9_-]+$/);
  const text = PS.decodePlanLink("https://example.test/index.html#plan=" + payload);
  const doc = JSON.parse(text);
  assert.equal(doc.format, PS.FORMAT);
  assert.equal(doc.sessions.length, 2);
  assert.equal(doc.sessions[1].name, "Séance — Dos");
  const res = PS.importPlanLink("https://example.test/#plan=" + payload, { sessions: [], regiments: [] });
  assert.equal(res.added, 3);
  assert.equal(res.sessions.some((s) => s.name === "Link Session"), true);
});

test("plan link decoding rejects malformed payloads", () => {
  assert.throws(() => PS.decodePlanLink("#plan=not base64!"), /valid plan link/i);
  assert.throws(() => PS.decodePlanLink(""), /valid plan link/i);
  assert.throws(() => PS.decodePlanLink("#plan=%%%"), /valid plan link/i);
});

test("tracker schema preserves cardio mode, speed and per-set RPE/RIR summary", () => {
  const cardio = { id: "c1", type: "exercise", label: "Run", mode: "cardio", duration: "20 min" };
  TS.defaultItemFields(cardio);
  assert.equal(cardio.mode, "cardio");
  assert.equal(TS.resultKind(cardio), "cardio");
  assert.equal(TS.newResult(cardio).mode, "cardio");
  const sum = TS.actualSummary({
    actual: {
      sets: [{ weight: "185", reps: "5", rpe: "8", rir: "2" }],
      speed: "6 mph"
    }
  });
  assert.match(sum, /5 reps x 185 x RPE 8 x RIR 2/);
  assert.match(sum, /@ 6 mph/);
});

test("set-history adapts per-set effort into rpe/rir rows", () => {
  const rows = SH.setsFromActual({ sets: [{ weight: "185", reps: "5", rpe: "8", rir: "2" }] });
  assert.equal(rows[0].rpe, 8);
  assert.equal(rows[0].rir, 2);
  const plain = SH.setsFromActual({ sets: [{ weight: "135", reps: "8" }] });
  assert.equal("rpe" in plain[0], false);
  assert.equal("rir" in plain[0], false);
});

test("data export round-trips per-set effort, cardio speed, modes and preferences", () => {
  const entry = TS.newEntry(SESSION);
  entry.complete = true;
  entry.results.i1.done = true;
  entry.results.i1.actual.sets = [{ weight: "185", reps: "5", warmup: false, rpe: "8", rir: "2", type: "drop" }];
  entry.results.i1.actual.speed = "6 mph";
  const env = EXP.buildExport({
    sessions: [SESSION], regiments: [],
    tracker: { schemaVersion: TS.SCHEMA_VERSION, "2026-04-06": { sessions: { "s-link": entry } } },
    aftResults: [], bodyweight: [], groups: [], customExercises: [],
    settings: { unit: "kg", formula: "brzycki", effortScale: "rir" }
  }, CTX);
  const parsed = EXP.parseImport(JSON.stringify(env), CTX);
  assert.equal(parsed.ok, true, parsed.error);
  const col = parsed.data.collections;
  const set = col.tracker["2026-04-06"].sessions["s-link"].results.i1.actual.sets[0];
  assert.equal(set.rpe, "8");
  assert.equal(set.rir, "2");
  assert.equal(set.type, "drop");
  assert.equal(col.tracker["2026-04-06"].sessions["s-link"].results.i1.actual.speed, "6 mph");
  assert.equal(col.tracker["2026-04-06"].sessions["s-link"].snapshot.phases.activity.items[0].mode, "reps");
  assert.deepEqual(col.settings, { unit: "kg", formula: "brzycki", effortScale: "rir" });
});

test("every static data-i18n key in index.html and every app.js t() key exists in English", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const app = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
  const indexKeys = new Set();
  for (const m of html.matchAll(/data-i18n(?:-placeholder|-aria|-title)?="([^"]+)"/g)) indexKeys.add(m[1]);
  const missingIndex = [...indexKeys].filter((k) => typeof EN[k] !== "string");
  assert.deepEqual(missingIndex, [], "index.html translation keys missing from locale-en.js");
  const used = new Set();
  for (const m of app.matchAll(/\bt\("([^"]+)"/g)) {
    if (!m[1].startsWith("weekday.")) used.add(m[1]);
  }
  const missingApp = [...used].filter((k) => typeof EN[k] !== "string");
  assert.deepEqual(missingApp, [], "app.js t() keys missing from locale-en.js");
  /* Static data-i18n elements must not wrap child controls: applyStaticTranslations
   * sets textContent, which would wipe nested inputs/links. */
  assert.equal(/<label[^>]*data-i18n="[^"]*(?:import|share)[^"]*"[^>]*>[\s\S]*?<input/.test(html), false);
});
