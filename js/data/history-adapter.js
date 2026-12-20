"use strict";
/* Adapter from Battle Rhythm's logged tracker store (br_tracker) into the
 * normalized `workouts` shape consumed by onerm.js and set-history.js:
 *
 *   workouts = [{ d (iso date), t (ms, sort key), entries: [{ id, sets }] }]
 *
 * Pure + unit-tested; app.js just calls workoutsFromLogs(logs) and passes the
 * result to the chart / tables.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./set-history.js"));
  } else {
    root.BR_HISTORY_ADAPTER = factory(root.BR_SET_HISTORY);
  }
})(typeof self !== "undefined" ? self : this, function (SH) {
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function msOf(dateStr) {
    var n = Date.parse(dateStr);
    return isFinite(n) ? n : 0;
  }

  /* Session sort key: completedAt if we have it, else the day start. */
  function sessionT(session, d) {
    if (session && typeof session.completedAt === "string" && session.completedAt) {
      var n = msOf(session.completedAt);
      if (n) return n;
    }
    return msOf(d);
  }

  /* Collect normalized workouts from logged, completed sessions. Does not
   * require the app's DOM or localStorage — takes the raw logs object. */
  function workoutsFromLogs(logs, opts) {
    opts = opts || {};
    var out = [];
    if (!isObj(logs)) return out;
    Object.keys(logs).forEach(function (date) {
      if (date === "schemaVersion") return;
      var day = logs[date];
      if (!isObj(day) || !isObj(day.sessions)) return;
      Object.keys(day.sessions).forEach(function (sid) {
        var session = day.sessions[sid];
        if (!isObj(session) || !isObj(session.results)) return;
        if (!(session.complete === true || opts.includeIncomplete)) return;
        var entries = [];
        Object.keys(session.results).forEach(function (itemId) {
          var res = session.results[itemId];
          var actual = res && isObj(res.actual) ? res.actual : null;
          if (!actual) return;
          var sets = SH.setsFromActual(actual);
          if (!sets.length) return;
          entries.push({ id: itemId, sets: sets });
        });
        if (!entries.length) return;
        out.push({ d: date, t: sessionT(session, date), entries: entries });
      });
    });
    /* Chronological, stable for ties. */
    out.sort(chronological);
    return out;
  }

  /* Every completed session record, independent of whether it produced
   * normalized strength/timed sets. Distance-only or otherwise non-set cardio
   * sessions still count as a session and an active day. */
  function completedSessionsFromLogs(logs, opts) {
    opts = opts || {};
    var out = [];
    if (!isObj(logs)) return out;
    Object.keys(logs).forEach(function (date) {
      if (date === "schemaVersion") return;
      var day = logs[date];
      if (!isObj(day) || !isObj(day.sessions)) return;
      Object.keys(day.sessions).forEach(function (sid) {
        var session = day.sessions[sid];
        if (!isObj(session)) return;
        if (!(session.complete === true || opts.includeIncomplete)) return;
        out.push({ d: date, t: sessionT(session, date), sessionId: sid, complete: session.complete === true });
      });
    });
    out.sort(chronological);
    return out;
  }

  function chronological(a, b) {
    return a.t - b.t || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }

  /* Merge completed-session records into a keyed workouts list so activity
   * totals (sessions, active days, streaks, heatmap) include sessions that
   * had no sets at all, without double-counting sessions already present. */
  function withCompletedSessions(workouts, logs, opts) {
    var base = Array.isArray(workouts) ? workouts.slice() : [];
    var completed = completedSessionsFromLogs(logs, opts);
    var seen = {};
    base.forEach(function (w) {
      if (!w) return;
      var k = String(w.d || "") + "|" + String(w.t || "");
      seen[k] = (seen[k] || 0) + 1;
    });
    completed.forEach(function (c) {
      var k = c.d + "|" + c.t;
      if (seen[k] > 0) { seen[k]--; return; }
      base.push({ d: c.d, t: c.t, entries: [], sessionOnly: true, sessionId: c.sessionId });
    });
    base.sort(chronological);
    return base;
  }

  function snapshotItem(snapshot, itemId) {
    if (!snapshot || !snapshot.phases) return null;
    var keys = ["prep", "activity", "recovery"];
    for (var k = 0; k < keys.length; k++) {
      var phase = snapshot.phases[keys[k]];
      var items = phase && phase.items ? phase.items : [];
      for (var i = 0; i < items.length; i++) {
        if (items[i] && items[i].id === itemId) return items[i];
      }
    }
    return null;
  }

  var ENDURANCE_RE = /\b(run|running|jog|jogging|ruck|rucking|march|marching|hike|hiking|cardio|bike|biking|cycle|cycling|rower|rowing|swim|swimming|treadmill|elliptical|sprint|sprints|shuttle)\b/i;

  function isEnduranceItem(item, exercise) {
    if (!item) return false;
    if (item.type && item.type !== "exercise") return false;
    if (item.mode === "cardio") return true;
    if (exercise) {
      if (exercise.component === "aerobic-endurance" || exercise.component === "anaerobic-endurance") return true;
      return ENDURANCE_RE.test(String(exercise.name || "")) || ENDURANCE_RE.test(String(item.label || ""));
    }
    return ENDURANCE_RE.test(String(item.label || "") + " " + String(item.ref || ""));
  }

  /* Completed endurance/cardio rows for the Progress Endurance panel.
   * `opts.sessions` supplies saved session snapshots when a log entry omitted
   * one; `opts.exerciseFor(ref)` resolves library/custom exercise metadata.
   * Incomplete sessions are excluded from completed history. */
  function enduranceRowsFromLogs(logs, opts) {
    opts = opts || {};
    var sessions = Array.isArray(opts.sessions) ? opts.sessions : [];
    var exerciseFor = typeof opts.exerciseFor === "function" ? opts.exerciseFor : function () { return null; };
    var out = [];
    if (!isObj(logs)) return out;
    Object.keys(logs).forEach(function (date) {
      if (date === "schemaVersion") return;
      var day = logs[date];
      if (!isObj(day) || !isObj(day.sessions)) return;
      Object.keys(day.sessions).forEach(function (sid) {
        var entry = day.sessions[sid];
        if (!isObj(entry) || entry.complete !== true || !isObj(entry.results)) return;
        var snapshot = entry.snapshot || sessions.filter(function (x) { return x.id === sid; })[0] || null;
        Object.keys(entry.results).forEach(function (itemId) {
          var r = entry.results[itemId];
          var act = r && isObj(r.actual) ? r.actual : null;
          if (!act) return;
          var item = snapshotItem(snapshot, itemId);
          var ex = item && item.ref ? exerciseFor(item.ref) : null;
          if (!isEnduranceItem(item, ex)) return;
          var duration = String(act.duration == null ? "" : act.duration).trim();
          var distance = String(act.distance == null ? "" : act.distance).trim();
          var speed = String(act.speed == null ? "" : act.speed).trim();
          if (!duration && !distance && !speed) return;
          out.push({
            date: date,
            sessionId: sid,
            itemId: itemId,
            label: (item && item.label) || (snapshot && snapshot.name) || itemId,
            result: [duration, distance, speed].filter(Boolean).join(" \u00b7 ")
          });
        });
      });
    });
    out.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return out;
  }

  /* Unique exercise ids that have at least one (presently) estimable set —
   * used to populate the Progress-view exercise dropdown. */
  function exercisesWithSets(logs, opts) {
    var seen = {};
    workoutsFromLogs(logs, opts).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        if ((e.sets || []).some(function (s) { return s.w > 0 && s.r > 0; })) {
          seen[e.id] = true;
        }
      });
    });
    return Object.keys(seen).sort();
  }

  /* A log entry's results are keyed by the tracker item uid, which uid() mints
   * fresh for every session. Two sessions that both log the Deadlift therefore
   * arrive here under two unrelated ids, and neither resolves to an exercise
   * name in the Progress dropdown.
   *
   * This relabels each workout's entries with the exercise/drill `ref` from the
   * session snapshot that `lookup` supplies, falling back to the item id when
   * the snapshot is absent or has no matching item. Entries that share a ref
   * within one session are merged, so their sets are counted together in the
   * Progress sets/reps/volume row.
   *
   * `lookup(itemId, session)` returns the ref string, or a falsy value to keep
   * the item id. Pure: it takes the workouts, never the DOM or localStorage. */
  function keyWorkoutsByRef(workouts, lookup) {
    if (!Array.isArray(workouts) || typeof lookup !== "function") return [];
    return workouts.map(function (w) {
      var byRef = {};
      var order = [];
      (w.entries || []).forEach(function (e) {
        var ref = lookup(e.id, w);
        if (!ref) ref = e.id;
        if (!byRef[ref]) {
          byRef[ref] = { id: ref, sets: [] };
          order.push(ref);
        }
        byRef[ref].sets = byRef[ref].sets.concat(e.sets || []);
      });
      var out = {};
      out.d = w.d;
      out.t = w.t;
      out.entries = order.map(function (ref) { return byRef[ref]; });
      return out;
    });
  }

  /* Exercise ids in a keyed workout list that have an estimable (weight + reps)
   * set — the Progress dropdown's option list. */
  function exercisesWithSetsIn(workouts) {
    var seen = {};
    (workouts || []).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        if ((e.sets || []).some(function (s) { return s.w > 0 && s.r > 0; })) seen[e.id] = true;
      });
    });
    return Object.keys(seen).sort();
  }

  return {
    workoutsFromLogs: workoutsFromLogs,
    completedSessionsFromLogs: completedSessionsFromLogs,
    withCompletedSessions: withCompletedSessions,
    enduranceRowsFromLogs: enduranceRowsFromLogs,
    isEnduranceItem: isEnduranceItem,
    exercisesWithSets: exercisesWithSets,
    keyWorkoutsByRef: keyWorkoutsByRef,
    exercisesWithSetsIn: exercisesWithSetsIn
  };
});