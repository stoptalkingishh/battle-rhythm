"use strict";
/* Local deterministic coach for Battle Rhythm.
 *
 * A rules engine, not a language model: it reads the same normalized workouts
 * (plus optional bodyweight and session catalog) that Progress already uses and
 * returns plain, explainable tips. No network, no account, no hidden state, so
 * the advice works offline and every line can be traced to a rule below.
 *
 * buildTips(input, opts) -> [{ id, level, title, detail, why }]
 *   input = { workouts, bodyweight?, sessions?, now? }
 *   opts  = { today?: YYYY-MM-DD, deloadWeeks?: number }
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./set-history.js"));
  } else {
    root.BR_LOCAL_COACH = factory(root.BR_SET_HISTORY);
  }
})(typeof self !== "undefined" ? self : this, function (SH) {
  function isWarmup(s) {
    if (SH && typeof SH.isWarmupRow === "function") return SH.isWarmupRow(s);
    return !!(s && (s.warmup || s.type === "warmup" || s.phase === "warmup"));
  }
  function dayMs(s) {
    if (!s) return NaN;
    var t = Date.parse(s.length === 10 ? s + "T00:00:00Z" : s);
    return isFinite(t) ? t : NaN;
  }
  function daysBetween(a, b) {
    var ta = dayMs(a), tb = dayMs(b);
    if (!isFinite(ta) || !isFinite(tb)) return null;
    return Math.round((tb - ta) / 86400000);
  }
  function isoOf(ms) { return new Date(ms).toISOString().slice(0, 10); }

  /* Completed working-set volume per ISO week for each exercise and overall. */
  function weeklySummary(workouts) {
    var weeks = {};
    (workouts || []).forEach(function (w) {
      if (!w || !w.d) return;
      var t = dayMs(w.d);
      if (!isFinite(t)) return;
      var d = new Date(t);
      var dow = (d.getUTCDay() + 6) % 7;
      var monday = isoOf(t - dow * 86400000);
      if (!weeks[monday]) weeks[monday] = { week: monday, workouts: 0, volume: 0, workSets: 0, exercises: {} };
      var wk = weeks[monday];
      wk.workouts++;
      (w.entries || []).forEach(function (e) {
        var vol = 0, sets = 0;
        (e.sets || []).forEach(function (s) {
          if (!s || s.done !== true || isWarmup(s)) return;
          vol += (Number(s.w) || 0) * (Number(s.r) || 0);
          sets++;
        });
        if (sets) {
          wk.volume += vol;
          wk.workSets += sets;
          wk.exercises[e.id] = (wk.exercises[e.id] || 0) + vol;
        }
      });
    });
    return Object.keys(weeks).sort().map(function (k) { return weeks[k]; });
  }

  function prList(workouts, PR) {
    if (PR && typeof PR.allRecords === "function") return PR.allRecords(workouts);
    return [];
  }

  /* Rule 1: consistency. If nothing logged in 7+ days, nudge without shame. */
  function tipConsistency(workouts, today) {
    if (!workouts || !workouts.length) {
      return { id: "start", level: "info", title: "Log a baseline session", detail: "No completed workouts yet. Run an easy session and save a few sets so progression and recovery advice have data to work with.", why: "No completed workout history." };
    }
    var last = workouts[workouts.length - 1];
    var gap = daysBetween(last.d, today);
    if (gap != null && gap >= 7) {
      return { id: "gap", level: "warn", title: "It has been " + gap + " days since your last logged session", detail: "Restart with a shorter, lower-RPE session (about 60-70% of your usual volume) and rebuild over the next week.", why: "Most recent workout was " + last.d + "." };
    }
    if (gap != null && gap <= 2 && workouts.length >= 3) {
      return { id: "on-track", level: "good", title: "Training rhythm is on track", detail: "You logged a session within the last " + Math.max(0, gap) + " day(s). Keep at least one easy recovery day between hard strength or ruck days.", why: "Recent workout date: " + last.d + "." };
    }
    return null;
  }

  /* Rule 2: weekly volume jump. A sudden jump above ~30% is a common source
   * of overuse injuries; flag it and suggest holding or deloading. */
  function tipVolumeJump(weeks) {
    if (weeks.length < 2) return null;
    var cur = weeks[weeks.length - 1], prev = weeks[weeks.length - 2];
    if (!prev.volume || !cur.volume) return null;
    var ratio = cur.volume / prev.volume;
    if (ratio >= 1.3) {
      var pct = Math.round((ratio - 1) * 100);
      return { id: "volume-jump", level: "warn", title: "Weekly volume jumped " + pct + "%", detail: "Going from " + Math.round(prev.volume) + " to " + Math.round(cur.volume) + " is a steep increase. Hold next week near this level or take a deload before adding more.", why: "Week of " + cur.week + " vs week of " + prev.week + "." };
    }
    return null;
  }

  /* Rule 3: stalls. If an exercise was logged at least three weeks and its
   * best working weight has not improved, suggest a small change. */
  function tipPlateaus(workouts) {
    var byEx = {};
    (workouts || []).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        var best = 0, reps = 0;
        (e.sets || []).forEach(function (s) {
          if (!s || s.done !== true || isWarmup(s)) return;
          var weight = Number(s.w) || 0;
          if (weight > best) { best = weight; reps = Number(s.r) || 0; }
        });
        if (best > 0) {
          if (!byEx[e.id]) byEx[e.id] = [];
          byEx[e.id].push({ d: w.d, weight: best, reps: reps });
        }
      });
    });
    var ids = Object.keys(byEx);
    for (var i = 0; i < ids.length; i++) {
      var sessions = byEx[ids[i]];
      if (sessions.length < 3) continue;
      var recent = sessions.slice(-3);
      var peak = Math.max.apply(null, recent.map(function (x) { return x.weight; }));
      if (recent[0].weight >= peak) {
        return { id: "plateau:" + ids[i], level: "info", title: "Consider a progression change for " + ids[i], detail: "The last three logged sessions for this lift did not exceed " + peak + ". Try a small load increase after hitting all reps, or switch to double progression and add reps at the same weight.", why: "Last three weights: " + recent.map(function (x) { return x.weight; }).join(", ") + "." };
      }
    }
    return null;
  }

  /* Rule 4: deload. If the last N calendar weeks all have workouts and the
   * most recent week's volume is below its peak, suggest a lighter week. */
  function tipDeload(weeks, deloadWeeks) {
    var n = Math.max(3, deloadWeeks || 4);
    if (weeks.length < n) return null;
    var last = weeks.slice(-n);
    var gapsOk = true;
    for (var i = 1; i < last.length; i++) {
      var gap = daysBetween(last[i - 1].week, last[i].week);
      if (gap == null || gap > 10) gapsOk = false;
    }
    if (!gapsOk) return null;
    var allTrained = last.every(function (w) { return w.workouts > 0; });
    if (!allTrained) return null;
    var peak = Math.max.apply(null, last.map(function (w) { return w.volume; }));
    var cur = last[last.length - 1].volume;
    if (peak > 0 && cur >= peak * 0.9) {
      return { id: "deload", level: "info", title: "You are " + n + " training weeks in", detail: "Volume is still near your recent peak (" + Math.round(cur) + "). Plan a deload week: keep the movements, cut working sets about in half, and lower RPE by 2.", why: "Consecutive weeks with logged workouts: " + n + ", latest volume near peak." };
    }
    return null;
  }

  /* Rule 5: bodyweight trend from weigh-ins. */
  function tipBodyweight(bodyweight, today) {
    var list = (bodyweight || []).filter(function (e) { return e && e.date && Number(e.weight) > 0; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (list.length < 2) return null;
    var first = list[0], last = list[list.length - 1];
    var span = daysBetween(first.date, last.date);
    if (span == null || span < 7) return null;
    var sameUnit = (first.unit || "lb") === (last.unit || "lb");
    if (!sameUnit) return null;
    var delta = Math.round((Number(last.weight) - Number(first.weight)) * 10) / 10;
    if (Math.abs(delta) < 1) return null;
    var perWeek = Math.round((delta / (span / 7)) * 10) / 10;
    return { id: "bodyweight", level: "info", title: "Body weight trend: " + (delta > 0 ? "+" : "") + delta + " " + (last.unit || "lb") + " over " + span + " days", detail: "That is about " + (perWeek > 0 ? "+" : "") + perWeek + " per week. Rapid changes (over ~1% of body weight per week) are worth discussing with your H2F team or medical provider.", why: "Weigh-ins " + first.date + " (" + first.weight + ") to " + last.date + " (" + last.weight + ")." };
  }

  /* Rule 6: training balance across muscle groups (via optional enrichment). */
  function tipBalance(workouts) {
    var load = {};
    (workouts || []).slice(-12).forEach(function (w) {
      (w.entries || []).forEach(function (e) {
        var groups = e.muscleGroups || [];
        var vol = 0;
        (e.sets || []).forEach(function (s) {
          if (!s || s.done !== true || isWarmup(s)) return;
          vol += (Number(s.w) || 0) * (Number(s.r) || 0);
        });
        if (!vol) return;
        groups.forEach(function (g) { load[g] = (load[g] || 0) + vol; });
      });
    });
    var keys = Object.keys(load);
    if (keys.length < 2) return null;
    var total = keys.reduce(function (n, k) { return n + load[k]; }, 0);
    var missing = keys.filter(function (k) { return load[k] < total * 0.08; });
    var all = ["chest", "shoulders", "back", "lats", "core", "glutes", "quads", "hamstrings"];
    var untrained = all.filter(function (m) { return !load[m]; });
    if (untrained.length >= 3) {
      return { id: "balance", level: "info", title: "Some major muscle groups have no recent volume", detail: "No logged work recently for: " + untrained.slice(0, 4).join(", ") + ". A balanced week covers pushing, pulling, hinge, squat and core.", why: "Derived from muscle groups on recent logged entries." };
    }
    return null;
  }

  function buildTips(input, opts) {
    input = input || {};
    opts = opts || {};
    var workouts = Array.isArray(input.workouts) ? input.workouts : [];
    var today = opts.today || input.today || (input.now ? String(input.now).slice(0, 10) : new Date().toISOString().slice(0, 10));
    var weeks = weeklySummary(workouts);
    var tips = [];
    [tipConsistency(workouts, today), tipVolumeJump(weeks), tipPlateaus(workouts),
      tipDeload(weeks, opts.deloadWeeks), tipBodyweight(input.bodyweight, today), tipBalance(workouts)]
      .forEach(function (t) { if (t) tips.push(t); });
    if (!tips.length) {
      tips.push({ id: "steady", level: "good", title: "Nothing needs attention right now", detail: "Volume, consistency and recent lifts look steady. Keep logging sets so the next check has fresh data.", why: "No coaching rules fired." });
    }
    var rank = { warn: 0, info: 1, good: 2 };
    tips.sort(function (a, b) { return (rank[a.level] || 9) - (rank[b.level] || 9); });
    return tips;
  }

  return {
    weeklySummary: weeklySummary,
    daysBetween: daysBetween,
    buildTips: buildTips
  };
});
