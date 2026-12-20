"use strict";
/* Body-map tap-to-build: tap muscles on a front/back figure, get matching
 * exercises from the library, then build a session draft.
 *
 * Pure data + selectors. Region coordinates are percentages inside a 100x200
 * schematic viewBox for the clickable hotspots; muscle ids match
 * js/data/muscle-groups.js so exercise matching and the recovery map share one
 * taxonomy.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./muscle-groups.js"));
  } else {
    root.BR_BODY_BUILDER = factory(root.BR_MUSCLE_GROUPS);
  }
})(typeof self !== "undefined" ? self : this, function (MUSC) {
  /* Interactive regions: id, label, view, muscle ids, hotspot x/y/w/h in a
   * 100 x 200 viewBox. The hotspot is a simple rounded rect over a schematic
   * body so it stays tappable on phones and keyboard-focusable as a button. */
  var REGIONS = [
    { id: "chest", label: "Chest", short: "Chest", view: "front", muscles: ["chest"], x: 34, y: 46, w: 32, h: 20 },
    { id: "shoulders", label: "Shoulders", short: "Shoulders", view: "front", muscles: ["shoulders"], x: 20, y: 37, w: 60, h: 10 },
    { id: "biceps", label: "Biceps", short: "Biceps", view: "front", muscles: ["biceps", "forearms"], x: 18, y: 66, w: 18, h: 14 },
    { id: "biceps-r", label: "Biceps", short: "Biceps", view: "front", muscles: ["biceps", "forearms"], x: 64, y: 66, w: 18, h: 14 },
    { id: "forearms-front-l", label: "Forearms / grip", short: "Forearms", view: "front", muscles: ["forearms"], x: 15, y: 82, w: 20, h: 14 },
    { id: "forearms-front-r", label: "Forearms / grip", short: "Forearms", view: "front", muscles: ["forearms"], x: 65, y: 82, w: 20, h: 14 },
    { id: "abs", label: "Abs / core", short: "Core", view: "front", muscles: ["core", "abs", "obliques"], x: 37, y: 68, w: 26, h: 26 },
    { id: "quads", label: "Quads", short: "Quads", view: "front", muscles: ["quads"], x: 31, y: 100, w: 17, h: 36 },
    { id: "quads-r", label: "Quads", short: "Quads", view: "front", muscles: ["quads"], x: 52, y: 100, w: 17, h: 36 },
    { id: "adductors", label: "Adductors", short: "Adduct", view: "front", muscles: ["adductors"], x: 43, y: 104, w: 14, h: 26 },
    { id: "calves-front", label: "Calves", short: "Calves", view: "front", muscles: ["calves"], x: 32, y: 145, w: 16, h: 26 },
    { id: "calves-front-r", label: "Calves", short: "Calves", view: "front", muscles: ["calves"], x: 52, y: 145, w: 16, h: 26 },
    { id: "traps", label: "Traps", short: "Traps", view: "back", muscles: ["traps"], x: 34, y: 34, w: 32, h: 14 },
    { id: "back", label: "Back / lats", short: "Back", view: "back", muscles: ["back", "lats"], x: 31, y: 49, w: 38, h: 28 },
    { id: "triceps", label: "Triceps", short: "Triceps", view: "back", muscles: ["triceps"], x: 18, y: 68, w: 16, h: 18 },
    { id: "triceps-r", label: "Triceps", short: "Triceps", view: "back", muscles: ["triceps"], x: 66, y: 68, w: 16, h: 18 },
    { id: "forearms-back-l", label: "Forearms / grip", short: "Forearms", view: "back", muscles: ["forearms"], x: 15, y: 87, w: 20, h: 14 },
    { id: "forearms-back-r", label: "Forearms / grip", short: "Forearms", view: "back", muscles: ["forearms"], x: 65, y: 87, w: 20, h: 14 },
    { id: "lower-back", label: "Lower back", short: "Low back", view: "back", muscles: ["back", "core"], x: 38, y: 78, w: 24, h: 14 },
    { id: "glutes", label: "Glutes", short: "Glutes", view: "back", muscles: ["glutes"], x: 32, y: 93, w: 36, h: 16 },
    { id: "hamstrings", label: "Hamstrings", short: "Hams", view: "back", muscles: ["hamstrings"], x: 31, y: 111, w: 17, h: 30 },
    { id: "hamstrings-r", label: "Hamstrings", short: "Hams", view: "back", muscles: ["hamstrings"], x: 52, y: 111, w: 17, h: 30 },
    { id: "calves-back", label: "Calves", short: "Calves", view: "back", muscles: ["calves"], x: 32, y: 145, w: 16, h: 26 },
    { id: "calves-back-r", label: "Calves", short: "Calves", view: "back", muscles: ["calves"], x: 52, y: 145, w: 16, h: 26 }
  ];

  /* Body silhouette paths for front/back in the same 100x200 viewBox. */
  var SILHOUETTE = {
    front: "M50 14 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20 M38 36 Q50 30 62 36 L70 44 L66 72 L62 74 L63 100 L58 100 L58 132 L57 180 L44 180 L43 132 L43 100 L38 100 L38 74 L32 72 L30 44 Z",
    back: "M50 14 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20 M38 36 Q50 30 62 36 L70 44 L66 72 L62 74 L63 100 L58 100 L58 132 L57 180 L44 180 L43 132 L43 100 L38 100 L38 74 L32 72 L30 44 Z"
  };

  function isKnownMuscle(id) { return !!(MUSC && MUSC.isValid && MUSC.isValid(id)); }

  function musclesForRegion(id) {
    var r = regionById(id);
    return r ? r.muscles.filter(isKnownMuscle) : [];
  }
  function regionById(id) {
    for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].id === id) return REGIONS[i];
    return null;
  }
  function regionsForView(view) {
    return REGIONS.filter(function (r) { return r.view === view; });
  }

  /* Toggle a region's muscles in the selected set. Returns a new sorted list
   * of muscle ids; selecting all of a region's muscles and tapping again
   * removes them. */
  function toggleRegion(selected, regionId) {
    var cur = Array.isArray(selected) ? selected.slice() : [];
    var add = musclesForRegion(regionId);
    if (!add.length) return cur;
    var allSelected = add.every(function (id) { return cur.indexOf(id) !== -1; });
    if (allSelected) {
      return cur.filter(function (id) { return add.indexOf(id) === -1; });
    }
    add.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
    return cur;
  }

  function toggleMuscle(selected, muscleId) {
    var cur = Array.isArray(selected) ? selected.slice() : [];
    if (!isKnownMuscle(muscleId)) return cur;
    var i = cur.indexOf(muscleId);
    if (i === -1) cur.push(muscleId); else cur.splice(i, 1);
    return cur;
  }

  function clearSelection() { return []; }

  /* Rank exercises that train any selected muscle. Primary targets score 2,
   * secondary score 1; the match count breaks ties, then name. */
  function matchingExercises(exercises, selected, limit) {
    var wanted = Array.isArray(selected) ? selected : [];
    if (!wanted.length || !MUSC) return [];
    var out = [];
    (exercises || []).forEach(function (ex) {
      if (!ex || !ex.id) return;
      var groups = MUSC.musclesOf(ex);
      var primary = groups.primary || [], secondary = groups.secondary || [];
      var score = 0, hits = [];
      wanted.forEach(function (m) {
        if (primary.indexOf(m) !== -1) { score += 2; if (hits.indexOf(m) === -1) hits.push(m); }
        else if (secondary.indexOf(m) !== -1) { score += 1; if (hits.indexOf(m) === -1) hits.push(m); }
      });
      if (score > 0) out.push({ exercise: ex, score: score, hits: hits });
    });
    out.sort(function (a, b) {
      return b.score - a.score || String(a.exercise.name).localeCompare(String(b.exercise.name));
    });
    return out.slice(0, limit || 12);
  }

  /* Build exercise items for a new session draft from chosen exercises (ids).
   * Mirrors js/app.js newItemFromExercise shape. Caller supplies id generator. */
  function buildItems(exerciseList, genId) {
    var makeId = typeof genId === "function" ? genId : (function () {
      var n = 0; return function () { n++; return "bb" + n; };
    })();
    return (exerciseList || []).map(function (ex) {
      return {
        id: makeId(), type: "exercise", ref: ex.id, label: ex.name,
        sets: "3", reps: "10", duration: "", rest: "60s", machine: "none"
      };
    });
  }

  return {
    REGIONS: REGIONS,
    SILHOUETTE: SILHOUETTE,
    regionById: regionById,
    regionsForView: regionsForView,
    musclesForRegion: musclesForRegion,
    toggleRegion: toggleRegion,
    toggleMuscle: toggleMuscle,
    clearSelection: clearSelection,
    matchingExercises: matchingExercises,
    buildItems: buildItems
  };
});
