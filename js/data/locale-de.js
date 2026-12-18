"use strict";
/* German catalog (window.BR_LOCALE_DE).
 *
 * Same small scope as locale-es.js: weekday names plus the weekly-plan and
 * language-selector strings. Missing keys fall back to English per key. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_LOCALE_DE = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  return {
    "weekday.0": "Montag",
    "weekday.1": "Dienstag",
    "weekday.2": "Mittwoch",
    "weekday.3": "Donnerstag",
    "weekday.4": "Freitag",
    "weekday.5": "Samstag",
    "weekday.6": "Sonntag",

    "weekly.today": "Heute: {name}",
    "weekly.nothingToday": "Heute nichts geplant.",
    "weekly.noSession": "— keine Einheit —",
    "weekly.reschedule": "Verschieben",
    "weekly.rescheduleLabel": "Verschieben:",
    "weekly.rescheduled": "Einheit verschoben",
    "weekly.moveFailed": "Verschieben nicht möglich: {reason}",

    "language.label": "Sprache"
  };
});
