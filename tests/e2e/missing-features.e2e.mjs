/* End-to-end browser test: feasible parity gaps wired into the UI.
 *
 * Covers:
 *   - full UI localization on static chrome and dynamic labels
 *   - settings preferences (unit, 1RM formula, effort scale) + effects
 *   - advanced Builder item controls (mode/perside/bodyweight/effort)
 *   - per-set RPE/RIR logging and summary
 *   - cardio result form fields
 *   - freestyle session flow with history/progression prefill
 *   - circuit / interval timer
 *   - URL-fragment plan links + QR + incoming link import
 *   - SVG plates for the field-library extras (also asserted in remaining-parity)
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

const SEED_SESSIONS = [
  {
    id: 's-circuit-probe', name: 'Circuit Probe', duration: 30, focus: 'muscular-endurance', rpe: 5,
    format: 'circuit', circuit: { rounds: 2, work: '5 sec', rest: '5 sec' },
    notes: '', tags: ['probe'], safetyConfirmed: true,
    phases: {
      prep: { name: 'Preparation', items: [{ id: 'cp-1', type: 'drill', ref: 'pd', label: 'Prep Drill', sets: '', reps: '', duration: '5 min', rest: '' }] },
      activity: { name: 'Activity', items: [{ id: 'ca-1', type: 'exercise', ref: 's2-squat', label: 'Squat', sets: '2', reps: '8', duration: '', rest: '60s', machine: 'barbell' }] },
      recovery: { name: 'Recovery', items: [{ id: 'cr-1', type: 'drill', ref: 'rd', label: 'Recovery Drill', sets: '', reps: '', duration: '2 min', rest: '' }] }
    }
  }
];

describe('Feasible parity gaps: localization, preferences, advanced fields, per-set effort, freestyle, circuit timer, plan links/QR (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser;
  let site;
  let page;
  let advancedSessionId = '';
  let planHash = '';

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    await page.run(`
      localStorage.clear();
      localStorage.setItem("br_sessions", ${JSON.stringify(JSON.stringify(SEED_SESSIONS))});
    `);
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('switches all static chrome across es/fr/de/pt/en and keeps forms intact', async () => {
    const expected = { es: ['Inicio', 'Biblioteca de ejercicios', 'Configuración'], fr: ['Accueil', "Bibliothèque d'exercices", 'Paramètres'], de: ['Start', 'Übungsbibliothek', 'Einstellungen'], pt: ['Início', 'Biblioteca de exercícios', 'Configurações'] };
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open for language' });
    assert.equal(await page.evaluate('document.querySelector("#settings-language") !== null'), true, 'language selector lives in Settings');
    for (const [tag, [nav, libTitle, settingsAria]] of Object.entries(expected)) {
      await page.run(`
        const sel = document.querySelector("#settings-language");
        sel.value = ${JSON.stringify(tag)};
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      `);
      await page.waitFor(`document.documentElement.lang === ${JSON.stringify(tag)} && document.querySelector('#main-nav .nav-btn[data-view="home"]').textContent.trim() === ${JSON.stringify(nav)}`, { label: `${tag} nav/chrome` });
      const info = await page.evaluate(`
        (() => ({
          libTitle: document.querySelector('section[data-view="library"] .section-title').textContent.trim(),
          settingsAria: document.querySelector('#settings-btn').getAttribute('aria-label'),
          searchPh: document.querySelector('#search-input').getAttribute('placeholder'),
          hasSettingsImport: !!document.querySelector('#settings-import-workout'),
          hasLibraryImport: !!document.querySelector('#library-import-exercises'),
          rawKeys: /\\b(?:ui|action|tracker|builder|field|freestyle|circuit|plan|progress|settings|toast|component|source)\\.[a-zA-Z0-9]+/.test(document.body.textContent)
        }))()
      `);
      assert.equal(info.libTitle, libTitle, `${tag} library heading`);
      assert.equal(info.settingsAria, settingsAria, `${tag} settings aria`);
      assert.equal(info.hasSettingsImport, true, `${tag} settings file input survives translation`);
      assert.equal(info.hasLibraryImport, true, `${tag} library file input survives translation`);
      assert.equal(info.rawKeys, false, `${tag} rendered a raw i18n key`);
      assert.ok(info.searchPh && info.searchPh !== 'e.g. deadlift, plank, ruck', `${tag} search placeholder translated`);
    }
    await page.run(`
      const sel = document.querySelector("#settings-language");
      sel.value = "en";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor(`document.documentElement.lang === "en" && document.querySelector('#main-nav .nav-btn[data-view="home"]').textContent.trim() === "Home"`, { label: 'back to English' });
    await page.run('document.querySelector("#settings-cancel").click();');
    await page.waitFor('document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings closed after locale loop' });
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });

  it('saves unit / formula / effort preferences and applies them across the app', async () => {
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    await page.run(`
      const change = (id, value) => { const el = document.querySelector(id); el.value = value; el.dispatchEvent(new Event("change", { bubbles: true })); };
      change("#settings-unit", "kg");
      change("#settings-formula", "brzycki");
      change("#settings-effort-scale", "rir");
    `);
    await page.waitFor('document.querySelector("#settings-pref-status").textContent.includes("Preferences saved")', { label: 'preferences saved status' });
    const settings = await page.evaluate('JSON.parse(localStorage.getItem("br_settings"))');
    assert.equal(settings.unit, 'kg');
    assert.equal(settings.formula, 'brzycki');
    assert.equal(settings.effortScale, 'rir');
    await page.run('document.querySelector("#settings-cancel").click();');
  });

  it('builds a session with advanced item controls (mode, per-side, effort, set type)', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'builder view' });
    await page.run('document.querySelector("#new-session-btn").click();');
    await page.waitFor('!document.querySelector("#session-editor").classList.contains("hidden")', { label: 'session editor' });
    await page.run(`
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
      setVal(document.querySelector("#session-name"), "Advanced Controls Probe");
      const safety = document.querySelector("#session-safety-confirm");
      safety.checked = true; safety.dispatchEvent(new Event("change", { bubbles: true }));
      const activity = document.querySelectorAll("#session-structure > .card")[1];
      const pick = activity.querySelector(".phase-add select");
      pick.value = "exercise:s1-deadlift";
      Array.from(activity.querySelectorAll(".phase-add button")).find(b => b.textContent.trim() === "Add").click();
    `);
    await page.waitFor('!!document.querySelector("#session-structure .phase-item")', { label: 'deadlift added' });
    await page.run(`
      const item = Array.from(document.querySelectorAll("#session-structure .phase-item"))
        .find(x => x.textContent.includes("Deadlift"));
      const mode = item.querySelector('select[aria-label="Logging mode for Deadlift"]');
      const side = item.querySelector('input[aria-label="Per side for Deadlift"]');
      const effort = item.querySelector('input[placeholder="Effort (e.g. RPE 8)"]');
      const type = item.querySelector('select[aria-label="Set type for Deadlift"]');
      const sets = item.querySelector('input[placeholder="Sets"]');
      const reps = item.querySelector('input[placeholder="Reps/Time"]');
      side.checked = true; side.dispatchEvent(new Event("change", { bubbles: true }));
      effort.value = "RPE 8"; effort.dispatchEvent(new Event("input", { bubbles: true }));
      type.value = "drop"; type.dispatchEvent(new Event("change", { bubbles: true }));
      sets.value = "2"; sets.dispatchEvent(new Event("input", { bubbles: true }));
      reps.value = "5"; reps.dispatchEvent(new Event("input", { bubbles: true }));
      const activity = document.querySelectorAll("#session-structure > .card")[1];
      const pick = activity.querySelector(".phase-add select");
      pick.value = "exercise:a5-2-mile-run";
      Array.from(activity.querySelectorAll(".phase-add button")).find(b => b.textContent.trim() === "Add").click();
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#session-structure .phase-item")).some(x => x.textContent.includes("2-Mile Run"))', { label: '2-mile run added' });
    await page.run(`
      const item = Array.from(document.querySelectorAll("#session-structure .phase-item"))
        .find(x => x.textContent.includes("2-Mile Run"));
      const mode = item.querySelector('select[aria-label="Logging mode for 2-Mile Run"]');
      mode.value = "cardio"; mode.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#session-structure .phase-item")).find(x => x.textContent.includes("2-Mile Run")).querySelector(\'select[aria-label="Logging mode for 2-Mile Run"]\').value === "cardio"', { label: 'cardio mode selected' });
    await page.run('document.querySelector("#session-save").click();');
    await page.waitFor('document.querySelector("#session-editor").classList.contains("hidden")', { label: 'session saved' });
    const saved = await page.evaluate(`
      (() => {
        const s = JSON.parse(localStorage.getItem("br_sessions")).find(x => x.name === "Advanced Controls Probe");
        if (!s) return null;
        const dl = s.phases.activity.items.find(i => i.ref === "s1-deadlift");
        const run = s.phases.activity.items.find(i => i.ref === "a5-2-mile-run");
        return { id: s.id, dl, run };
      })()
    `);
    assert.ok(saved && saved.id, 'advanced session saved');
    advancedSessionId = saved.id;
    assert.equal(saved.dl.mode, 'reps');
    assert.equal(saved.dl.perside, true);
    assert.equal(saved.dl.bodyweight, false);
    assert.equal(saved.dl.effort, 'RPE 8');
    assert.equal(saved.dl.setType, 'drop');
    assert.equal(saved.run.mode, 'cardio');
    assert.match(saved.run.duration, /min|sec/);
  });

  it('logs per-set RIR (effort scale hides RPE) and cardio fields in the Tracker', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker' });
    await page.run(`
      const date = document.querySelector("#track-date");
      date.value = "2026-04-06"; date.dispatchEvent(new Event("change", { bubbles: true }));
      const sel = document.querySelector("#track-session");
      sel.value = ${JSON.stringify(advancedSessionId)};
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Advanced Controls Probe")', { label: 'advanced session active' });

    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
      Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Log").click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
        return row && !row.querySelector(".log-form").classList.contains("hidden");
      })()
    `, { label: 'deadlift form open' });
    const deadliftForm = await page.evaluate(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
        const form = row.querySelector(".log-form");
        return {
          setType: form.querySelector('select[aria-label="Set type"]').value,
          rpeInputs: form.querySelectorAll('input[aria-label="Set RPE"]').length,
          rirInputs: form.querySelectorAll('input[aria-label="Set RIR"]').length
        };
      })()
    `);
    assert.equal(deadliftForm.setType, 'drop', 'planned set type prefills');
    assert.equal(deadliftForm.rpeInputs, 0, 'RPE hidden when effort scale is RIR only');
    assert.equal(deadliftForm.rirInputs, 1, 'RIR input shown per set');

    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
      const form = row.querySelector(".log-form");
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
      setVal(form.querySelector('input[placeholder="Weight"]'), "185");
      setVal(form.querySelector('input[placeholder="Reps"]'), "5");
      setVal(form.querySelector('input[aria-label="Set RIR"]'), "2");
      Array.from(form.querySelectorAll("button")).find(b => b.textContent.trim() === "Save result").click();
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift").classList.contains("done")', { label: 'deadlift logged' });

    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "2-Mile Run");
      Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Log").click();
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "2-Mile Run").querySelector(".log-form").textContent.includes("Speed / pace")', { label: 'cardio fields shown' });
    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "2-Mile Run");
      const form = row.querySelector(".log-form");
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
      const fields = Array.from(form.querySelectorAll("input"));
      setVal(fields.find(i => i.placeholder === "e.g. 20 min"), "20 min");
      setVal(fields.find(i => i.placeholder === "e.g. 3 mi"), "2 mi");
      setVal(fields.find(i => i.placeholder === "e.g. 6 mph"), "6 mph");
      Array.from(form.querySelectorAll("button")).find(b => b.textContent.trim() === "Save result").click();
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "2-Mile Run").classList.contains("done")', { label: 'cardio logged' });
    const logged = await page.evaluate(`
      (() => {
        const entry = JSON.parse(localStorage.getItem("br_tracker"))["2026-04-06"].sessions[${JSON.stringify(advancedSessionId)}];
        const byLabel = {};
        Object.values(entry.results).forEach(r => {});
        const row = JSON.parse(localStorage.getItem("br_sessions")).find(s => s.id === ${JSON.stringify(advancedSessionId)});
        const dlId = row.phases.activity.items.find(i => i.ref === "s1-deadlift").id;
        const runId = row.phases.activity.items.find(i => i.ref === "a5-2-mile-run").id;
        return { dl: entry.results[dlId].actual, run: entry.results[runId].actual };
      })()
    `);
    assert.equal(logged.dl.sets[0].weight, '185');
    assert.equal(logged.dl.sets[0].rir, '2');
    assert.equal(logged.dl.sets[0].rpe, undefined);
    assert.equal(logged.run.duration, '20 min');
    assert.equal(logged.run.distance, '2 mi');
    assert.equal(logged.run.speed, '6 mph');
    assert.match(await page.evaluate('document.querySelector("#tracker-active").textContent'), /RIR 2/);
    assert.equal(await page.evaluate('window.BR_CIRCUIT_TIMER != null'), true);

    await page.run('Array.from(document.querySelectorAll("#tracker-active button")).find(b => b.textContent.trim() === "Mark Complete").click();');
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active button")).some(b => b.textContent.trim() === "Completed")', { label: 'advanced session complete' });
  });

  it('starts a freestyle session and prefills from logged history/progression', async () => {
    await page.run(`
      document.querySelector("#start-freestyle-btn").click();
      const sel = document.querySelector("#freestyle-exercise");
      sel.value = "s1-deadlift";
      document.querySelector("#freestyle-add").click();
    `);
    await page.waitFor('!!document.querySelector("#freestyle-start")', { label: 'freestyle start button' });
    await page.run('document.querySelector("#freestyle-start").click();');
    await page.waitFor('document.querySelector("#tracker-active h3").textContent.startsWith("Freestyle")', { label: 'freestyle session active' });
    await page.run(`
      const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
      Array.from(row.querySelectorAll("button")).find(b => b.textContent.trim() === "Log").click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
        return row && !row.querySelector(".log-form").classList.contains("hidden");
      })()
    `, { label: 'freestyle deadlift form open' });
    const prefill = await page.evaluate(`
      (() => {
        const row = Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Deadlift");
        const form = row.querySelector(".log-form");
        return {
          note: form.textContent,
          weight: form.querySelector('input[placeholder="Weight"]').value,
          reps: form.querySelector('input[placeholder="Reps"]').value
        };
      })()
    `);
    assert.match(prefill.note, /Prefilled from/);
    assert.ok(prefill.weight && Number(prefill.weight) >= 185, 'weight prefilled from history/progression: ' + prefill.weight);
    assert.ok(prefill.reps && Number(prefill.reps) >= 5, 'reps prefilled: ' + prefill.reps);
    const saved = await page.evaluate('JSON.parse(localStorage.getItem("br_sessions")).some(s => /^freestyle-/.test(s.id))');
    assert.equal(saved, true, 'freestyle session persisted');
  });

  it('runs the circuit / interval timer from the active circuit session', async () => {
    await page.run(`
      const sel = document.querySelector("#track-session");
      sel.value = "s-circuit-probe";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Circuit Probe")', { label: 'circuit session active' });
    const synced = await page.evaluate(`
      (() => ({
        rounds: document.querySelector('#circuit-timer input[aria-label="Rounds"]').value,
        work: document.querySelector('#circuit-timer input[aria-label="Work (e.g. 45 sec)"]').value,
        rest: document.querySelector('#circuit-timer input[aria-label="Rest (e.g. 30 sec)"]').value
      }))()
    `);
    assert.deepEqual(synced, { rounds: '2', work: '5 sec', rest: '5 sec' });
    await page.run('document.querySelector("#circuit-timer-toggle").click();');
    await page.waitFor('document.querySelector("#circuit-timer-status").textContent.trim() === "Running"', { label: 'circuit running' });
    await page.waitFor('document.querySelector("#circuit-timer-phase").textContent.includes("Round 1/2") && document.querySelector("#circuit-timer-phase").textContent.includes("Work")', { label: 'circuit phase work' });
    assert.equal(await page.evaluate('document.querySelector("#circuit-timer-time").textContent'), '00:05');
    await page.run('document.querySelector("#circuit-timer-toggle").click();');
    await page.waitFor('document.querySelector("#circuit-timer-status").textContent.trim() === "Paused"', { label: 'circuit paused' });
    await page.run('Array.from(document.querySelectorAll("#circuit-timer button")).find(b => b.textContent.trim() === "Skip phase").click();');
    await page.waitFor('document.querySelector("#circuit-timer-phase").textContent.includes("Round 1/2") && document.querySelector("#circuit-timer-phase").textContent.includes("Rest")', { label: 'circuit skipped to rest' });
    await page.run('Array.from(document.querySelectorAll("#circuit-timer button")).find(b => b.textContent.trim() === "Reset").click();');
    await page.waitFor('document.querySelector("#circuit-timer-phase").textContent.includes("Round 1/2") && document.querySelector("#circuit-timer-phase").textContent.includes("Work")', { label: 'circuit reset' });
    assert.equal(await page.evaluate('document.querySelector("#circuit-timer-time").textContent'), '00:05');
  });

  it('applies the selected 1RM formula in Progress and unit preference to plates/bodyweight', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="progress"]\').click();');
    await page.waitFor(readyFor('progress'), { label: 'progress view' });
    await page.waitFor('document.querySelector("#progress-best").textContent.includes("208.1")', { label: 'brzycki e1RM best' });
    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker for plates' });
    await page.run('Array.from(document.querySelectorAll("#tracker-active button")).find(b => b.textContent.trim() === "Plate math").click();');
    await page.waitFor('!document.querySelector("#plate-modal").classList.contains("hidden")', { label: 'plate modal open' });
    assert.equal(await page.evaluate('document.querySelector("#plate-unit").value'), 'kg');
    await page.run('document.querySelector("#plate-modal-done").click();');
    await page.run('document.querySelector(\'.nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home bodyweight unit' });
    const bwUnit = await page.evaluate('document.querySelector("#home-bodyweight select option:checked").value');
    assert.equal(bwUnit, 'kg');
  });

  it('generates a URL-fragment plan link + QR and imports it when opened', async () => {
    const planProbe = {
      id: 's-plan-link-probe', name: 'Plan Link Probe', duration: 30, focus: 'muscular-strength', rpe: 7,
      format: 'session', circuit: { rounds: 3, work: '45 sec', rest: '30 sec' }, notes: '', tags: ['test'], safetyConfirmed: true,
      phases: {
        prep: { name: 'Preparation', items: [{ id: 'lp-1', type: 'drill', ref: 'pd', label: 'Prep Drill', sets: '', reps: '', duration: '5 min', rest: '' }] },
        activity: { name: 'Activity', items: [{ id: 'lp-2', type: 'exercise', ref: 's1-deadlift', label: 'Deadlift', sets: '2', reps: '5', duration: '', rest: '60s', machine: 'barbell' }] },
        recovery: { name: 'Recovery', items: [{ id: 'lp-3', type: 'drill', ref: 'rd', label: 'Recovery Drill', sets: '', reps: '', duration: '2 min', rest: '' }] }
      }
    };
    await page.run(`
      localStorage.setItem("br_sessions", ${JSON.stringify(JSON.stringify([planProbe]))});
      localStorage.setItem("br_regiments", "[]");
    `);
    await page.goto(`${site.origin}/index.html#builder`, { ready: readyFor('builder') });
    await page.run('document.querySelector("#plan-link-open").click();');
    await page.waitFor('!document.querySelector("#plan-share-modal").classList.contains("hidden")', { label: 'plan share modal open' });
    const link = await page.evaluate('document.querySelector("#plan-share-url").value');
    assert.match(link, /#plan=[A-Za-z0-9_-]+$/);
    assert.equal(await page.evaluate('!!document.querySelector("#plan-share-qr svg")'), true, 'QR SVG rendered');
    assert.match(await page.evaluate('document.querySelector("#plan-share-note").textContent'), /Custom plan: 1 session\(s\) and 0 regiment\(s\)/);
    planHash = link.slice(link.indexOf('#'));
    await page.run('document.querySelector("#plan-share-close-btn").click();');
    await page.waitFor('document.querySelector("#plan-share-modal").classList.contains("hidden")', { label: 'plan share modal closed' });

    /* Remove the custom session, then open the shared fragment link. */
    await page.run(`
      const list = JSON.parse(localStorage.getItem("br_sessions") || "[]")
        .filter(s => s.name !== "Plan Link Probe");
      localStorage.setItem("br_sessions", JSON.stringify(list));
    `);
    await page.goto(`${site.origin}/index.html${planHash}`, { ready: readyFor('builder') });
    await page.waitFor(`
      JSON.parse(localStorage.getItem("br_sessions") || "[]").some(s => s.name === "Plan Link Probe")
    `, { label: 'plan link imported session' });
    assert.equal(await page.evaluate('location.hash'), '#builder');
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
