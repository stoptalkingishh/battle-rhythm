"use strict";
/* Routine rotations and deload weeks.
 *
 * A rotation cycles through a list of saved sessions (or regiment session
 * slots) over several weeks. Every Nth week can be a deload: the same sessions,
 * with planned working sets cut roughly in half (minimum one) and duration
 * reduced 30%. The result is ordinary regiments (plan-share shape), so the
 * existing Regiments planner, weekly plan, analytics and sync need no new
 * storage entity.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_TRAINING_CYCLES = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  var DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var PERIODS = ["Base", "Build", "Peak 1 (Taper)", "Combat / Peak 2", "Recovery"];

  function isObj(v) { return v != null && typeof v === "object" && !Array.isArray(v); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function slug(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "rotation"; }

  /* Which weeks are deload weeks. week is 1-based. */
  function isDeloadWeek(week, every) {
    var n = Math.max(0, parseInt(every, 10) || 0);
    return n > 0 && week > 0 && week % n === 0;
  }

  /* Expand a rotation across weeks:
   *   rotation(sessionIds, { weeks, deloadEvery, includeWeekends? })
   * -> [{ week, deload, phase, days: [{ name, sessions: [sessionId] }] }]
   * Sessions are spread round-robin across weekdays (one per day). Empty ids
   * are dropped. Deload weeks use period "Recovery"; the preceding build week
   * is "Build" (or "Base" early). */
  function rotation(sessionIds, opts) {
    opts = opts || {};
    var ids = (Array.isArray(sessionIds) ? sessionIds : []).map(function (x) { return String(x || "").trim(); }).filter(Boolean);
    var weeks = Math.max(1, Math.min(52, parseInt(opts.weeks, 10) || 4));
    var deloadEvery = Math.max(0, Math.min(12, parseInt(opts.deloadEvery, 10) || 0));
    var dayNames = opts.includeWeekends ? DAY_NAMES.slice() : DAY_NAMES.slice(0, 5);
    var out = [];
    if (!ids.length) return out;
    var cursor = 0;
    for (var w = 1; w <= weeks; w++) {
      var deload = isDeloadWeek(w, deloadEvery);
      var days = dayNames.map(function (name) { return { name: name, sessions: [] }; });
      for (var d = 0; d < days.length; d++) {
        if (d >= ids.length && d >= 5) continue;
        /* A week holds at most one rotation pass across its weekdays, so a
         * 3-session rotation fills Mon/Tue/Wed and leaves Thu/Fri recovery. */
        if (d < ids.length) {
          days[d].sessions.push(ids[cursor % ids.length]);
          cursor++;
        }
      }
      var period = deload ? "Recovery" : (w <= 1 ? "Base" : (w >= weeks - 1 && opts.taper ? "Peak 1 (Taper)" : "Build"));
      out.push({
        week: w,
        deload: deload,
        phase: period,
        note: deload ? "Deload week: same movements, about half the working sets, lower RPE." : "Load week: run the session as planned; progress loads only when all reps are clean.",
        days: days
      });
    }
    return out;
  }

  /* Transform one session for a deload week: halve planned working sets on
   * exercise items (at least 1), shorten duration 30%, cap RPE at 6, and tag
   * the name. Never mutates the input. Timed/drill items are kept as-is so a
   * warm-up and cool-down remain intact. */
  function deloadSession(session) {
    if (!isObj(session)) return null;
    var s = clone(session);
    s.id = String(s.id || "session") + "-deload";
    s.name = String(s.name || "Session").slice(0, 68) + " (Deload)";
    s.duration = Math.max(10, Math.round((Number(s.duration) || 60) * 0.7));
    s.rpe = Math.min(6, Number(s.rpe) || 6);
    s.tags = Array.isArray(s.tags) ? s.tags.slice(0, 10) : [];
    if (s.tags.indexOf("Deload") === -1) s.tags.push("Deload");
    ["prep", "activity", "recovery"].forEach(function (phase) {
      var p = s.phases && s.phases[phase];
      if (!p || !Array.isArray(p.items)) return;
      p.items.forEach(function (item) {
        if (!isObj(item) || item.type !== "exercise") return;
        var sets = parseInt(item.sets, 10);
        if (isFinite(sets) && sets > 1) item.sets = String(Math.max(1, Math.floor(sets / 2)));
        if (String(item.reps || "").trim() === "" && !String(item.duration || "").trim()) item.reps = "8";
        item.effort = "RPE <= 6";
      });
    });
    return s;
  }

  /* Apply a deload transformation when a rotation week is a deload. Returns a
   * lookup function mapping session id to the correct (possibly deload) copy. */
  function sessionResolver(sessions, deload) {
    var byId = {};
    (Array.isArray(sessions) ? sessions : []).forEach(function (s) { if (s && s.id) byId[s.id] = s; });
    var deloaded = {};
    return function (id) {
      if (!byId[id]) return null;
      if (!deload) return byId[id];
      if (!deloaded[id]) deloaded[id] = deloadSession(byId[id]);
      return deloaded[id];
    };
  }

  /* Build ordinary regimen/session outputs for a rotation. Sessions referenced
   * by ids are collected (with deload copies when needed), and one regiment
   * per week is generated with deterministic ids. `opts.name` prefixes them. */
  function materialize(name, sessionIds, sessions, opts) {
    opts = opts || {};
    var baseName = String(name || "Rotation").slice(0, 60);
    var weeks = rotation(sessionIds, opts);
    var outSessions = [], seen = {};
    var outRegiments = weeks.map(function (wk) {
      var resolve = sessionResolver(sessions, wk.deload);
      var days = wk.days.map(function (d) {
        return { name: d.name, sessions: d.sessions.map(function (id) {
          var s = resolve(id);
          if (!s) return null;
          if (!seen[s.id]) { seen[s.id] = true; outSessions.push(s); }
          return s.id;
        }).filter(Boolean) };
      });
      return {
        id: "rotation-" + slug(baseName) + "-w" + wk.week,
        name: (baseName + " - Week " + wk.week + (wk.deload ? " (Deload)" : "")).slice(0, 80),
        period: wk.phase,
        days: days
      };
    });
    return { sessions: outSessions, regiments: outRegiments, weeks: weeks };
  }

  return {
    DAY_NAMES: DAY_NAMES,
    PERIODS: PERIODS,
    isDeloadWeek: isDeloadWeek,
    rotation: rotation,
    deloadSession: deloadSession,
    materialize: materialize
  };
});
