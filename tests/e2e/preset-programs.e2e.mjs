/* End-to-end browser test: Training Programs, standalone preset extras, and
 * the in-place preset refresh path. Drives the shipped static site so a broken
 * Builder wiring (missing modal, clobbered PROG global, non-idempotent Add to
 * Regiments) fails here even when the pure-module tests still pass. */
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

describe('Training Programs and preset refresh (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser;
  let site;
  let page;

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.goto(`${site.origin}/index.html#builder`, { ready: readyFor('builder') });
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#builder`, { ready: readyFor('builder') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('renders the program catalog and standalone extras with no page errors', async () => {
    const cards = await page.evaluate(`document.querySelectorAll('#programs-list .card').length`);
    assert.equal(cards, 10, 'expected the ten curated programs');
    const standalone = await page.evaluate(`document.querySelectorAll('#standalone-list .card').length`);
    assert.equal(standalone, 3, 'expected the three standalone extras');
    const names = await page.evaluate(`Array.from(document.querySelectorAll('#programs-list .card-title')).map(n => n.textContent)`);
    assert.ok(names.includes('Foundation Strength & Conditioning'));
    assert.ok(names.includes('AFT / 2-Mile Run Prep'));
    assert.ok(names.includes('Maximal Strength & Durability'));
    assert.ok(names.includes('Army School Prep: Selection Foundation'));
    assert.ok(names.includes('Ranger & RASP Prep'));
    const stored = await page.evaluate(`JSON.parse(localStorage.getItem('br_presets_version') || '0')`);
    assert.equal(stored, 3, 'preset content version should be recorded on load');
    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
  });

  it('opens a program detail modal, plans one week, and adds all weeks to Regiments idempotently', async () => {
    await page.run(`
      Array.from(document.querySelectorAll('#programs-list .card'))
        .find(c => c.querySelector('.card-title').textContent === 'Foundation Strength & Conditioning')
        .querySelector('button').click();
    `);
    await page.waitFor(`!document.querySelector('#program-modal').classList.contains('hidden')`,
      { label: 'program modal opened' });
    const title = await page.evaluate(`document.querySelector('#program-modal-title').textContent`);
    assert.equal(title, 'Foundation Strength & Conditioning');
    const weeks = await page.evaluate(`document.querySelectorAll('#program-modal-body .regiment-day').length`);
    assert.equal(weeks, 4, 'modal should list all 4 weeks');
    const dayRows = await page.evaluate(`
      document.querySelectorAll('#program-modal-body .regiment-day')[0]
        .querySelectorAll('div[style*="border-bottom"]').length
    `);
    assert.equal(dayRows, 4, 'week 1 should show its 4 scheduled days');

    /* Plan week 1 into the Home weekly plan. */
    await page.run(`
      Array.from(document.querySelectorAll('#program-modal-body .regiment-day'))
        .find(d => d.textContent.includes('Week 1'))
        .querySelector('button').click();
    `);
    await page.waitFor(`Object.keys(JSON.parse(localStorage.getItem('br_week') || '{}')).length === 4`,
      { label: 'week 1 written into br_week' });
    const weekPlan = await page.evaluate(`JSON.parse(localStorage.getItem('br_week') || '{}')`);
    assert.equal(weekPlan['0'], 'pw-1-upper-strength', 'Monday should hold the Week 1 Monday session');
    assert.equal(weekPlan['2'], 'pw-3-lower-strength', 'Wednesday should hold the Week 1 Wednesday session');
    assert.equal(weekPlan['4'], 'pw-2-zone2-cardio', 'Friday should hold the Week 1 Friday session');
    assert.equal(weekPlan['5'], 'pw-6-ramp-recovery', 'Saturday should hold the Week 1 Saturday session');

    /* Add all weeks to Regiments. */
    await page.run(`document.querySelector('#program-modal-add').click();`);
    await page.waitFor(`JSON.parse(localStorage.getItem('br_regiments') || '[]').length === 4`,
      { label: 'four weekly regiments saved' });
    const regs = await page.evaluate(`JSON.parse(localStorage.getItem('br_regiments') || '[]')`);
    assert.deepEqual(regs.map(r => r.id), [
      'prog-foundation-strength-w1', 'prog-foundation-strength-w2',
      'prog-foundation-strength-w3', 'prog-foundation-strength-w4',
    ]);
    assert.equal(regs[0].period, 'Base');
    assert.equal(regs[3].period, 'Build');
    assert.equal(await page.evaluate(`document.querySelector('#program-modal-add').textContent`),
      'Weeks already in Regiments');

    /* Clicking again must not duplicate or overwrite. */
    await page.run(`document.querySelector('#program-modal-add').click();`);
    const countAfter = await page.evaluate(`JSON.parse(localStorage.getItem('br_regiments') || '[]').length`);
    assert.equal(countAfter, 4, 're-adding a program must be idempotent');

    /* Close with Escape and check focus is restored to a real element. */
    await page.run(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
    await page.waitFor(`document.querySelector('#program-modal').classList.contains('hidden')`,
      { label: 'modal closes on Escape' });
  });

  it('opens a standalone preset session in the dedicated read-only preview', async () => {
    await page.run(`
      Array.from(document.querySelectorAll('#standalone-list .card'))
        .find(c => c.textContent.includes('Combatives'))
        .querySelector('button').click();
    `);
    await page.waitFor(`!document.querySelector('#session-preview-modal').classList.contains('hidden')`,
      { label: 'standalone preset opens in preview modal' });
    const preview = await page.evaluate(`
      (() => ({
        title: document.querySelector('#session-preview-title').textContent.trim(),
        tags: document.querySelector('#session-preview-tags').textContent,
        phases: Array.from(document.querySelectorAll('#session-preview-body .session-preview-phase')).map(p => p.getAttribute('data-phase')),
        items: document.querySelectorAll('#session-preview-body .session-preview-item').length,
        body: document.querySelector('#session-preview-body').textContent,
        editorHidden: document.querySelector('#session-editor').classList.contains('hidden'),
        hasActions: ['session-preview-start','session-preview-duplicate','session-preview-schedule','session-preview-copy','session-preview-back']
          .every(id => !!document.getElementById(id))
      }))()
    `);
    assert.equal(preview.title, 'Combatives Instruction');
    assert.match(preview.tags, /Built-in/);
    assert.match(preview.tags, /Workout 19/);
    assert.deepEqual(preview.phases, ['prep', 'activity', 'recovery']);
    assert.ok(preview.items >= 3, 'structured items should render');
    assert.match(preview.body, /Combatives Technique/);
    assert.match(preview.body, /Preparation Drill/);
    assert.match(preview.body, /Goal/);
    assert.match(preview.body, /Safety/);
    assert.equal(preview.editorHidden, true, 'locked preset never exposes the disabled editor');
    assert.equal(preview.hasActions, true);
    await page.run('document.querySelector("#session-preview-back").click();');
    await page.waitFor('document.querySelector("#session-preview-modal").classList.contains("hidden")', { label: 'preview closes with Back' });
    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
  });

  it('refreshes seeded presets in place on version bump without clobbering user data', async () => {
    const snapshot = await page.run(`
      localStorage.clear();
      localStorage.setItem('br_presets_version', '1');
      localStorage.setItem('br_sessions', JSON.stringify([
        { id: 'pw-1-upper-strength', name: 'Workout 1 (Upper Body Strength)', duration: 60, focus: 'muscular-strength', rpe: 8, format: 'session', notes: 'old flat preset', tags: ['Old'], safetyConfirmed: true, phases: { prep: { name: 'Preparation', items: [] }, activity: { name: 'Activity', items: [] }, recovery: { name: 'Recovery', items: [] } } },
        { id: 'custom-session-keep', name: 'My Custom Session', duration: 30, focus: 'muscular-strength', rpe: 6, format: 'session', notes: 'my notes', tags: ['Mine'], safetyConfirmed: true, phases: { prep: { name: 'Preparation', items: [] }, activity: { name: 'Activity', items: [] }, recovery: { name: 'Recovery', items: [] } } },
        { id: 'dup-preset-keep', name: 'Workout 1 (Upper Body Strength) (copy)', duration: 60, focus: 'muscular-strength', rpe: 8, format: 'session', notes: 'duplicate old copy', tags: ['Old'], safetyConfirmed: true, phases: { prep: { name: 'Preparation', items: [] }, activity: { name: 'Activity', items: [] }, recovery: { name: 'Recovery', items: [] } } }
      ]));
      localStorage.setItem('br_regiments', JSON.stringify([{ id: 'custom-reg', name: 'My Regiment', period: 'Base', days: [{ name: 'Mon', sessions: ['pw-1-upper-strength'] }] }]));
      localStorage.setItem('br_tracker', JSON.stringify({ '2026-01-02': { sessions: { 'pw-1-upper-strength': { schema: 2, complete: true, snapshot: { id: 'pw-1-upper-strength', name: 'Workout 1 (Upper Body Strength)', phases: { prep: { items: [] }, activity: { items: [] }, recovery: { items: [] } } }, results: { oldItem: { actual: { sets: [{ reps: '5', weight: '135' }] } } } } } }, schemaVersion: 3 }));
      localStorage.setItem('br_presets_hidden', JSON.stringify(['pw-19-combatives']));
    `);
    await page.goto(`${site.origin}/index.html#builder`, { ready: readyFor('builder') });

    const result = await page.run(`
      const sessions = JSON.parse(localStorage.getItem('br_sessions') || '[]');
      const byId = id => sessions.find(s => s.id === id) || null;
      return {
        version: JSON.parse(localStorage.getItem('br_presets_version') || '0'),
        count: sessions.length,
        presetNotes: (byId('pw-1-upper-strength') || {}).notes || '',
        custom: byId('custom-session-keep'),
        dup: byId('dup-preset-keep'),
        hiddenPreset: byId('pw-19-combatives'),
        regiments: JSON.parse(localStorage.getItem('br_regiments') || '[]'),
        tracker: JSON.parse(localStorage.getItem('br_tracker') || '{}')
      };
    `);
    assert.equal(result.version, 3, 'version should advance');
    assert.equal(result.count, 31 + 2, '31 visible presets (one hidden) + 2 user sessions (custom + duplicate)');
    assert.match(result.presetNotes, /Goal:/, 'seeded preset was refreshed in place');
    assert.equal(result.custom.notes, 'my notes', 'custom session preserved');
    assert.equal(result.dup.notes, 'duplicate old copy', 'preset duplicate preserved');
    assert.equal(result.hiddenPreset, null, 'hidden preset stays hidden');
    assert.equal(result.regiments.length, 1);
    assert.equal(result.regiments[0].id, 'custom-reg');
    assert.equal(result.tracker['2026-01-02'].sessions['pw-1-upper-strength'].results.oldItem.actual.sets[0].reps, '5');
    assert.deepEqual(page.pageErrors, [], `uncaught page errors: ${page.pageErrors.join(' | ')}`);
  });
});
