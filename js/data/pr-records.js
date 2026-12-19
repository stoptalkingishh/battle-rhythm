"use strict";
/* Per-rep-range personal records over normalized workout history.
 *
 * GymMane-style records answer "what is my best 5-rep set?" rather than only
 * the estimated 1RM. Works on the same workouts shape as onerm.js/set-history:
 *   [{ d, t, entries: [{ id, sets: [{ w, r, done, warmup, type }] }] }]
 *
 * Buckets are fixed and deliberately readable:
 *   1 (true 1RM), 2-3, 4-6, 7-10, 11-15, 16+
 * For each bucket we keep the heaviest completed working set; ties keep the
 * earlier record (it was achieved first). Warm-up sets never count.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./set-history.js"));
  } else {
    root.BR_PR_RECORDS = factory(root.BR_SET_HISTORY);
  }
})(typeof self !== "undefined" ? self : this, function (SH) {
  var BUCKETS = [
    { id: "1", label: "1 rep", min: 1, max: 1 },
    { id: "2-3", label: "2-3 reps", min: 2, max: 3 },
    { id: "4-6", label: "4-6 reps", min: 4, max: 6 },
    { id: "7-10", label: "7-10 reps", min: 7, max: 10 },
    { id: "11-15", label: "11-15 reps", min: 11, max: 15 },
    { id: "16+", label: "16+ reps", min: 16, max: Infinity }
  ];

  function bucketFor(reps) {
    var r = Math.round(Number(reps));
    if (!isFinite(r) || r < 1) return null;
    for (var i = 0; i < BUCKETS.length; i++) {
      if (r >= BUCKETS[i].min && r <= BUCKETS[i].max) return BUCKETS[i];
    }
    return null;
  }

  function isWarmup(s) {
    if (SH && typeof SH.isWarmupRow === "function") return SH.isWarmupRow(s);
    return !!(s && (s.warmup || s.type === "warmup" || s.phase === "warmup"));
  }

  function consider(best, bucket, w, r, d) {
    var prev = best[bucket.id];
    if (!prev || w > prev.weight) {
      best[bucket.id] = { bucket: bucket.id, label: bucket.label, weight: w, reps: r, date: d || "" };
    }
  }

  /* Best set in each rep bucket for one exercise. */
  function recordsFor(workouts, exId) {
    var best = {};
    (workouts || []).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        if (e.id !== exId) return;
        (e.sets || []).forEach(function (s) {
          if (!s || s.done !== true || isWarmup(s)) return;
          var weight = Number(s.w);
          var reps = Number(s.r);
          if (!isFinite(weight) || weight <= 0 || !isFinite(reps) || reps < 1) return;
          var b = bucketFor(reps);
          if (b) consider(best, b, weight, Math.round(reps), w.d);
        });
      });
    });
    return BUCKETS.filter(function (b) { return !!best[b.id]; }).map(function (b) { return best[b.id]; });
  }

  /* Every exercise that has at least one record, with its bucket list. */
  function allRecords(workouts) {
    var ids = {};
    (workouts || []).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        if (!e || !e.id) return;
        (e.sets || []).forEach(function (s) {
          if (!s || s.done !== true || isWarmup(s)) return;
          if (Number(s.w) > 0 && Number(s.r) >= 1) ids[e.id] = true;
        });
      });
    });
    return Object.keys(ids).sort().map(function (id) {
      return { id: id, records: recordsFor(workouts, id) };
    });
  }

  function recordFor(workouts, exId, bucketId) {
    var recs = recordsFor(workouts, exId);
    for (var i = 0; i < recs.length; i++) if (recs[i].bucket === bucketId) return recs[i];
    return null;
  }

  /* Would a single new set (weight x reps) beat the current best for its
   * rep bucket? Returns the record descriptor or null. Used for the live PR
   * callout when saving a result in the Tracker. */
  function newRecord(workouts, exId, weight, reps) {
    var w = Number(weight), r = Number(reps);
    if (!(w > 0) || !(r >= 1)) return null;
    var bucket = bucketFor(r);
    if (!bucket) return null;
    var prev = recordFor(workouts, exId, bucket.id);
    if (prev && w <= prev.weight) return null;
    return { bucket: bucket.id, label: bucket.label, weight: w, reps: Math.round(r), previous: prev ? prev.weight : null };
  }

  /* Total number of bucketed records across every exercise (for badges). */
  function count(workouts) {
    return allRecords(workouts).reduce(function (n, row) { return n + row.records.length; }, 0);
  }

  return {
    BUCKETS: BUCKETS,
    bucketFor: bucketFor,
    recordsFor: recordsFor,
    recordFor: recordFor,
    allRecords: allRecords,
    newRecord: newRecord,
    count: count
  };
});
