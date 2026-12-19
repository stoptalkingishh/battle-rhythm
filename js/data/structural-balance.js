"use strict";
/* Structural balance ratios between major lifts (window.BR_STRUCTURAL_BALANCE).
 *
 * Compares estimated 1RMs against the bench press using commonly cited
 * strength-coach ratios (squat, deadlift, overhead press, row). These are
 * general training heuristics, not doctrine or medical standards.
 *
 * Input:  { bench, squat, deadlift, press, row } (any may be missing / 0)
 * Output: { ok, bench, rows: [{ id, value, ratio, min, max, status }], weakest }
 *   status is "balanced", "weak" (below range), "strong" (above range) or
 *   "missing" (no estimate for that lift).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_STRUCTURAL_BALANCE = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var BENCHMARKS = [
    { id: "squat", min: 1.25, max: 1.6 },
    { id: "deadlift", min: 1.4, max: 1.9 },
    { id: "press", min: 0.55, max: 0.75 },
    { id: "row", min: 0.75, max: 1.05 }
  ];

  function analyze(lifts) {
    lifts = lifts || {};
    var bench = Number(lifts.bench) || 0;
    if (!(bench > 0)) {
      return {
        ok: false,
        bench: 0,
        rows: BENCHMARKS.map(function (b) {
          return { id: b.id, value: Number(lifts[b.id]) || 0, ratio: null, min: b.min, max: b.max, status: "missing" };
        }),
        weakest: null
      };
    }
    var rows = BENCHMARKS.map(function (b) {
      var value = Number(lifts[b.id]) || 0;
      if (!(value > 0)) {
        return { id: b.id, value: 0, ratio: null, min: b.min, max: b.max, status: "missing" };
      }
      var ratio = Math.round((value / bench) * 100) / 100;
      var status = ratio < b.min ? "weak" : ratio > b.max ? "strong" : "balanced";
      return { id: b.id, value: value, ratio: ratio, min: b.min, max: b.max, status: status };
    });
    var weakest = null;
    rows.forEach(function (r) {
      if (r.status !== "weak") return;
      var deficit = 1 - r.ratio / r.min;
      if (!weakest || deficit > weakest.deficit) weakest = { id: r.id, deficit: deficit };
    });
    return {
      ok: true,
      bench: bench,
      rows: rows,
      weakest: weakest ? weakest.id : null
    };
  }

  /* Build the lift map from a solved set of exercise 1RMs and a matcher list:
   * lifts = [{ id, name?, est }] where id is the canonical key. The helper is
   * intentionally tiny so the app can aggregate multiple exercise variants. */
  function bestByKey(entries) {
    var out = {};
    (entries || []).forEach(function (e) {
      if (!e || !e.id) return;
      var value = Number(e.est) || 0;
      if (value > (out[e.id] || 0)) out[e.id] = value;
    });
    return out;
  }

  return {
    BENCHMARKS: BENCHMARKS,
    analyze: analyze,
    bestByKey: bestByKey
  };
});
