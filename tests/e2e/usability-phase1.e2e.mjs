/* End-to-end browser test: Phase 1 usability fixes from the December 2026 audit.
 *
 * Covers touch target sizes, Home/weekly-plan order and empty states, accessible
 * form labels, language moved into Settings, and isolated/accessible modals.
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

describe('Phase 1 usability: touch targets, Home rhythm, labels, language setting, modal isolation (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  let todayIso = '';
  let todayWeekday = '';

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    todayIso = await page.evaluate(`
      (() => {
        const d = new Date();
        const p = (n) => String(n).padStart(2, '0');
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
      })()
    `);
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('puts Weekly plan before Routines and gives an empty Today two clear actions', async () => {
    const before = await page.evaluate(`
      (() => {
        const weekly = document.querySelector('#home-weekly-section').getBoundingClientRect();
        const routines = document.querySelector('.home-routines-head').getBoundingClientRect();
        const change = document.querySelector('#today-change-btn');
        return {
          weeklyBeforeRoutines: weekly.top < routines.top,
          weekStripLabel: document.querySelector('.week-strip-label').textContent.trim(),
          scheduleAction: document.querySelector('#today-schedule-btn').textContent.trim(),
          changeHidden: change.classList.contains('hidden'),
          planned: document.querySelectorAll('#home-weekly .week-plan-pick').length,
          selectsLabeled: Array.from(document.querySelectorAll('#home-weekly .week-plan-pick'))
            .every(b => (b.getAttribute('aria-labelledby') || '').split(' ').every(id => !!document.getElementById(id))),
          todayText: document.querySelector('#today-routine').textContent,
          todayButtons: Array.from(document.querySelectorAll('#today-routine button')).map(b => ({ id: b.id, text: b.textContent.trim() }))
        };
      })()
    `);
    assert.equal(before.weeklyBeforeRoutines, true, 'Weekly plan now sits directly under Today');
    assert.equal(before.weekStripLabel, 'This week at a glance');
    assert.equal(before.scheduleAction, 'Edit weekly schedule');
    assert.equal(before.changeHidden, true, 'no confusing change button when nothing is scheduled');
    assert.equal(before.planned, 7, 'seven labelled weekday picker buttons');
    assert.equal(before.selectsLabeled, true);
    assert.match(before.todayText, /Nothing scheduled today/);
    assert.deepEqual(before.todayButtons.map(b => b.text), ['Start workout', "Plan today's session"]);
    assert.deepEqual(before.todayButtons.map(b => b.id), ['today-start-btn', 'today-plan-btn']);

    /* Edit weekly schedule moves keyboard focus to today's row. */
    await page.run('document.querySelector("#today-schedule-btn").click();');
    await page.waitFor('document.activeElement && /^week-plan-btn-[0-6]$/.test(document.activeElement.id)', { label: 'schedule action focuses a weekday picker button' });
    const focused = await page.evaluate('document.activeElement.id');
    todayWeekday = focused.replace('week-plan-btn-', '');
    assert.equal(await page.evaluate(`document.querySelector('#week-plan-${todayWeekday}').tagName`), 'SELECT');
  });

  it('schedules today through the shared picker and exposes a clear planned action and Start button', async () => {
    await page.run(`document.querySelector('#week-plan-btn-${todayWeekday}').click();`);
    await page.waitFor('!document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'weekday picker opens' });
    const result = await page.evaluate(`document.querySelector('#session-picker-list .picker-option-copy strong').textContent.trim()`);
    await page.run('document.querySelector("#session-picker-list .picker-option").click();');
    await page.waitFor('document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'picker closes after choosing' });
    assert.equal(await page.evaluate('document.activeElement.id'), 'week-plan-btn-' + todayWeekday, 'focus returns to the updated weekday');
    await page.waitFor('!document.querySelector("#today-change-btn").classList.contains("hidden")', { label: 'change button appears when scheduled' });
    await page.waitFor(`document.querySelector('#today-routine').textContent.includes(${JSON.stringify(result)})`, { label: 'today routine shows scheduled session' });
    const state = await page.evaluate(`
      (() => ({
        plan: JSON.parse(localStorage.getItem('br_week') || '{}'),
        start: document.querySelector('#today-start-btn').textContent.trim(),
        hasView: Array.from(document.querySelectorAll('#today-routine button')).some(b => b.textContent.trim() === 'View'),
        change: document.querySelector('#today-change-btn').textContent.trim()
      }))()
    `);
    assert.ok(state.plan[todayWeekday], 'weekly plan persisted');
    assert.equal(state.hasView, true);
    assert.match(state.start, /Start workout|Do again/);
    assert.equal(state.change, 'Choose a different workout');
  });

  it('gives mobile controls 44px-class touch targets', async () => {
    const sizes = await page.evaluate(`
      (() => {
        const selectors = ['#menu-btn', '#today-start-btn', '#today-change-btn', '#today-schedule-btn', '#home-see-all-routines', '#bw-log-btn', '#bw-goal-set'];
        const out = {};
        selectors.forEach((sel) => {
          const node = document.querySelector(sel);
          out[sel] = node ? Math.round(node.getBoundingClientRect().height) : 0;
        });
        out.bottomNav = Math.min(...Array.from(document.querySelectorAll('#bottom-nav .bottom-nav-btn')).map(b => b.getBoundingClientRect().height));
        out.fab = Math.round(document.querySelector('#mobile-start-btn').getBoundingClientRect().height);
        return out;
      })()
    `);
    for (const [sel, h] of Object.entries(sizes)) assert.ok(h >= 44, `${sel} should be >= 44px tall (got ${h})`);
  });

  it('opens today’s picker directly and requires an explicit choice when multiple sessions match', async () => {
    await page.run(`
      document.querySelector('#week-plan-btn-${todayWeekday}').click();
      document.querySelector('#session-picker-clear').click();
    `);
    assert.equal(await page.evaluate('document.activeElement.id'), 'week-plan-btn-' + todayWeekday);
    await page.run('document.querySelector("#today-plan-btn").click();');
    const picker = await page.run(`
      const search = document.querySelector('#session-picker-search');
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const open = !document.querySelector('#session-picker-modal').classList.contains('hidden');
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      const options = Array.from(document.querySelectorAll('#session-picker-list .picker-option'));
      return {
        open,
        active: options.indexOf(document.activeElement),
        tabbable: options.filter(option => option.tabIndex === 0).length
      };
    `);
    assert.deepEqual(picker, { open: true, active: 1, tabbable: 1 });
    await page.run('document.activeElement.click();');
    assert.equal(await page.evaluate('document.activeElement.id'), 'today-start-btn');
    assert.ok(await page.evaluate(`JSON.parse(localStorage.getItem('br_week'))[${todayWeekday}]`));
  });

  it('associates labels with weigh-in and goal controls and gives visible validation feedback', async () => {
    const labels = await page.evaluate(`
      (() => {
        const labelFor = (id) => {
          const label = document.querySelector('label[for="' + id + '"]');
          return label ? label.textContent.trim() : null;
        };
        return {
          date: labelFor('bw-date'), weight: labelFor('bw-weight'), unit: labelFor('bw-unit'),
          note: labelFor('bw-note'), goal: labelFor('bw-goal'),
          allInputsLabelled: ['bw-date', 'bw-weight', 'bw-unit', 'bw-note', 'bw-goal'].every((id) => !!document.querySelector('[id="' + id + '"]'))
        };
      })()
    `);
    assert.equal(labels.allInputsLabelled, true);
    assert.equal(labels.date, 'Date');
    assert.equal(labels.weight, 'Weight');
    assert.equal(labels.unit, 'Weight unit');
    assert.equal(labels.note, 'Note (optional)');
    assert.equal(labels.goal, 'Goal weight (lb)');

    await page.run('document.querySelector("#bw-log-btn").click();');
    await page.waitFor('document.querySelector("#bw-status").textContent.includes("Invalid weigh-in")', { label: 'invalid weigh-in status' });
    assert.equal(await page.evaluate('document.querySelector("#bw-weight").getAttribute("aria-invalid")'), 'true');
    await page.run(`
      const setVal = (id, v) => { const el = document.querySelector(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
      setVal('#bw-weight', '181.5');
      setVal('#bw-note', 'Post-PT');
      document.querySelector('#bw-log-btn').click();
    `);
    await page.waitFor('document.querySelector("#bw-status").textContent.includes("Weigh-in logged")', { label: 'weigh-in logged status' });
    const saved = await page.evaluate('JSON.parse(localStorage.getItem("br_bodyweight") || "[]")');
    assert.equal(saved.length, 1);
    assert.equal(saved[0].weight, 181.5);
    assert.equal(saved[0].unit, 'lb');
    assert.equal(saved[0].note, 'Post-PT');

    await page.run(`
      const sel = document.querySelector('#bw-unit'); sel.value = 'kg'; sel.dispatchEvent(new Event('change', { bubbles: true }));
      const goal = document.querySelector('#bw-goal'); goal.value = '82'; goal.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#bw-goal-set').click();
    `);
    await page.waitFor('document.querySelector("#bw-status").textContent.includes("Goal set")', { label: 'goal set status' });
    assert.match(await page.evaluate('document.querySelector("label[for=bw-goal]").textContent'), /\(kg\)/);
  });

  it('moves language into Settings and applies it without changing data', async () => {
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    const lang = await page.evaluate(`
      (() => ({
        options: Array.from(document.querySelector('#settings-language').options).map(o => o.value),
        label: document.querySelector('label[for="settings-language"]').textContent.trim(),
        inWeekly: Array.from(document.querySelectorAll('#home-weekly select')).some(s => s.id === 'settings-language'),
        planBefore: localStorage.getItem('br_week')
      }))()
    `);
    assert.deepEqual(lang.options, ['de', 'en', 'es', 'fr', 'pt']);
    assert.equal(lang.label, 'Language');
    assert.equal(lang.inWeekly, false);
    await page.run(`
      const sel = document.querySelector('#settings-language');
      sel.value = 'es';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.documentElement.lang === "es" && document.querySelector(\'label[for="settings-language"]\').textContent.trim() === "Idioma"', { label: 'Spanish locale applied in settings' });
    await page.waitFor('document.querySelector("#home-weekly").textContent.includes("lunes")', { label: 'weekly plan localizes' });
    assert.equal(await page.evaluate('localStorage.getItem("br_week")'), lang.planBefore, 'language change does not alter the weekly plan');
    await page.run(`
      const sel = document.querySelector('#settings-language');
      sel.value = 'en';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.documentElement.lang === "en" && document.querySelector("#home-weekly").textContent.includes("Monday")', { label: 'back to English' });
    await page.run('document.querySelector("#settings-cancel").click();');
    await page.waitFor('document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings closed' });
  });

  it('isolates the start modal, traps focus, closes with Escape and restores focus', async () => {
    await page.run('document.querySelector("#today-start-btn").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'start modal open' });
    const openState = await page.evaluate(`
      (() => ({
        mainInert: document.querySelector('main').inert === true,
        headerInert: document.querySelector('.topbar').inert === true,
        bottomInert: document.querySelector('#bottom-nav').inert === true,
        mainAriaHidden: document.querySelector('main').getAttribute('aria-hidden'),
        bodyLocked: document.body.classList.contains('modal-open'),
        focusInside: document.querySelector('#start-modal').contains(document.activeElement),
        activeId: document.activeElement.id,
        role: document.querySelector('#start-modal').getAttribute('role'),
        modalAria: document.querySelector('#start-modal').getAttribute('aria-modal')
      }))()
    `);
    assert.deepEqual(openState, {
      mainInert: true, headerInert: true, bottomInert: true, mainAriaHidden: 'true',
      bodyLocked: true, focusInside: true, activeId: 'start-session-pick', role: 'dialog', modalAria: 'true'
    });

    /* Tab wraps from the last control to the first inside the modal */
    await page.run('document.querySelector("#start-confirm").focus(); document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));');
    await page.waitFor('document.activeElement && document.activeElement.id === "start-modal-close"', { label: 'Tab wrapped to first modal control' });

    await page.run('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));');
    await page.waitFor('document.querySelector("#start-modal").classList.contains("hidden")', { label: 'Escape closes start modal' });
    const closedState = await page.evaluate(`
      (() => ({
        focusRestored: document.activeElement.id === 'today-start-btn',
        mainInert: document.querySelector('main').inert,
        mainAriaHidden: document.querySelector('main').getAttribute('aria-hidden'),
        bodyLocked: document.body.classList.contains('modal-open')
      }))()
    `);
    assert.deepEqual(closedState, { focusRestored: true, mainInert: false, mainAriaHidden: null, bodyLocked: false });

    /* Backdrop click also closes and restores focus */
    await page.run('document.querySelector("#today-start-btn").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'start modal reopen' });
    await page.run('document.querySelector("#start-modal").click();');
    await page.waitFor('document.querySelector("#start-modal").classList.contains("hidden")', { label: 'backdrop closes start modal' });
    assert.equal(await page.evaluate('document.activeElement.id'), 'today-start-btn');
  });
});
