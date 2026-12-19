"use strict";
/* CSV / JSON workout and exercise importers (clean-room reimplementation of
 * the common export shapes used by Strength/Hevy/FitNotes/generic trackers).
 *
 * Two jobs, both pure:
 *   1. parseWorkoutFile(text) -> { source, workouts[], warnings[] }
 *      Each workout is { date, name, entries: [{ exercise, sets: [{ weight,
 *      reps, unit, warmup, type }] }] }.
 *   2. workoutsToLogs(workouts, existingLogs, opts) -> { logs, added, skipped }
 *      Materializes imported workouts as ordinary completed tracker entries
 *      with synthetic snapshots, so Progress, PRs, heatmap, export and Drive
 *      sync all work without a second storage schema.
 *   3. parseExerciseFile(text) -> { exercises[], warnings[] }
 *      Accepts JSON array/object or CSV for custom exercise records.
 *
 * Input is untrusted: files are size-capped, field lengths clamped, row counts
 * capped, and every record is rebuilt field by field.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./custom-exercises.js"));
  } else {
    root.BR_IMPORTERS = factory(root.BR_CUSTOM);
  }
})(typeof self !== "undefined" ? self : this, function (CUST) {
  var MAX_FILE_BYTES = 2 * 1024 * 1024;
  var MAX_ROWS = 20000;
  var MAX_WORKOUTS = 1000;
  var MAX_EXERCISES = 500;
  var MAX_NAME = 100;

  function str(v, max) {
    var s = String(v == null ? "" : v).trim();
    return max && s.length > max ? s.slice(0, max) : s;
  }
  function isObj(v) { return v != null && typeof v === "object" && !Array.isArray(v); }

  /* RFC-4180-ish CSV parser: handles quoted fields, escaped quotes, CRLF, and
   * blank lines. Returns an array of rows (arrays of strings). */
  function parseCSV(text) {
    var raw = String(text == null ? "" : text).replace(/^\uFEFF/, "");
    var rows = [], row = [], field = "", inQuotes = false;
    for (var i = 0; i < raw.length; i++) {
      var ch = raw[i];
      if (inQuotes) {
        if (ch === '"') {
          if (raw[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += ch;
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field); field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && raw[i + 1] === "\n") i++;
        row.push(field); field = "";
        if (row.some(function (c) { return String(c).trim() !== ""; })) rows.push(row);
        row = [];
        if (rows.length > MAX_ROWS) break;
      } else field += ch;
    }
    if (field !== "" || row.length) {
      row.push(field);
      if (row.some(function (c) { return String(c).trim() !== ""; })) rows.push(row);
    }
    return rows;
  }

  function normHeader(h) {
    return String(h == null ? "" : h).trim().toLowerCase().replace(/^\uFEFF/, "")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }
  function headerMap(header) {
    var map = {};
    header.forEach(function (h, i) { map[normHeader(h)] = i; });
    return map;
  }
  function pick(row, map, names) {
    for (var i = 0; i < names.length; i++) {
      var idx = map[names[i]];
      if (idx != null && row[idx] != null && String(row[idx]).trim() !== "") return String(row[idx]).trim();
    }
    return "";
  }
  function get(row, i) { return i != null && row[i] != null ? String(row[i]).trim() : ""; }

  function detectSource(map) {
    if (map.workout_name != null || map.exercise_name != null) return "strong";
    if (map.exercise_title != null || map.weight_kg != null || map.start_time != null) return "hevy";
    if (map.exercise != null && (map.category != null || map.weight_kg != null || map.weight_lbs != null)) return "fitnotes";
    return "generic";
  }

  /* Accept ISO dates/times and a few common display formats. Returns YYYY-MM-DD
   * or "" when unusable. Ambiguous a/b/yyyy is read month/day/year. */
  function normalizeDate(v) {
    var s = String(v == null ? "" : v).trim();
    if (!s) return "";
    var iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return validDate(+iso[1], +iso[2], +iso[3]);
    var m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
    if (m) {
      var y = +m[3]; if (y < 100) y += 2000;
      return validDate(y, +m[1], +m[2]);
    }
    var months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    var t = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})/);
    if (t && months[t[1].slice(0, 3).toLowerCase()]) {
      return validDate(+t[3], months[t[1].slice(0, 3).toLowerCase()], +t[2]);
    }
    var d = new Date(s);
    if (!isNaN(d.getTime())) return validDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return "";
  }
  function validDate(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return "";
    return String(y).padStart(4, "0") + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }
  function numOrNull(v) {
    var s = String(v == null ? "" : v).replace(",", ".").trim();
    if (!s) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function unitOf(v) {
    var s = String(v == null ? "" : v).toLowerCase();
    if (/^kgs?$|^kilograms?$/.test(s)) return "kg";
    if (/^lbs?$|^pounds?$/.test(s)) return "lb";
    return "";
  }

  function finalizeWorkouts(rowsMap, source, warnings) {
    var out = [];
    Object.keys(rowsMap).forEach(function (key) {
      if (out.length >= MAX_WORKOUTS) return;
      var w = rowsMap[key];
      var entries = [], byEx = {};
      w.sets.forEach(function (s) {
        var id = s.exercise.toLowerCase();
        if (!byEx[id]) { byEx[id] = { exercise: s.exercise, sets: [] }; entries.push(byEx[id]); }
        byEx[id].sets.push({ weight: s.weight, reps: s.reps, unit: s.unit, warmup: s.warmup, type: s.type });
      });
      if (!entries.length) return;
      out.push({ date: w.date, name: w.name, entries: entries });
    });
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (!out.length && warnings.indexOf("No usable workout rows found.") === -1) warnings.push("No usable workout rows found.");
    return out;
  }

  /* Parse a workout CSV from Strong, Hevy, FitNotes or a generic tracker. */
  function parseWorkoutFile(text) {
    var raw = String(text == null ? "" : text);
    if (raw.length > MAX_FILE_BYTES) throw new Error("File is too large (limit 2 MB)");
    var rows = parseCSV(raw);
    if (rows.length < 2) return { source: "generic", workouts: [], warnings: ["The file has no data rows."] };
    var map = headerMap(rows[0]);
    var source = detectSource(map);
    var warnings = [];
    if (!(map.date != null || map.start_time != null || map.workout_date != null)) {
      return { source: source, workouts: [], warnings: ["No date column found. Expected a CSV with Date and Exercise columns."] };
    }
    var exCol = map.exercise_name != null ? "exercise_name"
      : map.exercise_title != null ? "exercise_title"
      : map.exercise != null ? "exercise" : "exercise_name";
    if (map[exCol] == null) {
      return { source: source, workouts: [], warnings: ["No exercise column found."] };
    }
    var rowsMap = {}, order = [];
    var skipped = 0;
    rows.slice(1).forEach(function (row) {
      var date = normalizeDate(pick(row, map, ["date", "start_time", "workout_date", "day"]));
      var exercise = str(pick(row, map, [exCol]), MAX_NAME);
      if (!date || !exercise) { skipped++; return; }
      var name = str(pick(row, map, ["workout_name", "title", "workout", "routine", "session", "workout_title"]), MAX_NAME) || "Imported workout";
      var key = date + "|" + name.toLowerCase();
      if (!rowsMap[key]) {
        rowsMap[key] = { date: date, name: name, sets: [] };
        order.push(key);
      }
      var weight = numOrNull(pick(row, map, ["weight", "weight_kg", "weight_lbs", "weight_lb", "load"]));
      var unit = unitOf(pick(row, map, ["unit", "units", "weight_unit"]));
      if (!unit) unit = map.weight_kg != null && map.weight != null ? "kg" : (map.weight_lbs != null ? "lb" : "lb");
      if (map.weight_kg != null && !pick(row, map, ["weight"]) && pick(row, map, ["weight_kg"])) unit = "kg";
      if (map.weight_lbs != null && pick(row, map, ["weight_lbs"])) unit = "lb";
      var reps = numOrNull(pick(row, map, ["reps", "rep", "repetitions"]));
      var setType = pick(row, map, ["set_type", "type"]);
      var warm = /warm/i.test(setType) || /warm/i.test(pick(row, map, ["warmup", "warm_up"]));
      var type = warm ? "warmup" : "normal";
      if (/drop/i.test(setType)) type = "drop";
      else if (/fail/i.test(setType)) type = "failure";
      else if (/amrap/i.test(setType)) type = "amrap";
      else if (/back.?off/i.test(setType)) type = "backoff";
      if (weight == null && !(reps > 0)) { skipped++; return; }
      rowsMap[key].sets.push({
        exercise: exercise,
        weight: weight == null ? 0 : Math.max(0, weight),
        reps: reps == null ? 0 : Math.max(0, Math.round(reps)),
        unit: unit,
        warmup: warm,
        type: type
      });
    });
    if (skipped) warnings.push(skipped + " row(s) skipped (missing date, exercise, or values).");
    return { source: source, workouts: finalizeWorkouts(rowsMap, source, warnings), warnings: warnings };
  }

  function slugId(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28) || "workout";
  }

  /* Materialize imported workouts as completed tracker log entries. Ids are
   * deterministic from date/name/index so importing the same file twice does
   * not duplicate history (existing entries are skipped, not overwritten). */
  function workoutsToLogs(workouts, existingLogs, opts) {
    opts = opts || {};
    var logs = {};
    if (isObj(existingLogs)) {
      Object.keys(existingLogs).forEach(function (k) {
        logs[k] = k === "schemaVersion" ? existingLogs[k] : JSON.parse(JSON.stringify(existingLogs[k]));
      });
    }
    if (!isObj(logs) || typeof logs.schemaVersion !== "number") logs.schemaVersion = 3;
    var added = 0, skipped = 0;
    (Array.isArray(workouts) ? workouts : []).slice(0, MAX_WORKOUTS).forEach(function (w, wi) {
      if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(String(w.date || ""))) { skipped++; return; }
      var date = w.date;
      var sid = "import-" + w.date + "-" + slugId(w.name) + "-" + wi;
      if (!isObj(logs[date])) logs[date] = { sessions: {} };
      if (!isObj(logs[date].sessions)) logs[date].sessions = {};
      if (logs[date].sessions[sid]) { skipped++; return; }
      var items = [], results = {};
      (w.entries || []).forEach(function (en, ei) {
        var exName = str(en.exercise, MAX_NAME) || "Imported exercise";
        /* Unique across the whole log store: Progress resolves result ids back
         * to snapshot item refs by scanning every logged session. */
        var itemId = sid + "-item-" + ei;
        var sets = (en.sets || []).slice(0, 50).map(function (s) {
          var weight = Number(s.weight) || 0;
          var reps = Number(s.reps) || 0;
          var type = s.type || (s.warmup ? "warmup" : "normal");
          return { weight: weight ? String(weight) : "", reps: reps ? String(reps) : "", warmup: type === "warmup", type: type };
        });
        var first = sets[0] || { weight: "", reps: "" };
        var resolvedRef = typeof opts.exerciseIdFor === "function" ? String(opts.exerciseIdFor(exName) || "") : "";
        items.push({
          id: itemId, type: "exercise", ref: resolvedRef || ("imported:" + slugId(exName)), label: exName,
          sets: String(sets.length || 1), reps: String(first.reps || ""), duration: "", rest: "",
          machine: "none", mode: "reps", warmup: false, perside: false, bodyweight: false, superset: "", effort: "",
          imported: true
        });
        results[itemId] = {
          done: true,
          mode: "reps",
          actual: {
            sets: sets, reps: first.reps || "", weight: first.weight || "",
            duration: "", distance: "", rpe: "", rir: "", notes: ""
          }
        };
      });
      if (!items.length) { skipped++; return; }
      var snapshot = {
        id: sid, name: str(w.name, MAX_NAME) || "Imported workout", duration: 60, focus: "muscular-strength",
        rpe: 7, format: "session", circuit: { rounds: 3, work: "45 sec", rest: "30 sec" },
        notes: "Imported from a workout file.", tags: ["Imported"], safetyConfirmed: false,
        phases: {
          prep: { name: "Preparation", items: [] },
          activity: { name: "Activity", items: items },
          recovery: { name: "Recovery", items: [] }
        }
      };
      logs[date].sessions[sid] = {
        schema: 3, complete: true,
        startedAt: date + "T00:00:00.000Z", completedAt: date + "T23:59:59.000Z",
        rpeActual: "", durationActual: "", notes: "Imported from a workout file.",
        snapshot: snapshot, results: results
      };
      added++;
    });
    return { logs: logs, added: added, skipped: skipped };
  }

  function exerciseRecord(raw) {
    if (!isObj(raw)) return null;
    var name = str(raw.name || raw.exercise || raw.exercise_name || raw.title, MAX_NAME);
    if (!name) return null;
    return CUST.make({
      name: name,
      equipment: str(raw.equipment || raw.category || raw.muscle_group, 60),
      muscles: str(raw.muscles || raw.muscle_group || raw.primary_muscle || raw.body_part, 160),
      component: str(raw.component || raw.category, 60),
      cues: raw.cues || raw.instructions || raw.cue || [],
      notes: str(raw.notes || raw.description, 500),
      safety: str(raw.safety, 300),
      programming: str(raw.programming, 200),
      plateUrl: raw.plateUrl || raw.image || raw.image_url || "",
      aft: raw.aft || []
    });
  }

  /* Parse an exercise library file: JSON array / { exercises: [...] } or CSV. */
  function parseExerciseFile(text) {
    var raw = String(text == null ? "" : text).replace(/^\uFEFF/, "");
    if (raw.length > MAX_FILE_BYTES) throw new Error("File is too large (limit 2 MB)");
    var warnings = [], found = [];
    var trimmed = raw.trim();
    if (!trimmed) return { exercises: [], warnings: ["The file is empty."] };
    if (trimmed[0] === "[" || trimmed[0] === "{") {
      var data;
      try { data = JSON.parse(trimmed); }
      catch (e) { return { exercises: [], warnings: ["Not valid JSON."] }; }
      var arr = Array.isArray(data) ? data : (Array.isArray(data.exercises) ? data.exercises : []);
      found = arr.slice(0, MAX_EXERCISES).map(exerciseRecord).filter(Boolean);
    } else {
      var rows = parseCSV(trimmed);
      if (rows.length < 2) return { exercises: [], warnings: ["No exercise rows found."] };
      var map = headerMap(rows[0]);
      var nameCol = map.name != null ? "name" : map.exercise != null ? "exercise" : map.exercise_name != null ? "exercise_name" : null;
      if (nameCol == null) return { exercises: [], warnings: ["No name/exercise column found."] };
      rows.slice(1, MAX_EXERCISES + 1).forEach(function (row) {
        var rec = exerciseRecord({
          name: pick(row, map, [nameCol]),
          equipment: pick(row, map, ["equipment", "category"]),
          muscles: pick(row, map, ["muscles", "muscle_group", "body_part", "primary_muscle"]),
          component: pick(row, map, ["component"]),
          cues: pick(row, map, ["cues", "instructions", "cue"]).split(/[;|]/),
          notes: pick(row, map, ["notes", "description"]),
          safety: pick(row, map, ["safety"]),
          programming: pick(row, map, ["programming"]),
          plateUrl: pick(row, map, ["plateurl", "image", "image_url"])
        });
        if (rec) found.push(rec); else warnings.push("A row without a name was skipped.");
      });
    }
    return { exercises: found.slice(0, MAX_EXERCISES), warnings: warnings };
  }

  return {
    MAX_FILE_BYTES: MAX_FILE_BYTES,
    parseCSV: parseCSV,
    detectSource: detectSource,
    normalizeDate: normalizeDate,
    parseWorkoutFile: parseWorkoutFile,
    workoutsToLogs: workoutsToLogs,
    parseExerciseFile: parseExerciseFile
  };
});
