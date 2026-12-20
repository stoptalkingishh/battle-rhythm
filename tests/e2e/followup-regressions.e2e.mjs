/* End-to-end regressions for follow-up review:
 *  - Home Today/week streak uses the same completed-session activity history as Progress
 *  - a distance-only workout completed through the Tracker counts on Home and Progress
 *  - preview schedule weekday radios are a single roving Tab stop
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

const SESSION = {
  id: 's-distance-only-probe', name: 'Distance Only Probe', duration: 30, focus: 'aerobic-endurance', rpe: 5,
  format: 'session', circuit: { rounds: 3, work: '45 sec', rest: '30 sec' }, notes: '', tags: ['probe'], safetyConfirmed: true,
  phases: {
    prep: { name: 'Preparation', items: [] },
    activity: { name: 'Activity', items: [
      { id: 'it-ruck-distance', type: 'exercise', ref: 'a4-foot-march-ruck-march', label: 'Ruck March', sets: '', reps: '', duration: '3 mi', rest: '', machine: 'none', mode: 'time' }
    ] },
    recovery: { name: 'Recovery', items: [] }
  }
};

describe('Follow-up regressions: distance-only Home activity, roving weekday Tab stops (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  let todayDate = '';

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    todayDate = await page.evaluate(`
      (() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })()
    `);
    await page.run(`
      localStorage.clear();
      localStorage.setItem('br_sessions', ${JSON.stringify(JSON.stringify([SESSION]))});
    `);
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('completes a distance-only workout through the Tracker and shows it consistently on Home and Progress', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker view' });
    await page.run(`
      const date = document.querySelector('#track-date');
      date.value = ${JSON.stringify(todayDate)}; date.dispatchEvent(new Event('change', { bubbles: true }));
      const sel = document.querySelector('#track-session');
      sel.value = 's-distance-only-probe'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Distance Only Probe")', { label: 'distance probe active' });
    await page.run(`
      const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Ruck March');
      Array.from(row.querySelectorAll('button')).find(b => b.textContent.trim() === 'Log').click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Ruck March');
        return row && !row.querySelector('.log-form').classList.contains('hidden');
      })()
    `, { label: 'distance log form open' });
    await page.run(`
      const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Ruck March');
      const form = row.querySelector('.log-form');
      const field = Array.from(form.querySelectorAll('label')).find(l => /Distance/i.test(l.textContent));
      const input = field.querySelector('input');
      input.value = '3 mi'; input.dispatchEvent(new Event('input', { bubbles: true }));
      Array.from(form.querySelectorAll('button')).find(b => b.textContent.trim() === 'Save result').click();
    `);
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active .tracker-item")).find(r => r.querySelector(".content h4").textContent === "Ruck March").classList.contains("done")', { label: 'distance result saved' });
    await page.run('Array.from(document.querySelectorAll("#tracker-active button")).find(b => b.textContent.trim() === "Mark Complete").click();');
    await page.waitFor('Array.from(document.querySelectorAll("#tracker-active button")).some(b => b.textContent.trim() === "Completed")', { label: 'distance-only session complete' });

    const stored = await page.evaluate(`
      (() => {
        const entry = JSON.parse(localStorage.getItem('br_tracker'))[${JSON.stringify(todayDate)}].sessions['s-distance-only-probe'];
        return entry.results['it-ruck-distance'].actual;
      })()
    `);
    assert.equal(stored.distance, '3 mi');
    assert.ok(!stored.duration, 'duration stayed empty');

    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home after distance-only session' });
    const home = await page.evaluate(`
      (() => ({
        streak: document.querySelector('#today-streak').textContent.trim(),
        streakActive: document.querySelector('#today-streak').classList.contains('active'),
        todayDone: document.querySelector('#today-week-strip .week-day.today').classList.contains('done'),
        doneMarks: document.querySelectorAll('#today-week-strip .week-day-mark.done').length,
        statValues: Array.from(document.querySelectorAll('#today-week-stats .today-stat-value')).map(n => n.textContent.trim()),
        ring: document.querySelector('#today-week-stats .week-ring-label strong').textContent.trim()
      }))()
    `);
    assert.equal(home.streakActive, true);
    assert.equal(home.streak, 'Streak: 1');
    assert.equal(home.todayDone, true, 'today cell shows completed');
    assert.equal(home.doneMarks, 1);
    assert.deepEqual(home.statValues, ['0 lb', '0', '0'], 'distance-only session adds no strength sets');
    assert.equal(home.ring, '1/7', 'one active day this week');

    /* Schedule refresh also uses completed-session activity history */
    const scheduled = await page.run(`
      const today = ${JSON.stringify(todayDate)};
      const d = new Date(today + 'T12:00:00');
      const wd = (d.getDay() + 6) % 7;
      const sel = document.querySelector('#week-plan-' + wd);
      const opt = Array.from(sel.options).find(o => o.value);
      sel.value = opt.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      return wd;
    `);
    await page.waitFor(`document.querySelector('#today-routine').textContent.length > 12 && !document.querySelector('#today-change-btn').classList.contains('hidden')`, { label: 'schedule refresh completes on Home' });
    assert.equal(await page.evaluate('document.querySelector("#today-streak").textContent.trim()'), 'Streak: 1', 'streak survives schedule refresh');
    assert.equal(await page.evaluate('document.querySelector("#today-week-stats .week-ring-label strong").textContent.trim()'), '1/1', 'active day count survives schedule refresh (target becomes the one scheduled day)');

    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="progress"]\').click();');
    await page.waitFor(readyFor('progress'), { label: 'progress after distance-only session' });
    const progress = await page.evaluate(`
      (() => {
        const tiles = Array.from(document.querySelectorAll('#progress-overview-summary .recap-tile')).map(t => ({
          label: t.querySelector('span').textContent.trim(), value: t.querySelector('strong').textContent.trim()
        }));
        return {
          firstRunHidden: document.querySelector('#progress-first-run').classList.contains('hidden'),
          overviewHidden: document.querySelector('#progress-overview-content').classList.contains('hidden'),
          week: tiles.slice(0, 5),
          month: tiles.slice(5, 10)
        };
      })()
    `);
    assert.equal(progress.firstRunHidden, true);
    assert.equal(progress.overviewHidden, false);
    const weekBy = Object.fromEntries(progress.week.map(t => [t.label, t.value]));
    const monthBy = Object.fromEntries(progress.month.map(t => [t.label, t.value]));
    assert.equal(weekBy.Sessions, '1');
    assert.equal(weekBy['Active days'], '1');
    assert.equal(weekBy['Working sets'], '0');
    assert.equal(monthBy.Sessions, '1');
    assert.equal(monthBy['Active days'], '1');
    assert.equal(monthBy['Working sets'], '0');
    assert.equal(weekBy['Active days'], home.ring.split('/')[0], 'Home active days match Progress');
  });

  it('gives the preview schedule weekday radio group a single roving Tab stop', async () => {
    await page.run('localStorage.removeItem("br_week");');
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'plan view for schedule keyboard test' });
    await page.run(`
      const row = Array.from(document.querySelectorAll('#sessions-list .list-item')).find(r => r.textContent.includes('Upper Body Strength'));
      Array.from(row.querySelectorAll('button')).find(b => b.textContent.trim() === 'View').click();
    `);
    await page.waitFor('!document.querySelector("#session-preview-modal").classList.contains("hidden")', { label: 'preview open' });
    await page.run('document.querySelector("#session-preview-schedule").click();');
    await page.waitFor('!document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'schedule modal open' });

    const initial = await page.evaluate(`
      (() => {
        const days = Array.from(document.querySelectorAll('#preview-schedule-days .schedule-day-option'));
        return {
          count: days.length,
          zero: days.filter(d => d.getAttribute('tabindex') === '0').map(d => d.dataset.weekday),
          neg: days.filter(d => d.getAttribute('tabindex') === '-1').map(d => d.dataset.weekday),
          focused: document.activeElement.dataset.weekday,
          selected: document.querySelector('#preview-schedule-days [aria-checked="true"]').dataset.weekday
        };
      })()
    `);
    assert.equal(initial.count, 7);
    assert.equal(initial.zero.length, 1, 'exactly one weekday radio is a tab stop');
    assert.equal(initial.neg.length, 6, 'the other six are skipped by Tab');
    assert.equal(initial.focused, initial.selected);
    assert.equal(initial.zero[0], initial.selected);

    async function pressKey(key, shift) {
      const modifiers = shift ? 8 : 0;
      const code = key === 'Tab' ? 'Tab' : key;
      const vk = key === 'Tab' ? 9 : key === 'ArrowRight' ? 39 : key === 'ArrowLeft' ? 37 : 0;
      const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers };
      await page.send('Input.dispatchKeyEvent', Object.assign({ type: 'rawKeyDown' }, base));
      await page.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, base));
      await new Promise((r) => setTimeout(r, 40));
    }

    /* Tab exits the group; Shift+Tab re-enters at the selected radio */
    await pressKey('Tab', false);
    await page.waitFor('document.activeElement.id === "preview-schedule-cancel"', { label: 'Tab exits radio group to next control' });
    await pressKey('Tab', true);
    await page.waitFor('document.activeElement.classList.contains("schedule-day-option") && document.activeElement.getAttribute("aria-checked") === "true"', { label: 'Shift+Tab re-enters at selected weekday' });

    /* Shift+Tab exits backward to the previous control, then Tab enters once */
    await pressKey('Tab', true);
    await page.waitFor('document.activeElement.id === "preview-schedule-close"', { label: 'Shift+Tab exits group backward' });
    await pressKey('Tab', false);
    await page.waitFor('document.activeElement.classList.contains("schedule-day-option") && document.activeElement.getAttribute("aria-checked") === "true"', { label: 'Tab enters group at selected weekday' });

    /* Arrow keys select and move focus, updating the roving tabindex */
    const beforeDay = await page.evaluate('document.activeElement.dataset.weekday');
    await pressKey('ArrowRight', false);
    await page.waitFor(`document.activeElement.dataset.weekday === ${JSON.stringify(String((Number(beforeDay) + 1) % 7))} && document.activeElement.getAttribute('aria-checked') === 'true'`, { label: 'ArrowRight selects next weekday and moves focus' });
    const afterArrow = await page.evaluate(`
      (() => {
        const days = Array.from(document.querySelectorAll('#preview-schedule-days .schedule-day-option'));
        return {
          zero: days.filter(d => d.getAttribute('tabindex') === '0').map(d => d.dataset.weekday),
          focusedSelected: document.activeElement.getAttribute('aria-checked') === 'true',
          focusedTabindex: document.activeElement.getAttribute('tabindex')
        };
      })()
    `);
    assert.deepEqual(afterArrow.zero, [String((Number(beforeDay) + 1) % 7)], 'roving tabindex follows the new selection');
    assert.equal(afterArrow.focusedSelected, true);
    assert.equal(afterArrow.focusedTabindex, '0');

    /* Escape closes the schedule dialog and restores focus to the Schedule action */
    await page.run('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));');
    await page.waitFor('document.querySelector("#preview-schedule-modal").classList.contains("hidden") && document.activeElement.id === "session-preview-schedule"', { label: 'Escape closes schedule and restores focus' });
    assert.equal(await page.evaluate('document.querySelector("#session-preview-modal").classList.contains("hidden")'), false, 'preview remains open');
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
