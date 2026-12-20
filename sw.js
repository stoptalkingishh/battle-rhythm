"use strict";
/* Battle Rhythm offline shell (service worker).
 *
 * Why this exists: the app is a static GitHub Pages site used in lanes,
 * armories and field environments where the network is unreliable or absent.
 * The app shell (HTML, CSS, JS, manifest, icons) is precached on install;
 * same-origin plates and exercise figures are runtime-cached as they are
 * viewed. Google Drive and other cross-origin requests are left to the network
 * so backups never serve a stale token or document.
 *
 * The cache version mirrors the ?v=battle-rhythm-N tag in index.html.
 * tests/service-worker.test.js fails if the two drift, and checks that every
 * local script/link in index.html is in PRECACHE so a partial deploy cannot
 * silently break offline.
 */
var CACHE_VERSION = "battle-rhythm-62";
var CACHE_NAME = "br-shell-" + CACHE_VERSION;

var PRECACHE = [
  "./",
  "index.html",
  "css/styles.css?v=battle-rhythm-62",
  "manifest.webmanifest?v=battle-rhythm-62",
  "js/data/exercises.js?v=battle-rhythm-62",
  "js/data/exercises-atp.js?v=battle-rhythm-62",
  "js/data/exercise-extras.js?v=battle-rhythm-62",
  "js/data/doctrine.js?v=battle-rhythm-62",
  "js/data/movement-guides.js?v=battle-rhythm-62",
  "js/data/muscle-maps.js?v=battle-rhythm-62",
  "assets/plates/ai/registry.js?v=battle-rhythm-62",
  "js/data/workout-cards.js?v=battle-rhythm-62",
  "js/data/aft-standards.js?v=battle-rhythm-62",
  "js/run-visual.js?v=battle-rhythm-62",
  "js/data/atp-figures.js?v=battle-rhythm-62",
  "js/exercise-coach.js?v=battle-rhythm-62",
  "js/data/preset-workouts.js?v=battle-rhythm-62",
  "js/data/preset-programs.js?v=battle-rhythm-62",
  "js/data/aft-results.js?v=battle-rhythm-62",
  "js/data/tracker-schema.js?v=battle-rhythm-62",
  "js/data/timer-core.js?v=battle-rhythm-62",
  "js/data/circuit-timer.js?v=battle-rhythm-62",
  "js/data/plate-math.js?v=battle-rhythm-62",
  "js/data/focus-session.js?v=battle-rhythm-62",
  "js/config.js?v=battle-rhythm-62",
  "js/sync-core.js?v=battle-rhythm-62",
  "js/drive.js?v=battle-rhythm-62",
  "js/cloud.js?v=battle-rhythm-62",
  "js/timer.js?v=battle-rhythm-62",
  "js/data/set-history.js?v=battle-rhythm-62",
  "js/data/set-types.js?v=battle-rhythm-62",
  "js/data/pr-records.js?v=battle-rhythm-62",
  "js/data/session-picker.js?v=battle-rhythm-62",
  "js/data/activity-insights.js?v=battle-rhythm-62",
  "js/data/structural-balance.js?v=battle-rhythm-62",
  "js/data/local-coach.js?v=battle-rhythm-62",
  "js/data/calculators.js?v=battle-rhythm-62",
  "js/data/progression.js?v=battle-rhythm-62",
  "js/data/onerm.js?v=battle-rhythm-62",
  "js/data/muscle-groups.js?v=battle-rhythm-62",
  "js/data/body-map-builder.js?v=battle-rhythm-62",
  "js/data/history-adapter.js?v=battle-rhythm-62",
  "js/data/wakelock.js?v=battle-rhythm-62",
  "js/data/heatmap.js?v=battle-rhythm-62",
  "js/data/plan-share.js?v=battle-rhythm-62",
  "js/data/recovery.js?v=battle-rhythm-62",
  "js/data/bodyweight.js?v=battle-rhythm-62",
  "js/data/supersets.js?v=battle-rhythm-62",
  "js/data/weekly-plan.js?v=battle-rhythm-62",
  "js/data/regiment-analytics.js?v=battle-rhythm-62",
  "js/data/freestyle-prefill.js?v=battle-rhythm-62",
  "js/data/custom-exercises.js?v=battle-rhythm-62",
  "js/data/importers.js?v=battle-rhythm-62",
  "js/data/notifications.js?v=battle-rhythm-62",
  "js/data/training-cycles.js?v=battle-rhythm-62",
  "js/data/qr-code.js?v=battle-rhythm-62",
  "js/chart.js?v=battle-rhythm-62",
  "js/data/dom-attrs.js?v=battle-rhythm-62",
  "js/data/filters.js?v=battle-rhythm-62",
  "js/data/session-text.js?v=battle-rhythm-62",
  "js/data/capabilities.js?v=battle-rhythm-62",
  "js/data/data-export.js?v=battle-rhythm-62",
  "js/data/drive-status.js?v=battle-rhythm-62",
  "js/data/i18n.js?v=battle-rhythm-62",
  "js/data/locale-en.js?v=battle-rhythm-62",
  "js/data/locale-es.js?v=battle-rhythm-62",
  "js/data/locale-fr.js?v=battle-rhythm-62",
  "js/data/locale-de.js?v=battle-rhythm-62",
  "js/data/locale-pt.js?v=battle-rhythm-62",
  "js/app.js?v=battle-rhythm-62",
  "assets/icons/icon-192.png?v=battle-rhythm-62",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE);
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf("br-shell-") === 0 && key !== CACHE_NAME;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  /* Cross-origin: fonts, Google Drive, OAuth. Let the network handle them. */
  if (url.origin !== self.location.origin) return;

  /* Navigations: network-first so a fresh deploy is picked up, falling back to
   * the cached shell when offline. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put("index.html", copy); });
        }
        return response;
      }).catch(function () {
        return caches.match("index.html").then(function (cached) {
          return cached || caches.match("./");
        });
      })
    );
    return;
  }

  /* Static assets: cache-first, then network, caching successful same-origin
   * responses (plates and figures are added as the user views them). */
  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        if (response && response.status === 200 && response.type === "basic") {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
