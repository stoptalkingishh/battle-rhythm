"use strict";
/* Training activity summaries (window.BR_TRAINING_INSIGHTS).
 *
 * Pure helpers over the normalized workout history shared by Progress and the
 * Home "Today" dashboard:
 *   [{ d: "YYYY-MM-DD", t: ms, entries: [{ id, sets: [{ w, r, done, warmup, type }] }] }]
 *
 * - weekSummary(): volume/sets/reps/PRs/active days for the week around a date.
 * - streak(): current and longest training streak with rest-day grace.
 * - yearSummary(): year-at-a-glance totals and top exercise.
 * - milestones(): simple achievement badges derived from history.
 *
 * No DOM, no storage, no clock reads; callers pass the date explicitly.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./pr-records.js"));
  } else {
    root.BR_TRAINING_INSIGHTS = factory(window.BR_PR_RECORDS);
  }
})(typeof self !== "undefined" ? self : this, function (PR) {
  var DAY_MS = 86400000;
  var DEFAULT_MAX_GAP_DAYS = 3; /* e.g. Mon -> Thu = 2 rest days between sessions */

  function parse(iso) {
    var p = String(iso || "").split("-").map(Number);
    if (p.length !== 3 || !isFinite(p[0]) || !isFinite(p[1]) || !isFinite(p[2])) return null;
    return { y: p[0], m: p[1], d: p[2] };
  }
  function utcMs(iso) {
    var p = parse(iso);
    return p ? Date.UTC(p.y, p.m - 1, p.d) : NaN;
  }
  function isoOf(ms) {
    var dt = new Date(ms);
    return dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
  }
  function addDays(iso, days) {
    var ms = utcMs(iso);
    return isFinite(ms) ? isoOf(ms + days * DAY_MS) : "";
  }
  function daysBetween(a, b) {
    var ma = utcMs(a), mb = utcMs(b);
    if (!isFinite(ma) || !isFinite(mb)) return null;
    return Math.round((mb - ma) / DAY_MS);
  }
  /* Monday-first weekday index (0 = Mon .. 6 = Sun). */
  function weekdayIndex(iso) {
    var ms = utcMs(iso);
    if (!isFinite(ms)) return 0;
    return (new Date(ms).getUTCDay() + 6) % 7;
  }
  function startOfWeek(iso, weekStartsOn) {
    var wd = weekdayIndex(iso);
    var offset = weekStartsOn === "sunday" ? (wd + 1) % 7 : wd;
    return addDays(iso, -offset);
  }
  function weekDates(iso, weekStartsOn) {
    var start = startOfWeek(iso, weekStartsOn);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(start, i));
    return out;
  }
  /* Strength-style working set for activity totals: completed, not a warm-up,
   * and rep-based. Timed/cardio rows ({sec}/{min}/{speed}) remain sessions and
   * active days but do not inflate working-set, reps, or volume totals. */
  function isWorkingSet(s) {
    if (!s || s.done !== true) return false;
    if (s.warmup || s.type === "warmup" || s.phase === "warmup") return false;
    var reps = Number(s.r);
    return isFinite(reps) && reps > 0;
  }

  /* Total working tonnage / sets / reps for one workout. */
  function totalsForWorkout(w) {
    var total = { volume: 0, sets: 0, reps: 0 };
    (w && w.entries ? w.entries : []).forEach(function (e) {
      (e.sets || []).forEach(function (s) {
        if (!isWorkingSet(s)) return;
        var weight = Number(s.w) || 0;
        var reps = Number(s.r) || 0;
        total.volume += weight * reps;
        total.sets += 1;
        total.reps += reps;
      });
    });
    return total;
  }

  function sortedWorkouts(workouts) {
    return (workouts || []).map(function (w, i) { return { w: w, i: i }; })
      .sort(function (a, b) {
        var da = a.w && a.w.d ? a.w.d : "";
        var db = b.w && b.w.d ? b.w.d : "";
        if (da !== db) return da < db ? -1 : 1;
        var ta = Number(a.w && a.w.t) || 0, tb = Number(b.w && b.w.t) || 0;
        return ta - tb || a.i - b.i;
      }).map(function (x) { return x.w; });
  }

  /* Working sets that beat the prior best for that exercise + rep bucket. */
  function newPrEvents(workouts) {
    var best = {};
    var events = [];
    sortedWorkouts(workouts).forEach(function (w) {
      if (!w) return;
      (w.entries || []).forEach(function (e) {
        if (!e || !e.id) return;
        if (!best[e.id]) best[e.id] = {};
        (e.sets || []).forEach(function (s) {
          if (!isWorkingSet(s)) return;
          var weight = Number(s.w);
          var reps = Number(s.r);
          if (!(weight > 0) || !(reps >= 1)) return;
          var bucket = PR && PR.bucketFor ? PR.bucketFor(reps) : null;
          if (!bucket) return;
          var prev = best[e.id][bucket.id];
          if (prev == null || weight > prev) {
            best[e.id][bucket.id] = weight;
            events.push({ d: w.d || "", exId: e.id, bucket: bucket.id, weight: weight, reps: Math.round(reps) });
          }
        });
      });
    });
    return events;
  }

  function weekSummary(workouts, dateIso, opts) {
    opts = opts || {};
    var start = startOfWeek(dateIso, opts.weekStartsOn);
    var dates = weekDates(dateIso, opts.weekStartsOn);
    var end = dates[6];
    var daily = {};
    dates.forEach(function (d) { daily[d] = { date: d, sessions: 0, volume: 0, sets: 0, reps: 0, done: false }; });
    var total = { start: start, end: end, dates: dates, daily: daily, sessions: 0, activeDays: 0, volume: 0, sets: 0, reps: 0, prs: 0 };
    var active = {};
    (workouts || []).forEach(function (w) {
      if (!w || !w.d || w.d < start || w.d > end || !daily[w.d]) return;
      total.sessions++;
      active[w.d] = true;
      daily[w.d].sessions++;
      daily[w.d].done = true;
      var t = totalsForWorkout(w);
      total.volume += t.volume;
      total.sets += t.sets;
      total.reps += t.reps;
      daily[w.d].volume += t.volume;
      daily[w.d].sets += t.sets;
      daily[w.d].reps += t.reps;
    });
    total.activeDays = Object.keys(active).length;
    newPrEvents(workouts).forEach(function (e) {
      if (e.d >= start && e.d <= end) total.prs++;
    });
    return total;
  }

  /* Current/longest streak: count training days in a chain where consecutive
   * sessions are at most maxGapDays apart (so rest days do not break it) and
   * the latest session is still within maxGapDays of today. */
  function streak(workouts, todayIso, opts) {
    opts = opts || {};
    var maxGap = Math.max(1, parseInt(opts.maxGapDays, 10) || DEFAULT_MAX_GAP_DAYS);
    var seen = {};
    var dates = [];
    (workouts || []).forEach(function (w) {
      if (!w || !w.d) return;
      if (todayIso && w.d > todayIso) return;
      if (!seen[w.d]) { seen[w.d] = true; dates.push(w.d); }
    });
    dates.sort();
    if (!dates.length) return { current: 0, longest: 0, lastDate: null, maxGapDays: maxGap };
    var longest = 1, chain = 1, lastChain = 1;
    for (var i = 1; i < dates.length; i++) {
      var gap = daysBetween(dates[i - 1], dates[i]);
      if (gap != null && gap <= maxGap) chain++;
      else chain = 1;
      if (chain > longest) longest = chain;
    }
    lastChain = chain;
    var current = 0;
    if (todayIso) {
      var endGap = daysBetween(dates[dates.length - 1], todayIso);
      if (endGap != null && endGap >= 0 && endGap <= maxGap) current = lastChain;
    } else {
      current = lastChain;
    }
    return { current: current, longest: longest, lastDate: dates[dates.length - 1], maxGapDays: maxGap };
  }

  function yearSummary(workouts, year) {
    var y = String(year || "");
    var inYear = (workouts || []).filter(function (w) { return w && w.d && String(w.d).slice(0, 4) === y; });
    var active = {}, volume = 0, sets = 0, reps = 0, byEx = {};
    inYear.forEach(function (w) {
      active[w.d] = true;
      (w.entries || []).forEach(function (e) {
        if (!e || !e.id) return;
        var t = totalsForWorkout({ entries: [e] });
        volume += t.volume;
        sets += t.sets;
        reps += t.reps;
        if (t.sets) {
          if (!byEx[e.id]) byEx[e.id] = { id: e.id, volume: 0, sets: 0 };
          byEx[e.id].volume += t.volume;
          byEx[e.id].sets += t.sets;
        }
      });
    });
    var prs = newPrEvents(workouts).filter(function (e) { return String(e.d).slice(0, 4) === y; }).length;
    var top = null;
    Object.keys(byEx).forEach(function (id) {
      var row = byEx[id];
      if (!top || row.volume > top.volume || (row.volume === top.volume && row.sets > top.sets)) top = row;
    });
    var todayInYear = y + "-12-31";
    return {
      year: y,
      sessions: inYear.length,
      activeDays: Object.keys(active).length,
      volume: volume,
      sets: sets,
      reps: reps,
      prs: prs,
      longestStreak: streak(inYear, todayInYear, {}).longest,
      topExercise: top
    };
  }

  var MILESTONES = [
    { id: "first", metric: "sessions", target: 1 },
    { id: "sessions10", metric: "sessions", target: 10 },
    { id: "sessions25", metric: "sessions", target: 25 },
    { id: "streak3", metric: "longestStreak", target: 3 },
    { id: "streak7", metric: "longestStreak", target: 7 },
    { id: "sets100", metric: "sets", target: 100 },
    { id: "volume100k", metric: "volume", target: 100000 },
    { id: "prs5", metric: "prs", target: 5 }
  ];

  function milestones(workouts, todayIso) {
    var list = workouts || [];
    var volume = 0, sets = 0;
    list.forEach(function (w) {
      var t = totalsForWorkout(w);
      volume += t.volume;
      sets += t.sets;
    });
    var st = streak(list, todayIso, {});
    var prs = newPrEvents(list).length;
    var metrics = { sessions: list.length, longestStreak: st.longest, sets: sets, volume: volume, prs: prs };
    return MILESTONES.map(function (m) {
      var value = metrics[m.metric] || 0;
      return { id: m.id, metric: m.metric, target: m.target, value: value, earned: value >= m.target };
    });
  }

  return {
    addDays: addDays,
    daysBetween: daysBetween,
    weekdayIndex: weekdayIndex,
    startOfWeek: startOfWeek,
    weekDates: weekDates,
    newPrEvents: newPrEvents,
    weekSummary: weekSummary,
    streak: streak,
    yearSummary: yearSummary,
    milestones: milestones,
    isWorkingSet: isWorkingSet
  };
});
