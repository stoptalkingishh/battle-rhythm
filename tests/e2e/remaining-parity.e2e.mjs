/* End-to-end browser test: remaining openGym / GymMane parity wiring.
 *
 * Covers the UI glue that pure unit tests cannot see:
 *   - extra locale packs in the language selector
 *   - extra field-library exercises + movement guide modal
 *   - exercise import (JSON) and workout-history import (CSV)
 *   - set types in the result form + volume/reps summary rules
 *   - per-rep-range PR table and local coach tips in Progress
 *   - the generic calculator center modal
 *   - body-map tap-to-build and the rotation/deload planner in Builder
 *   - Web Share fallback and the PWA install prompt buttons
 */
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { launch, findBrowser } from './lib/cdp.mjs';
import { serve } from './lib/server.mjs';
import { Page } from './lib/page.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function readyFor(view) {
  return `document.readyState === "complete" && !!document.querySelector('#main-nav .nav-btn.active[data-view=${JSON.stringify(view)}]') && document.querySelector('section[data-view=${JSON.stringify(view)}]').classList.contains('active')`;
}

const browserPath = findBrowser();
const required = process.env.BR_E2E_REQUIRED === '1';
const unavailable = !browserPath && !required;

const SESSIONS = [
  {
    id: 's-rem-1',
    name: 'Remaining Parity Session',
    duration: 45,
    focus: 'muscular-strength',
    rpe: 7,
    format: 'session',
    circuit: { rounds: 3, work: '45 sec', rest: '30 sec' },
    notes: 'Seeded for parity E2E.',
    tags: ['test'],
    safetyConfirmed: true,
    phases: {
      prep: { name: 'Preparation', items: [{ id: 'p-1', type: 'drill', ref: 'pd', label: 'Prep Drill', sets: '', reps: '', duration: '5 min', rest: '' }] },
      activity: {
        name: 'Activity',
        items: [
          { id: 'i-deadlift', type: 'exercise', ref: 's1-deadlift', label: 'Deadlift', sets: '2', reps: '5', duration: '', rest: '60s', machine: 'barbell' },
          { id: 'i-bench', type: 'exercise', ref: 's3-bench-press', label: 'Bench Press', sets: '2', reps: '5', duration: '', rest: '60s', machine: 'barbell' }
        ]
      },
      recovery: { name: 'Recovery', items: [{ id: 'r-1', type: 'drill', ref: 'rd', label: 'Recovery Drill', sets: '', reps: '', duration: '2 min', rest: '' }] }
    }
  },
  {
    id: 's-rem-2',
    name: 'Second Seeded Session',
    duration: 30,
    focus: 'muscular-endurance',
    rpe: 6,
    format: 'session',
    circuit: { rounds: 3, work: '45 sec', rest: '30 sec' },
    notes: '',
    tags: ['test'],
    safetyConfirmed: true,
    phases: {
      prep: { name: 'Preparation', items: [] },
      activity: { name: 'Activity', items: [{ id: 'i-squat', type: 'exercise', ref: 's2-squat', label: 'Squat', sets: '2', reps: '8', duration: '', rest: '60s', machine: 'barbell' }] },
      recovery: { name: 'Recovery', items: [] }
    }
  }
];

const CSV = [
  'Date,Workout Name,Exercise Name,Weight,Reps',
  '2026-04-01,Imported Upper,Bench Press,135,5',
  '2026-04-02,Imported Upper,Bench Press,140,5'
].join('\n');

const EXERCISES_JSON = JSON.stringify([
  { name: 'Sandbag Clean', equipment: 'Sandbag', muscles: 'Quads, glutes; secondary back', component: 'muscular-strength', cues: ['Stay tall', 'Drive through the feet'] }
]);

async function setFileInput(page, selector, name, mime, content) {
  await page.run(`
    const input = document.querySelector(${JSON.stringify(selector)});
    const dt = new DataTransfer();
    dt.items.add(new File([${JSON.stringify(content)}], ${JSON.stringify(name)}, { type: ${JSON.stringify(mime)} }));
    input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  `);
}

describe('Remaining parity: locales, extras, importers, set types, PRs, coach, calculators, body map, rotations (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser;
  let site;
  let page;

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    await page.run(`
      localStorage.clear();
      localStorage.setItem("br_sessions", ${JSON.stringify(JSON.stringify(SESSIONS))});
      localStorage.setItem("br_tracker_active", ${JSON.stringify(JSON.stringify({ sessionId: 's-rem-1', date: '2026-04-06' }))});
    `);
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('loads every new module without console or page errors', async () => {
    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    const loaded = await page.evaluate(`
      ["BR_SET_TYPES","BR_PR_RECORDS","BR_CALCULATORS","BR_IMPORTERS","BR_BODY_BUILDER","BR_TRAINING_CYCLES","BR_LOCAL_COACH","BR_EXERCISE_EXTRAS","BR_LOCALE_FR","BR_LOCALE_DE","BR_LOCALE_PT"]
        .every(name => !!window[name])
    `);
    assert.equal(loaded, true, 'all parity modules are loaded');
  });

  it('offers en/es/fr/de/pt in Settings language and switches the weekly plan copy', async () => {
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open for language' });
    assert.equal(await page.evaluate('!!document.querySelector("#home-weekly select#settings-language")'), false, 'language selector is not in Weekly plan');
    const options = await page.evaluate('Array.from(document.querySelector("#settings-language").options).map(o => o.value)');
    assert.deepEqual(options, ['de', 'en', 'es', 'fr', 'pt']);
    await page.run(`
      const sel = document.querySelector("#settings-language");
      sel.value = "fr";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#home-weekly").textContent.includes("lundi")', { label: 'French weekday names render' });
    const locale = await page.evaluate('window.BR_I18N.getLocale()');
    assert.equal(locale, 'fr');
    await page.run(`
      const sel = document.querySelector("#settings-language");
      sel.value = "en";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#home-weekly").textContent.includes("Monday")', { label: 'switched back to English' });
    await page.run('document.querySelector("#settings-cancel").click();');
    await page.waitFor('document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings closed' });
  });

  it('shows the local coach check-in on Home', async () => {
    const text = await page.evaluate('document.querySelector("#home-coach").textContent');
    assert.ok(text.trim().length > 10, 'home coach panel has content');
    assert.match(text, /Log a baseline session|Nothing needs attention|Training rhythm|Consider|week/i);
  });

  it('includes the extra field-library exercises, opens their guide, and imports custom exercises from JSON', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="library"]\').click()');
    await page.waitFor(readyFor('library'), { label: 'library view' });

    const count = await page.evaluate('document.querySelector("#lib-count").textContent');
    assert.match(count, /267 of 267 exercises/, '243 doctrine + 24 field-library extras');

    await page.run(`
      const s = document.querySelector("#search-input");
      s.value = "Goblet Squat";
      s.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#exercise-grid").textContent.includes("Goblet Squat")', { label: 'extra exercise is searchable' });
    await page.run(`
      Array.from(document.querySelectorAll("#exercise-grid .exercise-tile"))
        .find(c => c.textContent.includes("Goblet Squat")).click();
    `);
    await page.waitFor('!document.querySelector("#ex-modal").classList.contains("hidden")', { label: 'extra exercise guide modal open' });
    const guide = await page.evaluate('document.querySelector("#ex-modal").textContent');
    assert.match(guide, /Goblet Squat/);
    assert.match(guide, /Movement sequence/);
    assert.match(guide, /Coaching steps/);
    const plateSrc = await page.evaluate('(document.querySelector("#ex-modal-body img.coach-anatomy-plate") || {}).getAttribute ? document.querySelector("#ex-modal-body img.coach-anatomy-plate").getAttribute("src") : ""');
    assert.match(plateSrc, /assets\/plates\/svg\/fx1-goblet-squat\.svg/);
    await page.run('document.querySelector("#ex-modal-close").click();');

    await page.run(`
      const s = document.querySelector("#search-input");
      s.value = "";
      s.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await setFileInput(page, '#library-import-exercises', 'exercises.json', 'application/json', EXERCISES_JSON);
    await page.waitFor('document.querySelector("#library-import-status").textContent.includes("Imported 1 custom exercise")', { label: 'exercise import status' });
    await page.waitFor('document.querySelector("#lib-count").textContent.includes("268 of 268")', { label: 'custom exercise joins library count' });
    const custom = await page.evaluate('JSON.parse(localStorage.getItem("br_custom_exercises") || "[]").map(x => x.name)');
    assert.deepEqual(custom, ['Sandbag Clean']);
  });

  it('imports a workout-history CSV into completed tracker log entries', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click()');
    await page.waitFor(readyFor('tracker'), { label: 'tracker view' });
    await setFileInput(page, '#tracker-import-workout', 'workouts.csv', 'text/csv', CSV);
    await page.waitFor('document.querySelector("#tracker-import-status").textContent.includes("Imported 2 workout")', { label: 'workout import status' });
    await page.waitFor('document.querySelector("#tracker-log").textContent.includes("Imported Upper")', { label: 'imported workout shown in log' });
    const logs = await page.evaluate('JSON.parse(localStorage.getItem("br_tracker"))');
    assert.ok(logs['2026-04-01'].sessions, 'first imported date stored');
    assert.ok(logs['2026-04-02'].sessions, 'second imported date stored');
    const importedRef = await page.evaluate(`
      Object.values(JSON.parse(localStorage.getItem("br_tracker"))["2026-04-01"].sessions)[0]
        .snapshot.phases.activity.items[0].ref
    `);
    assert.equal(importedRef, 's3-bench-press', 'known exercise name resolves to the library ref');
  });

  it('logs set types in the Tracker and excludes warm-up sets from volume/reps', async () => {
    await page.run(`
      const sel = document.querySelector("#track-session");
      sel.value = "s-rem-1";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Remaining Parity Session")', { label: 'seeded session active in tracker' });

    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item"))
        .find(r => r.querySelector(".content h4").textContent === "Deadlift");
      Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Log").click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item"))
          .find(r => r.querySelector(".content h4").textContent === "Deadlift");
        return row && !row.querySelector(".log-form").classList.contains("hidden");
      })()
    `, { label: 'deadlift result form open' });

    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item"))
        .find(r => r.querySelector(".content h4").textContent === "Deadlift");
      const form = row.querySelector(".log-form");
      const setVal = (input, value) => { input.value = value; input.dispatchEvent(new Event("input", { bubbles: true })); };
      const addSet = () => Array.from(form.querySelectorAll("button")).find(b => b.textContent.trim() === "+ Set").click();
      setVal(form.querySelector('input[placeholder="Weight"]'), "185");
      setVal(form.querySelector('input[placeholder="Reps"]'), "5");
      addSet();
      addSet();
      const ws = form.querySelectorAll('input[placeholder="Weight"]');
      const rs = form.querySelectorAll('input[placeholder="Reps"]');
      const ts = form.querySelectorAll('select[aria-label="Set type"]');
      setVal(ws[1], "135"); setVal(rs[1], "8");
      ts[1].value = "drop"; ts[1].dispatchEvent(new Event("change", { bubbles: true }));
      setVal(ws[2], "95"); setVal(rs[2], "10");
      ts[2].value = "warmup"; ts[2].dispatchEvent(new Event("change", { bubbles: true }));
      Array.from(form.querySelectorAll("button")).find(b => b.textContent.trim() === "Save result").click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item"))
          .find(r => r.querySelector(".content h4").textContent === "Deadlift");
        return row && row.classList.contains("done");
      })()
    `, { label: 'deadlift logged' });

    const stored = await page.evaluate(`
      (() => {
        const entry = JSON.parse(localStorage.getItem("br_tracker"))["2026-04-06"].sessions["s-rem-1"];
        return entry.results["i-deadlift"].actual.sets;
      })()
    `);
    assert.deepEqual(stored, [
      { weight: '185', reps: '5', warmup: false },
      { weight: '135', reps: '8', warmup: false, type: 'drop' },
      { weight: '95', reps: '10', warmup: true, type: 'warmup' }
    ]);

    const summary = await page.evaluate('document.querySelector("#tracker-active .tracker-live-summary").textContent');
    assert.match(summary, /3 sets/);
    assert.match(summary, /13 reps/);
    assert.match(summary, /volume 2005/);

    await page.run('Array.from(document.querySelectorAll("#tracker-active button")).find(b => b.textContent.trim() === "Mark Complete").click();');
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active button")).some(b => b.textContent.trim() === "Completed")', { label: 'session marked complete' });
  });

  it('renders per-rep-range PR records and coach tips in Progress', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="progress"]\').click()');
    await page.waitFor(readyFor('progress'), { label: 'progress view' });
    await page.waitFor('document.querySelector("#progress-prs").textContent.includes("Deadlift")', { label: 'PR table includes deadlift' });
    const prs = await page.evaluate('document.querySelector("#progress-prs").textContent');
    assert.match(prs, /185 × 5 \(2026-04-06\)/);
    assert.match(prs, /135 × 8 \(2026-04-06\)/);
    assert.doesNotMatch(prs, /95 × 10/, 'warm-up set must not become a rep-range PR');
    assert.match(await page.evaluate('document.querySelector("#progress-coach").textContent'), /Training rhythm|Nothing needs attention|Consider|body|volume/i);
  });

  it('opens the calculator center, computes 1RM and plate load generically', async () => {
    await page.run('document.querySelector("#calc-open-btn").click();');
    await page.waitFor('!document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calculator modal open' });
    const count = await page.evaluate('document.querySelector("#calc-pick").options.length');
    assert.equal(count, 16, 'sixteen calculators registered');

    await page.run(`
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
      setVal(document.querySelector("#calc-field-weight"), "185");
      setVal(document.querySelector("#calc-field-reps"), "5");
      document.querySelector("#calc-run").click();
    `);
    await page.waitFor('document.querySelector("#calc-result").textContent.includes("215.8 estimated 1RM")', { label: 'Epley 1RM result' });

    await page.run(`
      const pick = document.querySelector("#calc-pick");
      pick.value = "plate-load";
      pick.dispatchEvent(new Event("change", { bubbles: true }));
      const target = document.querySelector("#calc-field-target");
      target.value = "225";
      target.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#calc-result").textContent.includes("45 + 45 per side")', { label: 'plate load result' });
    await page.run('document.querySelector("#calc-close").click();');
    await page.waitFor('document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calculator modal closed' });
  });

  it('builds a session draft from the body-map builder', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="builder"]\').click()');
    await page.waitFor(readyFor('builder'), { label: 'builder view' });
    await page.waitFor('!!document.querySelector("#body-map-builder .body-map-region")', { label: 'body map rendered' });
    await page.run(`
      Array.from(document.querySelectorAll("#body-map-builder .body-map-region"))
        .find(b => b.getAttribute("aria-label") === "Chest").click();
    `);
    await page.waitFor('document.querySelector("#body-map-builder").textContent.includes("Selected: Chest")', { label: 'chest region selected' });
    await page.waitFor('document.querySelector("#body-map-builder").textContent.includes("Bench Press")', { label: 'matching exercise listed' });
    await page.run(`
      Array.from(document.querySelectorAll("#body-map-builder button"))
        .find(b => b.textContent.trim().startsWith("Build session from")).click();
    `);
    await page.waitFor('!document.querySelector("#session-editor").classList.contains("hidden") && document.querySelector("#session-name").value.includes("Body-map session")', { label: 'body-map draft session editor open' });
    const activityNames = await page.evaluate(`
      Array.from(document.querySelectorAll("#session-structure > .card"))[1]
        .querySelectorAll(".phase-item-name").length
    `);
    assert.ok(activityNames >= 1, 'body-map draft has at least one activity item');
    await page.run('document.querySelector("#session-cancel").click();');
  });

  it('creates a multi-week rotation with a deload week from the planner', async () => {
    await page.waitFor('!!document.querySelector("#rotation-planner button.btn-gold")', { label: 'rotation planner rendered' });
    await page.run(`
      const name = document.querySelector('#rotation-planner input[aria-label="Rotation name"]');
      name.value = "Field Test Rotation";
      name.dispatchEvent(new Event("input", { bubbles: true }));
      const chip = Array.from(document.querySelectorAll("#rotation-planner .chip"))
        .find(c => c.textContent.trim() === "Remaining Parity Session");
      chip.click();
    `);
    await page.waitFor(`
      (() => {
        const btn = document.querySelector("#rotation-planner button.btn-gold");
        return btn && !btn.disabled && btn.textContent.includes("Create rotation");
      })()
    `, { label: 'rotation button enabled' });
    await page.run('document.querySelector("#rotation-planner button.btn-gold").click();');
    await page.waitFor('JSON.parse(localStorage.getItem("br_regiments") || "[]").length >= 4', { label: 'rotation regiments saved' });

    const result = await page.evaluate(`
      (() => {
        const regs = JSON.parse(localStorage.getItem("br_regiments") || "[]");
        const sessions = JSON.parse(localStorage.getItem("br_sessions") || "[]");
        const deload = sessions.find(s => s.id === "s-rem-1-deload") || null;
        return {
          ids: regs.map(r => r.id),
          names: regs.map(r => r.name),
          deloadFound: !!deload,
          deloadName: deload ? deload.name : "",
          deloadSets: deload ? deload.phases.activity.items.map(i => i.sets) : []
        };
      })()
    `);
    assert.ok(result.ids.includes('rotation-field-test-rotation-w1'));
    assert.ok(result.ids.includes('rotation-field-test-rotation-w4'));
    assert.ok(result.names.some(name => /Week 4 \(Deload\)/.test(name)), 'week 4 is a deload');
    assert.equal(result.deloadFound, true, 'deload session copy saved');
    assert.match(result.deloadName, /\(Deload\)$/);
    assert.ok(result.deloadSets.every(sets => Number(sets) <= 1), 'deload halves planned sets');
  });

  it('prefills the tracker result set type from a planned set type', async () => {
    await page.run('document.querySelector("#new-session-btn").click();');
    await page.waitFor('!document.querySelector("#session-editor").classList.contains("hidden")', { label: 'new session editor' });
    await page.run(`
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
      setVal(document.querySelector("#session-name"), "Planned Set Type Probe");
      const safety = document.querySelector("#session-safety-confirm");
      safety.checked = true; safety.dispatchEvent(new Event("change", { bubbles: true }));
      const activity = document.querySelectorAll("#session-structure > .card")[1];
      const pick = activity.querySelector(".phase-add select");
      pick.value = "exercise:s1-deadlift"; pick.dispatchEvent(new Event("change", { bubbles: true }));
      Array.from(activity.querySelectorAll(".phase-add button")).find(b => b.textContent.trim() === "Add").click();
    `);
    await page.waitFor('!!document.querySelector("#session-structure .phase-item")', { label: 'planned deadlift item' });
    await page.run(`
      const item = Array.from(document.querySelectorAll("#session-structure .phase-item"))
        .find(x => x.textContent.includes("Deadlift"));
      const type = item.querySelector('select[aria-label="Set type for Deadlift"]');
      type.value = "drop"; type.dispatchEvent(new Event("change", { bubbles: true }));
      document.querySelector("#session-save").click();
    `);
    await page.waitFor('document.querySelector("#session-editor").classList.contains("hidden")', { label: 'session saved' });
    const sessionId = await page.evaluate('JSON.parse(localStorage.getItem("br_sessions")).find(s => s.name === "Planned Set Type Probe").id');

    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker view' });
    await page.run(`
      const sel = document.querySelector("#track-session");
      sel.value = ${JSON.stringify(sessionId)};
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Planned Set Type Probe")', { label: 'probe session active' });
    const prefill = await page.evaluate(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item"))
          .find(r => r.querySelector(".content h4").textContent === "Deadlift");
        Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Log").click();
        return Array.from(row.querySelector(".log-form").querySelectorAll('select[aria-label="Set type"]')).map(s => s.value);
      })()
    `);
    assert.deepEqual(prefill, ['drop']);
    await page.run('document.querySelector("#track-date").dispatchEvent(new Event("change", { bubbles: true }));');
  });

  it('shares a session through Web Share and surfaces the install prompt', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="home"]\').click()');
    await page.waitFor(readyFor('home'), { label: 'home view' });
    await page.run(`
      window.__shared = null;
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: (payload) => { window.__shared = payload; return Promise.resolve(); }
      });
      const row = Array.from(document.querySelectorAll("#home-saved-sessions .list-item"))
        .find(r => r.textContent.includes("Remaining Parity Session"));
      Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Share").click();
    `);
    await page.waitFor('!!window.__shared', { label: 'navigator.share called' });
    const shared = await page.evaluate('window.__shared');
    assert.equal(shared.title, 'Remaining Parity Session');
    assert.match(shared.text, /REMAINING PARITY SESSION/i);
    assert.match(shared.url, /#builder$/);

    await page.run(`
      window.__installPrompted = false;
      const ev = new Event("beforeinstallprompt");
      ev.prompt = function () { window.__installPrompted = true; };
      ev.userChoice = Promise.resolve({ outcome: "accepted" });
      window.dispatchEvent(ev);
      document.querySelector("#settings-btn").click();
    `);
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    const modalText = await page.evaluate('document.querySelector("#settings-modal").textContent');
    assert.match(modalText, /Import workouts & exercises/);
    assert.doesNotMatch(modalText, /docs\/parity-and-self-hosting\.md|README/);
    assert.match(modalText, /Preferences, Google Drive backup/);
    await page.waitFor('!document.querySelector("#settings-install-btn").classList.contains("hidden")', { label: 'install button shown after prompt event' });
    await page.run('document.querySelector("#settings-install-btn").click();');
    await page.waitFor('window.__installPrompted === true', { label: 'install prompt invoked' });
    await page.run('document.querySelector("#settings-cancel").click();');

    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
  });
});
