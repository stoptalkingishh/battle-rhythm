"use strict";
/* Portuguese catalog (window.BR_LOCALE_PT).
 *
 * Same small scope as locale-es.js: weekday names plus the weekly-plan and
 * language-selector strings. Missing keys fall back to English per key. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BR_LOCALE_PT = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  return {
    "weekday.0": "segunda-feira",
    "weekday.1": "terça-feira",
    "weekday.2": "quarta-feira",
    "weekday.3": "quinta-feira",
    "weekday.4": "sexta-feira",
    "weekday.5": "sábado",
    "weekday.6": "domingo",

    "weekly.today": "Hoje: {name}",
    "weekly.nothingToday": "Nada programado para hoje.",
    "weekly.noSession": "— sem sessão —",
    "weekly.reschedule": "Reagendar",
    "weekly.rescheduleLabel": "Reagendar:",
    "weekly.rescheduled": "Sessão reagendada",
    "weekly.moveFailed": "Não é possível mover: {reason}",

    "language.label": "Idioma"
  };
});
