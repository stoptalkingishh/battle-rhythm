"use strict";
/* French catalog (window.BR_LOCALE_FR).
 *
 * Deliberately small, like locale-es.js: it translates the shared weekday
 * vocabulary and the weekly-plan / language-selector strings only. Every key
 * it omits falls back to English per key, never to a blank card. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_LOCALE_FR = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  return {
    "weekday.0": "lundi",
    "weekday.1": "mardi",
    "weekday.2": "mercredi",
    "weekday.3": "jeudi",
    "weekday.4": "vendredi",
    "weekday.5": "samedi",
    "weekday.6": "dimanche",

    "weekly.today": "Aujourd'hui : {name}",
    "weekly.nothingToday": "Rien de programmé aujourd'hui.",
    "weekly.noSession": "— aucune séance —",
    "weekly.reschedule": "Reprogrammer",
    "weekly.rescheduleLabel": "Reprogrammer :",
    "weekly.rescheduled": "Séance reprogrammée",
    "weekly.moveFailed": "Déplacement impossible : {reason}",

    "language.label": "Langue"
  };
});
