"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const EN = require("../js/data/locale-en.js");
const LOCALES = {
  es: require("../js/data/locale-es.js"),
  fr: require("../js/data/locale-fr.js"),
  de: require("../js/data/locale-de.js"),
  pt: require("../js/data/locale-pt.js")
};

function loadWindow(relative) {
  const file = path.join(root, relative);
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const extras = loadWindow("js/data/exercise-extras.js").BR_EXERCISE_EXTRAS;
const base = Array.from(loadWindow("js/data/exercises.js").BR_EXERCISES);
const atp = Array.from(loadWindow("js/data/exercises-atp.js").BR_ATP_EXERCISES);
const doctrine = loadWindow("js/data/doctrine.js").BR_DOCTRINE;
const components = new Set(doctrine.components.map((c) => c.id));
const aftCodes = new Set(["MDL", "HRP", "SDC", "PLK", "2MR"]);

test("field-library extras satisfy the same exercise schema and stay disjoint", () => {
  assert.ok(extras && Array.isArray(extras.exercises));
  assert.ok(extras.exercises.length >= 20, "extra field library should be substantive");
  const known = new Set([...base, ...atp].map((e) => e.id));
  const seen = new Set();
  for (const ex of Array.from(extras.exercises)) {
    assert.ok(!known.has(ex.id), `${ex.id} collides with a doctrine exercise`);
    assert.ok(!seen.has(ex.id), `${ex.id} is duplicated`);
    seen.add(ex.id);
    for (const field of ["id", "name", "component", "equipment", "muscles", "programming", "safety", "source"]) {
      assert.equal(typeof ex[field], "string", `${ex.id}.${field} must be a string`);
      assert.ok(ex[field].trim().length > 0, `${ex.id}.${field} must be non-empty`);
    }
    assert.ok(Array.isArray(ex.cues) && ex.cues.length > 0, `${ex.id} needs cues`);
    assert.ok(components.has(ex.component), `${ex.id} has unknown component ${ex.component}`);
    assert.ok(Array.isArray(ex.aft) && ex.aft.every((code) => aftCodes.has(code)), `${ex.id} has bad AFT code`);
    assert.ok(!/^QUOTE|^PAR - adapted/.test(ex.source), `${ex.id} must not claim a doctrine citation`);
    assert.ok(ex.plate && ex.plate.src === `assets/plates/svg/${ex.id}.svg`, `${ex.id} needs its own SVG plate`);
    const plateFile = path.join(root, "assets/plates/svg", `${ex.id}.svg`);
    assert.ok(fs.existsSync(plateFile), `${ex.id} plate file missing`);
    assert.ok(fs.statSync(plateFile).size > 500, `${ex.id} plate looks empty`);
  }
});

test("field-library guides cover every extra and only valid targets", () => {
  const ids = new Set(extras.exercises.map((e) => e.id));
  const guideKeys = Object.keys(extras.guides || {});
  assert.deepEqual(Array.from(extras.exercises.filter((e) => !guideKeys.includes(e.id)).map((e) => e.id)), [], "extras without guides");
  assert.deepEqual(guideKeys.filter((id) => !ids.has(id)), [], "guides referencing unknown extras");
  const allowedTargets = new Set([
    "chest", "shoulders", "triceps", "biceps", "upper-back", "lower-back", "core",
    "obliques", "glutes", "quads", "hamstrings", "calves", "hip-flexors", "grip"
  ]);
  for (const [id, guide] of Object.entries(extras.guides)) {
    assert.ok(Array.isArray(guide.targets) && guide.targets.length, `${id} needs targets`);
    for (const target of guide.targets) assert.ok(allowedTargets.has(target), `${id} target ${target}`);
    assert.ok(guide.movement && guide.movement.start && guide.movement.action && guide.movement.finish, `${id} movement`);
    assert.ok(Array.isArray(guide.steps) && guide.steps.length >= 2, `${id} steps`);
    assert.ok(Array.isArray(guide.warnings) && guide.warnings.length >= 1, `${id} warnings`);
    assert.equal(guide.sourceStatus, "field-library", `${id} status`);
  }
});

test("locale packs are flat string maps whose keys all exist in English", () => {
  const enKeys = new Set(Object.keys(EN));
  for (const [tag, catalog] of Object.entries(LOCALES)) {
    for (const [key, value] of Object.entries(catalog)) {
      assert.equal(typeof value, "string", `${tag}.${key} must be a string`);
      assert.ok(enKeys.has(key), `${tag} has key missing from en: ${key}`);
    }
    for (let wd = 0; wd <= 6; wd++) {
      assert.equal(typeof catalog["weekday." + wd], "string", `${tag} lacks weekday.${wd}`);
      assert.notEqual(catalog["weekday." + wd], EN["weekday." + wd], `${tag} weekday.${wd} should be translated`);
    }
  }
  assert.equal(LOCALES.fr["weekday.0"], "lundi");
  assert.equal(LOCALES.de["weekday.0"], "Montag");
  assert.match(LOCALES.pt["weekday.0"], /segunda/);
});
