/* End-to-end browser regressions for audit review findings:
 *  - cardio-only completed sessions count in Progress activity history
 *  - Endurance history excludes timed non-cardio items and incomplete sessions
 *  - Progress tabs implement the ARIA tab pattern with keyboard + screen-reader semantics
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
  id: 's-audit-cardio', name: 'Audit Cardio Probe', duration: 35, focus: 'aerobic-endurance', rpe: 6,
  format: 'session', circuit: { rounds: 3, work: '45 sec', rest: '30 sec' }, notes: '', tags: ['probe'], safetyConfirmed: true,
  phases: {
    prep: { name: 'Preparation', items: [] },
    activity: { name: 'Activity', items: [
      { id: 'run-text', type: 'exercise', ref: 'a5-2-mile-run', label: '2-Mile Run', mode: 'time', duration: '20 min' },
      { id: 'run-num', type: 'exercise', ref: 'a6-sustained-run', label: 'Sustained Run', mode: 'cardio' },
      { id: 'row-custom', type: 'exercise', ref: 'a7-etm-session', label: 'Rowing Intervals', mode: 'cardio' },
      { id: 'ruck-dist', type: 'exercise', ref: 'a4-foot-march-ruck-march', label: 'Ruck March', mode: 'time' },
      { id: 'bench-timed', type: 'exercise', ref: 's3-bench-press', label: 'Bench Press', mode: 'time', duration: '45 sec' },
      { id: 'mobility-timed', type: 'exercise', ref: 'mb1-bend-and-reach', label: 'Bend and Reach', mode: 'time', duration: '5 min' },
      { id: 'plank-drill', type: 'drill', ref: 'pd', label: 'Plank Series', duration: '30 sec' }
    ] },
    recovery: { name: 'Recovery', items: [] }
  }
};

describe('Audit regressions: cardio-only activity, strict Endurance history, Progress keyboard tabs (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  let dates = {};

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    dates = await page.evaluate(`
      (() => {
        const d = new Date();
        const p = (n) => String(n).padStart(2, '0');
        const iso = (x) => x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
        const today = iso(d);
        const other = new Date(d.getFullYear(), d.getMonth(), d.getDate() === 1 ? 2 : 1, 12);
        return { today, other: iso(other) };
      })()
    `);
    const snapshot = JSON.parse(JSON.stringify(SESSION));
    const makeEntry = (complete, results, at) => ({
      schema: 2, complete, startedAt: at, completedAt: at, snapshot: JSON.parse(JSON.stringify(snapshot)), results
    });
    const logs = {
      schemaVersion: 3,
      [dates.today]: {
        sessions: {
          'cardio-text': makeEntry(true,
            { 'run-text': { done: true, actual: { duration: '20 min', distance: '2 mi', speed: '6 mph' } } },
            `${dates.today}T08:00:00.000Z`),
          'cardio-gym-mix': makeEntry(true, {
            'bench-timed': { done: true, actual: { duration: '45 sec' } },
            'mobility-timed': { done: true, actual: { duration: '5 min' } },
            'plank-drill': { done: true, actual: { duration: '30 sec' } }
          }, `${dates.today}T09:00:00.000Z`),
          'cardio-distance': makeEntry(true,
            { 'ruck-dist': { done: true, actual: { distance: '3 mi' } } },
            `${dates.today}T10:00:00.000Z`),
          'cardio-incomplete': makeEntry(false,
            { 'run-text': { done: true, actual: { duration: '99 min' } } },
            `${dates.today}T11:00:00.000Z`)
        }
      },
      [dates.other]: {
        sessions: {
          'cardio-numeric': makeEntry(true, {
            'run-num': { done: true, actual: { duration: 45 } },
            'row-custom': { done: true, actual: { duration: '15 min', distance: '3000 m' } }
          }, `${dates.other}T08:00:00.000Z`)
        }
      }
    };
    await page.run(`
      localStorage.clear();
      localStorage.setItem('br_sessions', ${JSON.stringify(JSON.stringify([SESSION]))});
      localStorage.setItem('br_tracker', ${JSON.stringify(JSON.stringify(logs))});
    `);
    await page.goto(`${site.origin}/index.html#progress`, { ready: readyFor('progress') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('counts completed cardio-only and distance-only sessions in Progress activity history', async () => {
    const overview = await page.evaluate(`
      (() => {
        const tiles = Array.from(document.querySelectorAll('#progress-overview-summary .recap-tile')).map(t => ({
          value: t.querySelector('strong').textContent.trim(),
          label: t.querySelector('span').textContent.trim()
        }));
        const headings = Array.from(document.querySelectorAll('#progress-overview-summary .recap-subtitle')).map(h => h.textContent.trim());
        return {
          firstRunHidden: document.querySelector('#progress-first-run').classList.contains('hidden'),
          overviewHidden: document.querySelector('#progress-overview-content').classList.contains('hidden'),
          headings,
          tiles,
          text: document.querySelector('#progress-overview-summary').textContent,
          weekActiveDays: (document.querySelectorAll('#progress-overview-summary .recap-grid')[0].querySelectorAll('.recap-tile')[1].querySelector('strong').textContent.trim()),
          monthSessions: document.querySelectorAll('#progress-overview-summary .recap-grid')[1].querySelectorAll('.recap-tile')[0].querySelector('strong').textContent.trim(),
          monthActiveDays: document.querySelectorAll('#progress-overview-summary .recap-grid')[1].querySelectorAll('.recap-tile')[1].querySelector('strong').textContent.trim()
        };
      })()
    `);
    assert.equal(overview.firstRunHidden, true, 'completed cardio sessions prevent the first-run empty state');
    assert.equal(overview.overviewHidden, false);
    assert.deepEqual(overview.headings, ['This week', 'This month']);
    assert.equal(overview.monthSessions, '4', 'four completed sessions: text duration, timed non-cardio session, distance-only, numeric duration + rowing');
    assert.equal(overview.monthActiveDays, '2', 'two active calendar days');
    assert.notEqual(overview.weekActiveDays, '0');
    assert.doesNotMatch(overview.text, /Nothing logged yet/);

    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="strength"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="strength"]\').classList.contains("active")', { label: 'strength tab' });
    assert.equal(await page.evaluate('document.querySelector("#progress-strength-empty").classList.contains("hidden")'), false, 'cardio-only still leaves Strength empty');
    assert.equal(await page.evaluate('document.querySelector("#progress-strength-content").classList.contains("hidden")'), true);
  });

  it('limits Endurance history to completed endurance/cardio items and excludes timed strength/mobility', async () => {
    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="endurance"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="endurance"]\').classList.contains("active")', { label: 'endurance tab' });
    const endurance = await page.evaluate(`
      (() => ({
        rows: Array.from(document.querySelectorAll('#progress-endurance-list tr')).map(tr => tr.textContent),
        summary: document.querySelector('#progress-endurance-summary').textContent,
        emptyHidden: document.querySelector('#progress-endurance-empty').classList.contains('hidden')
      }))()
    `);
    assert.equal(endurance.rows.length, 4, 'run text, numeric duration, custom rowing, distance-only ruck');
    assert.match(endurance.summary, /4 cardio result/);
    assert.equal(endurance.emptyHidden, true);
    const joined = endurance.rows.join('\n');
    assert.match(joined, /2-Mile Run/);
    assert.match(joined, /20 min/);
    assert.match(joined, /2 mi/);
    assert.match(joined, /Sustained Run/);
    assert.match(joined, /Rowing Intervals/);
    assert.match(joined, /15 min · 3000 m/);
    assert.match(joined, /Ruck March/);
    assert.match(joined, /3 mi/);
    assert.doesNotMatch(joined, /Bench Press/, 'timed strength exercise excluded');
    assert.doesNotMatch(joined, /Bend and Reach/, 'timed mobility exercise excluded');
    assert.doesNotMatch(joined, /Plank Series/, 'timed drill excluded');
    assert.doesNotMatch(joined, /99 min/, 'incomplete cardio session excluded');
  });

  it('implements linked ARIA tab/panel relationships and keyboard navigation for Progress tabs', async () => {
    const links = await page.evaluate(`
      (() => {
        const tabs = Array.from(document.querySelectorAll('#progress-tabs [role="tab"]'));
        return {
          tabs: tabs.map(tab => ({
            id: tab.id,
            controls: tab.getAttribute('aria-controls'),
            selected: tab.getAttribute('aria-selected'),
            tabindex: tab.getAttribute('tabindex'),
            panelLabelledBy: (document.getElementById(tab.getAttribute('aria-controls')) || {}).getAttribute ? document.getElementById(tab.getAttribute('aria-controls')).getAttribute('aria-labelledby') : null,
            panelRole: (document.getElementById(tab.getAttribute('aria-controls')) || {}).getAttribute ? document.getElementById(tab.getAttribute('aria-controls')).getAttribute('role') : null
          })),
          activeTab: document.querySelector('#progress-tabs [role="tab"][aria-selected="true"]').id,
          visiblePanels: Array.from(document.querySelectorAll('#progress-panel-overview,#progress-panel-strength,#progress-panel-endurance,#progress-panel-readiness')).filter(p => !p.hidden).map(p => p.id)
        };
      })()
    `);
    assert.equal(links.tabs.length, 4);
    for (const tab of links.tabs) {
      assert.ok(tab.id && tab.controls, 'tab has id and aria-controls');
      assert.equal(tab.panelRole, 'tabpanel');
      assert.equal(tab.panelLabelledBy, tab.id, 'panel is labelled by its tab');
    }
    assert.equal(links.tabs.filter(t => t.selected === 'true').length, 1);
    assert.equal(links.tabs.filter(t => t.tabindex === '0').length, 1);
    assert.equal(links.visiblePanels.length, 1);
    assert.equal(links.visiblePanels[0], 'progress-' + links.tabs.find(t => t.selected === 'true').controls.split('progress-')[1]);

    /* roving focus + arrow/Home/End keys */
    await page.run('document.querySelector("#progress-tab-overview").focus();');
    const press = async (key) => {
      await page.run(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(key)}, bubbles: true, cancelable: true }));`);
    };
    await press('ArrowRight');
    await page.waitFor('document.activeElement.id === "progress-tab-strength" && document.querySelector("#progress-tab-strength").getAttribute("aria-selected") === "true"', { label: 'ArrowRight selects and focuses Strength' });
    assert.equal(await page.evaluate('document.querySelector("#progress-tab-overview").getAttribute("tabindex")'), '-1');
    assert.equal(await page.evaluate('document.querySelector("#progress-panel-strength").hidden'), false);
    assert.equal(await page.evaluate('document.querySelector("#progress-panel-overview").hidden'), true);
    await press('ArrowDown');
    await page.waitFor('document.activeElement.id === "progress-tab-endurance" && document.querySelector("#progress-panel-endurance").hidden === false', { label: 'ArrowDown moves to Endurance' });
    await press('ArrowLeft');
    await page.waitFor('document.activeElement.id === "progress-tab-strength"', { label: 'ArrowLeft returns to Strength' });
    await press('ArrowLeft');
    await page.waitFor('document.activeElement.id === "progress-tab-overview"', { label: 'ArrowLeft returns to Overview' });
    await press('ArrowLeft');
    await page.waitFor('document.activeElement.id === "progress-tab-readiness" && document.querySelector("#progress-panel-readiness").hidden === false', { label: 'ArrowLeft wraps to Readiness' });
    await press('Home');
    await page.waitFor('document.activeElement.id === "progress-tab-overview" && document.querySelector("#progress-panel-overview").hidden === false', { label: 'Home selects Overview' });
    await press('End');
    await page.waitFor('document.activeElement.id === "progress-tab-readiness" && document.querySelector("#progress-panel-readiness").hidden === false', { label: 'End selects Readiness' });

    /* Clicking synchronizes focus and selection too */
    await page.run('document.querySelector("#progress-tab-strength").click();');
    await page.waitFor('document.activeElement.id === "progress-tab-strength" && document.querySelector("#progress-tab-strength").getAttribute("aria-selected") === "true" && document.querySelector("#progress-tab-strength").getAttribute("tabindex") === "0"', { label: 'click focuses and selects Strength' });

    /* Chromium accessibility tree exposes the tab/panel semantics */
    await page.run('document.querySelector("#progress-tab-overview").click();');
    await page.send('Accessibility.enable');
    const ax = await page.send('Accessibility.getFullAXTree');
    const nodes = ax.nodes || [];
    const tabNames = nodes.filter(n => n.role && n.role.value === 'tab').map(n => String(n.name && n.name.value || '').toLowerCase()).filter(Boolean);
    assert.ok(tabNames.includes('overview') && tabNames.includes('strength') && tabNames.includes('endurance') && tabNames.includes('readiness'), 'AX tree exposes all four named tabs');
    const panels = nodes.filter(n => n.role && n.role.value === 'tabpanel');
    assert.ok(panels.length >= 1, 'AX tree exposes the active tabpanel');
    const selected = nodes.filter(n => n.role && n.role.value === 'tab' && (n.properties || []).some(p => p.name === 'selected' && p.value && p.value.value === true));
    assert.equal(selected.length, 1, 'screen-reader tree marks exactly one selected tab');
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
