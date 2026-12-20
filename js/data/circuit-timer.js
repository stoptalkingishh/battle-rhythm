"use strict";
/* Pure work/rest circuit timer plan + lookup helpers (window.BR_CIRCUIT_TIMER).
 *
 * A circuit is a deterministic sequence of segments:
 *   work round 1 -> rest -> work round 2 -> rest -> ... -> work round N
 * (no trailing rest after the final round). The UI derives everything from a
 * wall-clock elapsed time with at(plan, elapsedMs), so a paused tab or a
 * throttled interval cannot drift the countdown.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_CIRCUIT_TIMER = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var MAX_ROUNDS = 50;
  var MAX_SECONDS = 3600;

  function clampInt(v, min, max, dflt) {
    var n = parseInt(v, 10);
    if (!isFinite(n)) return dflt;
    return Math.min(max, Math.max(min, n));
  }

  /* { rounds, work, rest } seconds, bounded to sane values. */
  function normalizeConfig(cfg) {
    cfg = cfg || {};
    return {
      rounds: clampInt(cfg.rounds, 1, MAX_ROUNDS, 3),
      work: clampInt(cfg.work, 5, MAX_SECONDS, 45),
      rest: clampInt(cfg.rest, 0, MAX_SECONDS, 30)
    };
  }

  function format(ms) {
    var total = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* Expand a config into segments with absolute [startMs, endMs) windows. */
  function createPlan(cfg) {
    var c = normalizeConfig(cfg);
    var segments = [];
    var cursor = 0;
    for (var round = 1; round <= c.rounds; round++) {
      segments.push({ kind: "work", round: round, seconds: c.work, startMs: cursor * 1000, endMs: (cursor + c.work) * 1000 });
      cursor += c.work;
      if (round < c.rounds && c.rest > 0) {
        segments.push({ kind: "rest", round: round, seconds: c.rest, startMs: cursor * 1000, endMs: (cursor + c.rest) * 1000 });
        cursor += c.rest;
      }
    }
    return { rounds: c.rounds, work: c.work, rest: c.rest, totalMs: cursor * 1000, segments: segments };
  }

  /* State at a given elapsed time (drift-free; clamped to [0, totalMs]). */
  function at(plan, elapsedMs) {
    if (!plan || !plan.segments || !plan.segments.length) return null;
    var elapsed = Math.max(0, Math.min(Number(elapsedMs) || 0, plan.totalMs));
    var last = plan.segments[plan.segments.length - 1];
    if (elapsed >= plan.totalMs) {
      return {
        done: true, elapsedMs: plan.totalMs, segment: last, kind: last.kind, round: last.round,
        remainingMs: 0, remainingSec: 0, roundsCompleted: plan.rounds, totalRounds: plan.rounds
      };
    }
    var seg = plan.segments[0];
    for (var i = 0; i < plan.segments.length; i++) {
      if (elapsed >= plan.segments[i].startMs && elapsed < plan.segments[i].endMs) {
        seg = plan.segments[i];
        break;
      }
    }
    var doneRounds = 0;
    for (var j = 0; j < plan.segments.length; j++) {
      var s = plan.segments[j];
      if (s.kind === "work" && elapsed >= s.endMs) doneRounds++;
    }
    var remainingMs = Math.max(0, seg.endMs - elapsed);
    return {
      done: false, elapsedMs: elapsed, segment: seg, kind: seg.kind, round: seg.round,
      remainingMs: remainingMs, remainingSec: Math.ceil(remainingMs / 1000),
      roundsCompleted: doneRounds, totalRounds: plan.rounds
    };
  }

  /* Elapsed time at the start of the next segment (or totalMs when done). */
  function nextSegmentStartMs(plan, elapsedMs) {
    if (!plan || !plan.segments || !plan.segments.length) return 0;
    var elapsed = Math.max(0, Math.min(Number(elapsedMs) || 0, plan.totalMs));
    for (var i = 0; i < plan.segments.length; i++) {
      if (plan.segments[i].startMs > elapsed) return plan.segments[i].startMs;
    }
    return plan.totalMs;
  }

  return {
    MAX_ROUNDS: MAX_ROUNDS,
    MAX_SECONDS: MAX_SECONDS,
    normalizeConfig: normalizeConfig,
    createPlan: createPlan,
    at: at,
    nextSegmentStartMs: nextSegmentStartMs,
    format: format
  };
});
