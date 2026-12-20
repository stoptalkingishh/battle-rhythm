/* End-to-end browser test: field-parity helpers in the Tracker.
 *
 * Covers the wiring that pure unit tests cannot see:
 *   - Focus mode runs one exercise at a time, saves a set, advances, and exits.
 *   - Plate math opens from the Tracker, honours the default bar, and renders
 *     the per-side load and warm-up ramp.
 *   - Print lane card builds the print-only card and calls window.print().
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

const DATE = '2026-04-06';
const SESSION = {
  id: 's-field-1',
  name: 'Field Test Session',
  duration: 45,
  focus: 'muscular-strength',
  rpe: 7,
  format: 'session',
  circuit: { rounds: 3, work: '45 sec', rest: '30 sec' },
  notes: 'Bring water and a clipboard.',
  tags: ['test'],
  safetyConfirmed: true,
  phases: {
    prep: {
      name: 'Preparation',
      items: [{ id: 'i1', type: 'drill', ref: 'pd', label: 'Prep Drill', sets: '', reps: '', duration: '5 min', rest: '' }]
    },
    activity: {
      name: 'Activity',
      items: [{
        id: 'i2', type: 'exercise', ref: 's1-deadlift', label: 'Deadlift',
        sets: '2', reps: '5', duration: '', rest: '', machine: 'barbell'
      }]
    },
    recovery: {
      name: 'Recovery',
      items: [{ id: 'i3', type: 'drill', ref: 'rd', label: 'Recovery Drill', sets: '', reps: '', duration: '2 min', rest: '' }]
    }
  }
};

describe('Field parity: focus mode, plate math, printable lane card (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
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
      localStorage.setItem("br_sessions", ${JSON.stringify(JSON.stringify([SESSION]))});
      localStorage.setItem("br_tracker_active", ${JSON.stringify(JSON.stringify({ sessionId: SESSION.id, date: DATE }))});
    `);
    await page.goto(`${site.origin}/index.html#tracker`, { ready: readyFor('tracker') });
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Field Test Session")',
      { label: 'tracker active card for the seeded session' });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('loads the new modules without console errors', async () => {
    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    const loaded = await page.evaluate(`
      !!window.BR_FOCUS_SESSION && !!window.BR_PLATE_MATH && !!window.BR_FOCUS_SESSION.steps &&
      !!window.BR_PLATE_MATH.platesPerSide
    `);
    assert.equal(loaded, true, 'focus/plate modules are loaded');
  });

  it('runs a session in focus mode, saves a set, advances and exits', async () => {
    await page.run(`
      Array.from(document.querySelectorAll('#tracker-active button'))
        .find(b => b.textContent.trim() === 'Focus mode').click();
    `);
    await page.waitFor('!!document.querySelector("#tracker-active .focus-runner")',
      { label: 'focus runner visible' });
    await page.waitFor('document.querySelector("#tracker-active .focus-title").textContent.trim() === "Prep Drill"',
      { label: 'focus starts at the first step' });

    assert.match(
      await page.evaluate('document.querySelector("#tracker-active .focus-kicker").textContent'),
      /Step 1 of 3/,
      'focus runner shows the step count'
    );

    await page.run(`
      Array.from(document.querySelectorAll('#tracker-active .focus-nav button'))
        .find(b => b.textContent.includes('Next')).click();
    `);
    await page.waitFor('document.querySelector("#tracker-active .focus-title").textContent.trim() === "Deadlift"',
      { label: 'focus advances to the deadlift step' });

    const formOpen = await page.evaluate(`
      (() => {
        const form = document.querySelector('#tracker-active .focus-runner .log-form');
        return !!form && !form.classList.contains('hidden');
      })()
    `);
    assert.equal(formOpen, true, 'focus step shows its result form without an extra toggle');

    await page.run(`
      const form = document.querySelector('#tracker-active .focus-runner .log-form');
      const w = form.querySelector('input[placeholder="Weight"]');
      const r = form.querySelector('input[placeholder="Reps"]');
      w.value = '135'; w.dispatchEvent(new Event('input', { bubbles: true }));
      r.value = '5'; r.dispatchEvent(new Event('input', { bubbles: true }));
      Array.from(form.querySelectorAll('button')).find(b => b.textContent.trim() === 'Save result').click();
    `);
    await page.waitFor('document.querySelector("#tracker-active .focus-title").textContent.trim() === "Recovery Drill"',
      { label: 'saving a result advances to the next step' });

    const saved = await page.run(`
      const e = JSON.parse(localStorage.getItem("br_tracker") || "{}")[${JSON.stringify(DATE)}]
        .sessions[${JSON.stringify(SESSION.id)}];
      return { done: e.results.i2.done, weight: e.results.i2.actual.sets[0].weight };
    `);
    assert.deepEqual(saved, { done: true, weight: '135' });

    await page.run(`
      Array.from(document.querySelectorAll('#tracker-active .focus-actions button'))
        .find(b => b.textContent.includes('Mark done')).click();
    `);
    await page.waitFor(`document.querySelector('#tracker-active .focus-progress-text').textContent.includes('2/3')`,
      { label: 'focus progress updates after marking done' });

    await page.run(`
      Array.from(document.querySelectorAll('#tracker-active .focus-nav button'))
        .find(b => b.textContent.trim() === 'Finish').click();
    `);
    await page.waitFor('!document.querySelector("#tracker-active .focus-runner")',
      { label: 'Finish exits focus mode' });
  });

  it('opens plate math with the default bar and shows plates + warm-up ramp', async () => {
    await page.run(`
      Array.from(document.querySelectorAll('#tracker-active button'))
        .find(b => b.textContent.trim() === 'Plate math').click();
    `);
    await page.waitFor('!document.querySelector("#plate-modal").classList.contains("hidden")',
      { label: 'plate modal open' });

    await page.run(`
      const target = document.querySelector('#plate-target');
      target.value = '225';
      target.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#plate-output").textContent.includes("45 + 45")',
      { label: 'per-side plates rendered' });

    const output = await page.evaluate('document.querySelector("#plate-output").textContent');
    assert.match(output, /225 lb/);
    assert.match(output, /45 \+ 45 lb per side/);
    assert.match(output, /Warm-up ramp/);
    assert.match(output, /115 lb/);

    await page.run('document.querySelector("#plate-modal-done").click();');
    await page.waitFor('document.querySelector("#plate-modal").classList.contains("hidden")',
      { label: 'plate modal closed' });
  });

  it('builds a printable lane card and calls window.print()', async () => {
    await page.run(`
      window.__brPrinted = false;
      window.print = function () { window.__brPrinted = true; };
      Array.from(document.querySelectorAll('#tracker-active button'))
        .find(b => b.textContent.trim() === 'Print lane card').click();
    `);
    await page.waitFor('window.__brPrinted === true', { label: 'window.print called' });
    const card = await page.evaluate('document.querySelector("#print-area").textContent');
    assert.match(card, /Field Test Session/);
    assert.match(card, /Preparation/);
    assert.match(card, /Deadlift/);
    assert.match(card, /Recovery/);
    assert.match(card, /Safety: apply risk management/);
  });
});
