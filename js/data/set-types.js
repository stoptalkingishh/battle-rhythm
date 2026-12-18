"use strict";
/* Set types for Battle Rhythm logging: warm-up, working, drop, AMRAP, failure,
 * back-off. Pure helpers shared by the tracker, analytics and export paths.
 *
 * Stored set rows keep the legacy boolean `warmup` for old browsers/exports,
 * and add `type` (one of TYPES[].id). Every helper accepts either field so a
 * pre-set-type log reads exactly as it did before.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_SET_TYPES = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var TYPES = [
    { id: "normal", label: "Working", short: "W", countsVolume: true },
    { id: "warmup", label: "Warm-up", short: "WU", countsVolume: false },
    { id: "drop", label: "Drop set", short: "D", countsVolume: true },
    { id: "amrap", label: "AMRAP", short: "A", countsVolume: true },
    { id: "failure", label: "Failure", short: "F", countsVolume: true },
    { id: "backoff", label: "Back-off", short: "B", countsVolume: true }
  ];
  var IDS = TYPES.map(function (t) { return t.id; });
  var LABELS = {};
  TYPES.forEach(function (t) { LABELS[t.id] = t.label; });

  function normalizeType(v) {
    var s = String(v == null ? "" : v).trim().toLowerCase();
    if (s === "w") s = "normal";
    if (s === "wu" || s === "warmup" || s === "warm-up") s = "warmup";
    if (s === "amrap") s = "amrap";
    if (s === "drop" || s === "dropset" || s === "drop-set") s = "drop";
    if (s === "failure" || s === "fail") s = "failure";
    if (s === "backoff" || s === "back-off" || s === "backoff set") s = "backoff";
    return IDS.indexOf(s) === -1 ? "normal" : s;
  }

  /* Resolve a stored set (or planned item) to a set type. Legacy `warmup`
   * true wins unless an explicit non-normal type was supplied. */
  function typeOf(row) {
    if (!row) return "normal";
    if (row.type != null && String(row.type).trim() !== "") return normalizeType(row.type);
    if (row.warmup === true || row.phase === "warmup") return "warmup";
    return "normal";
  }

  function labelOf(type) { return LABELS[normalizeType(type)] || "Working"; }

  function isWarmup(row) { return typeOf(row) === "warmup"; }

  /* Does this row count toward working volume / PRs? Warm-up sets do not;
   * drop, AMRAP, failure and back-off sets are real training work. */
  function countsVolume(row) {
    var id = typeOf(row);
    for (var i = 0; i < TYPES.length; i++) {
      if (TYPES[i].id === id) return TYPES[i].countsVolume;
    }
    return true;
  }

  /* Build the canonical two-field pair to store on a set row. */
  function apply(row, type) {
    var id = normalizeType(type);
    var out = row || {};
    out.type = id;
    out.warmup = id === "warmup";
    return out;
  }

  function summary(rows) {
    var out = {};
    (rows || []).forEach(function (row) {
      var id = typeOf(row);
      out[id] = (out[id] || 0) + 1;
    });
    return out;
  }

  return {
    TYPES: TYPES,
    IDS: IDS.slice(),
    normalizeType: normalizeType,
    typeOf: typeOf,
    labelOf: labelOf,
    isWarmup: isWarmup,
    countsVolume: countsVolume,
    apply: apply,
    summary: summary
  };
});
