"use strict";
/* Shared session search, category filtering and display-title helpers
 * (window.BR_SESSION_PICKER).
 *
 * Used by the Start workout dialog, the Home weekly schedule, the routine
 * carousel and the Plan session list. Pure: no DOM, no storage, no clock.
 *
 * Sessions are the ordinary Battle Rhythm objects { id, name, duration, focus,
 * tags, phases, ... }. Callers pass an isPreset(session) predicate so this
 * module does not need the preset-workouts list.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_SESSION_PICKER = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function norm(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function itemsOf(session) {
    var out = [];
    var phases = session && session.phases ? session.phases : {};
    ["prep", "activity", "recovery"].forEach(function (key) {
      var phase = phases[key];
      if (!phase || !Array.isArray(phase.items)) return;
      phase.items.forEach(function (item) {
        if (!item) return;
        if (item.label) out.push(item.label);
        if (item.ref) out.push(item.ref);
        if (item.machine) out.push(item.machine);
      });
    });
    return out;
  }

  function searchText(session) {
    if (!session) return "";
    var parts = [session.name, session.focus, session.format, session.duration ? session.duration + " min" : ""];
    if (Array.isArray(session.tags)) parts = parts.concat(session.tags);
    parts = parts.concat(itemsOf(session));
    return norm(parts.join(" "));
  }

  function matchesQuery(session, query) {
    var tokens = norm(query).split(" ").filter(Boolean);
    if (!tokens.length) return true;
    var hay = searchText(session);
    return tokens.every(function (token) { return hay.indexOf(token) !== -1; });
  }

  /* Categories:
   *   "all" | ""  -> everything
   *   "preset"    -> isPreset(session) is true
   *   "custom"    -> personal / imported sessions
   *   any other   -> session.focus equals the value (a component id)
   */
  function matchesCategory(session, category, isPreset) {
    if (!category || category === "all") return true;
    if (session == null) return false;
    if (category === "preset") return typeof isPreset === "function" ? !!isPreset(session) : false;
    if (category === "custom") return typeof isPreset === "function" ? !isPreset(session) : true;
    return session.focus === category;
  }

  function filterSessions(sessions, opts) {
    opts = opts || {};
    var list = Array.isArray(sessions) ? sessions : [];
    return list.filter(function (session) {
      return matchesQuery(session, opts.query) &&
        matchesCategory(session, opts.category, opts.isPreset);
    });
  }

  /* "Workout 1 (Upper Body Strength)" -> title "Upper Body Strength",
   * ref "Workout 1". Name storage and IDs stay untouched. Only applies to
   * built-in presets so a personal session whose name happens to start with
   * "Workout 1 (...)" keeps its own title. */
  function titleParts(session, isPreset) {
    var raw = session && session.name ? String(session.name) : "";
    if (isPreset && typeof isPreset === "function" ? isPreset(session) : !!isPreset) {
      var m = /^Workout\s+(\d+)\s*\((.+)\)\s*$/i.exec(raw);
      if (m) return { title: m[2], ref: "Workout " + m[1], index: Number(m[1]), raw: raw };
    }
    return { title: raw, ref: "", index: null, raw: raw };
  }

  function displayTitle(session, isPreset) {
    return titleParts(session, isPreset).title;
  }

  return {
    norm: norm,
    searchText: searchText,
    matchesQuery: matchesQuery,
    matchesCategory: matchesCategory,
    filterSessions: filterSessions,
    titleParts: titleParts,
    displayTitle: displayTitle
  };
});
