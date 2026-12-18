"use strict";
/* Pure sequencing for the one-exercise-at-a-time focus runner.
 *
 * The Tracker's normal view is a full session checklist. In a lane, on a
 * phone, with a clipboard in the other hand, that is a lot of scrolling. Focus
 * mode keeps the same session snapshot and the same results model but shows a
 * single step at a time; this module owns only the order, bounds and progress
 * maths so it can be tested without a DOM.
 *
 * Shape of a step:
 *   { phase: "prep"|"activity"|"recovery", phaseLabel, item, itemIndex }
 *
 * `item` is the builder item exactly as stored in the session snapshot, so the
 * runner can pass it straight to the existing result form and timer widgets.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_FOCUS_SESSION = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var PHASE_ORDER = ["prep", "activity", "recovery"];
  var PHASE_LABEL = { prep: "Preparation", activity: "Activity", recovery: "Recovery" };

  function isObj(v) { return v != null && typeof v === "object" && !Array.isArray(v); }

  /* Flatten a session's phases into an ordered list of runnable steps.
   * Empty phases and malformed items are skipped, never rendered as a blank
   * step. */
  function steps(session) {
    var out = [];
    if (!isObj(session) || !isObj(session.phases)) return out;
    PHASE_ORDER.forEach(function (key) {
      var phase = session.phases[key];
      if (!isObj(phase) || !Array.isArray(phase.items)) return;
      phase.items.forEach(function (item, i) {
        if (!isObj(item) || !item.id) return;
        out.push({
          phase: key,
          phaseLabel: phase.name || PHASE_LABEL[key],
          item: item,
          itemIndex: i
        });
      });
    });
    return out;
  }

  function clamp(index, length) {
    var n = parseInt(index, 10);
    if (!isFinite(n)) n = 0;
    if (!length || length < 1) return 0;
    return Math.min(length - 1, Math.max(0, n));
  }

  function stepAt(session, index) {
    var all = steps(session);
    if (!all.length) return null;
    return all[clamp(index, all.length)];
  }

  function nextIndex(index, length) {
    if (!length) return 0;
    return clamp(clamp(index, length) + 1, length);
  }

  function prevIndex(index, length) {
    if (!length) return 0;
    return clamp(clamp(index, length) - 1, length);
  }

  function isLast(index, length) {
    return !length || clamp(index, length) === length - 1;
  }

  /* Completed-item progress for the runner header. Uses the same `done` flag
   * the Tracker's checklist writes, so the two views never disagree. */
  function progress(session, entry) {
    var all = steps(session);
    var results = (entry && entry.results) || {};
    var done = 0;
    all.forEach(function (step) {
      var r = results[step.item.id];
      if (r && r.done === true) done++;
    });
    return {
      done: done,
      total: all.length,
      pct: all.length ? Math.round((done / all.length) * 100) : 0
    };
  }

  return {
    PHASE_ORDER: PHASE_ORDER,
    PHASE_LABEL: PHASE_LABEL,
    steps: steps,
    clamp: clamp,
    stepAt: stepAt,
    nextIndex: nextIndex,
    prevIndex: prevIndex,
    isLast: isLast,
    progress: progress
  };
});
