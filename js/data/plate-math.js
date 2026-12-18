"use strict";
/* Pure plate-loading and warm-up maths for the field-parity helpers.
 *
 * Reference behavior modeled on the plate calculators common to openGym and
 * GymMane, rewritten clean here for Battle Rhythm's no-build stack. No third-
 * party code or assets are copied.
 *
 * Why this is its own module: a field gym or a deployed armory rarely has the
 * full plate tree, and "what goes on each side" is the kind of arithmetic that
 * goes wrong under fatigue. The app can show the per-side load and a warm-up
 * ramp without a backend, a chart, or any DOM.
 *
 * Everything is unit-aware (lb/kg) and side-aware (a barbell load is symmetric).
 * Plate inventory is caller-supplied so a unit can enter only the plates it
 * actually has; the standard tree is the default.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_PLATE_MATH = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var UNITS = ["lb", "kg"];

  /* Common bars. The hex bar matters here because the AFT maximum deadlift
   * (MDL) is normally run on one, and its empty weight is not 45 lb. */
  var BARS = {
    lb: [
      { id: "barbell-45", label: "Barbell (45 lb)", weight: 45 },
      { id: "barbell-35", label: "Barbell (35 lb)", weight: 35 },
      { id: "hex-60", label: "Hex bar (60 lb)", weight: 60 },
      { id: "ez-25", label: "EZ curl bar (25 lb)", weight: 25 }
    ],
    kg: [
      { id: "barbell-20", label: "Barbell (20 kg)", weight: 20 },
      { id: "barbell-15", label: "Barbell (15 kg)", weight: 15 },
      { id: "hex-30", label: "Hex bar (30 kg)", weight: 30 }
    ]
  };

  /* Standard plate tree, largest first. */
  var PLATES = {
    lb: [45, 35, 25, 10, 5, 2.5],
    kg: [25, 20, 15, 10, 5, 2.5, 1.25]
  };

  /* Smallest change most gyms can make on the bar. Used to round a warm-up
   * percentage to a loadable number rather than an odd decimal. */
  var INCREMENT = { lb: 5, kg: 2.5 };

  /* FM 7-22 / MDL-style ramp: light technique sets before the working weight. */
  var DEFAULT_RAMP = [
    { pct: 0.25, reps: "8-10" },
    { pct: 0.4, reps: "6" },
    { pct: 0.5, reps: "4" }
  ];

  function isObj(v) { return v != null && typeof v === "object" && !Array.isArray(v); }
  function num(v) {
    var n = typeof v === "number" ? v : parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function unitOf(unit) { return unit === "kg" ? "kg" : "lb"; }

  function bars(unit) {
    return (BARS[unitOf(unit)] || BARS.lb).slice();
  }

  function defaultPlates(unit) {
    return (PLATES[unitOf(unit)] || PLATES.lb).slice();
  }

  function defaultBarWeight(unit) {
    var list = BARS[unitOf(unit)] || BARS.lb;
    return list.length ? list[0].weight : 45;
  }

  /* Round a load to the smallest change the bar can make. */
  function roundToIncrement(weight, unit, increment) {
    var u = unitOf(unit);
    var inc = num(increment) || INCREMENT[u];
    var n = num(weight);
    if (n <= 0 || inc <= 0) return 0;
    return round2(Math.round(n / inc) * inc);
  }

  /* Clean an inventory: finite, positive, unique, largest first. */
  function normalizeInventory(inventory, unit) {
    var src = Array.isArray(inventory) && inventory.length ? inventory : defaultPlates(unit);
    var seen = {};
    var out = [];
    src.forEach(function (p) {
      var n = num(p);
      if (n <= 0 || seen[n]) return;
      seen[n] = true;
      out.push(n);
    });
    return out.sort(function (a, b) { return b - a; });
  }

  /* Split a target total into plates per side.
   *
   * A barbell load is symmetric, so the maths is: perSide = (target - bar) / 2,
   * then greedy largest-first against the available tree. Greedy is exact for
   * the standard plate sets (each larger plate is at least twice the next one
   * in the common tree); when a custom inventory leaves a gap, `remainder`
   * reports how far the closest loadable total is from the target.
   *
   * Returns { ok, unit, barWeight, target, perSide: [numbers], loaded,
   * remainder, perSideText, error? }.
   */
  function platesPerSide(target, opts) {
    opts = isObj(opts) ? opts : {};
    var unit = unitOf(opts.unit);
    var bar = num(opts.barWeight) || defaultBarWeight(unit);
    var wanted = num(target);
    var inventory = normalizeInventory(opts.inventory, unit);
    var base = {
      ok: false,
      unit: unit,
      barWeight: bar,
      target: round2(wanted),
      perSide: [],
      loaded: bar,
      remainder: 0,
      perSideText: ""
    };

    if (wanted <= 0) {
      base.error = "Enter a target weight.";
      return base;
    }
    if (wanted < bar) {
      base.error = "Target is lighter than the bar.";
      return base;
    }

    var perSideRaw = (wanted - bar) / 2;
    var remaining = perSideRaw;
    var out = [];
    inventory.forEach(function (plate) {
      while (remaining + 1e-9 >= plate) {
        out.push(plate);
        remaining -= plate;
      }
    });

    var loaded = bar + 2 * (perSideRaw - remaining);
    var remainder = wanted - loaded;
    base.perSide = out;
    base.loaded = round2(loaded);
    base.remainder = round2(Math.abs(remainder) < 1e-9 ? 0 : remainder);
    base.perSideText = out.length ? out.join(" + ") : "bar only";
    base.ok = Math.abs(base.remainder) < 1e-9;
    return base;
  }

  /* A short warm-up ramp below the working weight.
   *
   * Defaults to the MDL-style 25% / 40% / 50% scheme. Each step is rounded to a
   * loadable increment and clamped to at least the empty bar and below the
   * working weight, so a very light working set produces no silly "warm-up"
   * equal to the work set.
   */
  function warmupRamp(workingWeight, opts) {
    opts = isObj(opts) ? opts : {};
    var unit = unitOf(opts.unit);
    var bar = num(opts.barWeight) || defaultBarWeight(unit);
    var working = num(workingWeight);
    if (working <= 0) return [];
    var inventory = normalizeInventory(opts.inventory, unit);
    var steps = Array.isArray(opts.steps) && opts.steps.length ? opts.steps : DEFAULT_RAMP;
    var inc = num(opts.increment) || INCREMENT[unit];
    var seen = {};
    var out = [];

    steps.forEach(function (step) {
      if (!isObj(step)) return;
      var pct = num(step.pct);
      if (pct <= 0) return;
      var raw = working * pct;
      var weight = roundToIncrement(raw, unit, inc);
      if (weight < bar) weight = bar;
      if (weight >= working) return;
      if (seen[weight]) return;
      seen[weight] = true;
      var load = platesPerSide(weight, { unit: unit, barWeight: bar, inventory: inventory });
      out.push({
        pct: pct,
        weight: weight,
        reps: String(step.reps || ""),
        perSide: load.perSide,
        perSideText: load.perSideText
      });
    });

    return out;
  }

  return {
    UNITS: UNITS,
    BARS: BARS,
    PLATES: PLATES,
    INCREMENT: INCREMENT,
    DEFAULT_RAMP: DEFAULT_RAMP,
    bars: bars,
    defaultPlates: defaultPlates,
    defaultBarWeight: defaultBarWeight,
    roundToIncrement: roundToIncrement,
    normalizeInventory: normalizeInventory,
    platesPerSide: platesPerSide,
    warmupRamp: warmupRamp
  };
});
