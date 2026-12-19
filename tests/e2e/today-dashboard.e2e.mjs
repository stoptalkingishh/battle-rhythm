/* End-to-end browser test: mobile-first Today dashboard, quick start,
 * week-start preference, year recap / structural balance, and routine + bottom
 * navigation flows introduced for GymMane/openGym parity.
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

const ITEMS = [
  { id: 'it-warmup', type: 'drill', ref: 'pd', label: 'Prep Drill', sets: '', reps: '', duration: '5 min', rest: '' },
  { id: 'it-bench', type: 'exercise', ref: 's3-bench-press', label: 'Bench Press', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
  { id: 'it-squat', type: 'exercise', ref: 's2-squat', label: 'Squat', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
  { id: 'it-deadlift', type: 'exercise', ref: 's1-deadlift', label: 'Deadlift', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
  { id: 'it-press', type: 'exercise', ref: 's8-overhead-push-press', label: 'Overhead Push-Press', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
  { id: 'it-row', type: 'exercise', ref: 's7-bent-over-row', label: 'Bent-Over Row', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
  { id: 'it-recovery', type: 'drill', ref: 'rd', label: 'Recovery Drill', sets: '', reps: '', duration: '2 min', rest: '' }
];

const SESSION = {
  id: 's-today-probe',
  name: 'Today Probe Session',
  duration: 45,
  focus: 'muscular-strength',
  rpe: 7,
  format: 'session',
  circuit: { rounds: 3, work: '45 sec', rest: '30 sec' },
  notes: '',
  tags: ['probe'],
  safetyConfirmed: true,
  phases: {
    prep: { name: 'Preparation', items: [ITEMS[0]] },
    activity: { name: 'Activity', items: ITEMS.slice(1, 6) },
    recovery: { name: 'Recovery', items: [ITEMS[6]] }
  }
};

const SETS = {
  'it-bench': { weight: '200', reps: '5' },
  'it-squat': { weight: '300', reps: '5' },
  'it-deadlift': { weight: '360', reps: '5' },
  'it-press': { weight: '160', reps: '5' },
  'it-row': { weight: '100', reps: '5' }
};

function seededLogs(todayIso) {
  const results = {};
  Object.entries(SETS).forEach(([id, set]) => {
    results[id] = { done: true, actual: { sets: [set] } };
  });
  return {
    schemaVersion: 3,
    [todayIso]: {
      sessions: {
        [SESSION.id]: {
          schema: 2,
          complete: true,
          startedAt: `${todayIso}T10:00:00.000Z`,
          completedAt: `${todayIso}T11:00:00.000Z`,
          rpeActual: '',
          durationActual: '',
          notes: '',
          snapshot: JSON.parse(JSON.stringify(SESSION)),
          results
        }
      }
    }
  };
}

describe('Today dashboard: mobile-first hub, quick start, recap, balance, week start, routines and bottom nav (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  let todayIso = '';

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    todayIso = await page.evaluate(`
      (() => {
        const d = new Date();
        const p = (n) => String(n).padStart(2, '0');
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
      })()
    `);
    const week = {};
    for (let i = 0; i < 7; i++) week[i] = SESSION.id;
    await page.run(`
      localStorage.clear();
      localStorage.setItem("br_sessions", ${JSON.stringify(JSON.stringify([SESSION]))});
      localStorage.setItem("br_week", ${JSON.stringify(JSON.stringify(week))});
      localStorage.setItem("br_tracker", ${JSON.stringify(JSON.stringify(seededLogs(todayIso)))});
    `);
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('renders the Today hub with week strip, streak, today routine and This Week stats', async () => {
    const info = await page.evaluate(`
      (() => ({
        dateLabel: document.querySelector('#today-date-label').textContent.trim(),
        streak: document.querySelector('#today-streak').textContent.trim(),
        streakActive: document.querySelector('#today-streak').classList.contains('active'),
        days: document.querySelectorAll('#today-week-strip .week-day').length,
        todayCount: document.querySelectorAll('#today-week-strip .week-day.today').length,
        doneCount: document.querySelectorAll('#today-week-strip .week-day.done').length,
        plannedMarks: document.querySelectorAll('#today-week-strip .week-day-mark.planned').length,
        doneMarks: document.querySelectorAll('#today-week-strip .week-day-mark.done').length,
        routine: document.querySelector('#today-routine').textContent,
        statValues: Array.from(document.querySelectorAll('#today-week-stats .today-stat-value')).map(n => n.textContent.trim()),
        ring: document.querySelector('#today-week-stats .week-ring-label strong').textContent.trim(),
        statsHostRemoved: document.querySelector('#home-stats') === null
      }))()
    `);
    assert.ok(info.dateLabel.length > 5, 'formatted date label');
    assert.equal(info.streakActive, true);
    assert.equal(info.streak, 'Streak: 1');
    assert.equal(info.days, 7);
    assert.equal(info.todayCount, 1);
    assert.equal(info.doneCount, 1);
    assert.equal(info.doneMarks, 1);
    assert.equal(info.plannedMarks, 6);
    assert.match(info.routine, /Today's routine/);
    assert.match(info.routine, /Today Probe Session/);
    assert.match(info.routine, /(Start workout|Do again)/);
    assert.deepEqual(info.statValues, ['5,600 lb', '5', '5']);
    assert.equal(info.ring, '1/7');
    assert.equal(info.statsHostRemoved, true);
  });

  it('shows the year-in-review recap and structural balance on Progress', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="progress"]\').click();');
    await page.waitFor(readyFor('progress'), { label: 'progress view' });
    const recap = await page.evaluate(`
      (() => ({
        tiles: Array.from(document.querySelectorAll('#progress-year .recap-tile strong')).map(n => n.textContent.trim()),
        labels: Array.from(document.querySelectorAll('#progress-year .recap-tile span')).map(n => n.textContent.trim()),
        earned: Array.from(document.querySelectorAll('#progress-year .milestone.earned')).map(n => n.textContent.trim()),
        unearned: Array.from(document.querySelectorAll('#progress-year .milestone:not(.earned)')).map(n => n.textContent.trim())
      }))()
    `);
    assert.deepEqual(recap.tiles, ['1', '1', '5,600 lb', '5', '5', '1', 'Deadlift']);
    assert.deepEqual(recap.labels, ['Sessions', 'Active days', 'Volume', 'Working sets', 'PRs set', 'Longest streak', 'Top exercise']);
    assert.ok(recap.earned.some(x => x.includes('First session')), 'first-session milestone earned');
    assert.ok(recap.earned.some(x => x.includes('5 PRs')), '5 PR milestone earned');
    assert.ok(recap.unearned.some(x => x.includes('10 sessions')), 'future milestone remains unearned');

    const balance = await page.evaluate(`
      (() => ({
        rows: Array.from(document.querySelectorAll('#progress-balance tbody tr')).map(tr => ({
          lift: tr.children[0].textContent.trim(),
          e1rm: tr.children[1].textContent.trim(),
          ratio: tr.children[2].textContent.trim(),
          status: tr.children[4].textContent.trim()
        })),
        weakest: document.querySelector('#progress-balance').textContent
      }))()
    `);
    assert.equal(balance.rows.length, 4);
    assert.deepEqual(balance.rows.map(r => r.lift), ['Squat', 'Deadlift', 'Overhead Press', 'Row']);
    const byLift = Object.fromEntries(balance.rows.map(r => [r.lift, r]));
    assert.equal(byLift.Squat.status, 'Balanced');
    assert.equal(byLift.Squat.ratio, '150%');
    assert.equal(byLift.Deadlift.status, 'Balanced');
    assert.equal(byLift['Overhead Press'].status, 'Strong');
    assert.equal(byLift.Row.status, 'Weak');
    assert.match(balance.weakest, /Weakest link: Row/);
  });

  it('honours the week-start preference on the Today week strip', async () => {
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    await page.run(`
      const el = document.querySelector("#settings-week-start");
      el.value = "sunday";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('JSON.parse(localStorage.getItem("br_settings")).weekStartsOn === "sunday"', { label: 'sunday saved' });
    await page.run('document.querySelector("#settings-cancel").click();');
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home with sunday week start' });
    const sun = await page.evaluate(`
      (() => {
        const today = ${JSON.stringify(todayIso)};
        const d = new Date(today + 'T12:00:00');
        const expected = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay(), 12);
        const first = document.querySelector('#today-week-strip .week-day');
        const cells = Array.from(document.querySelectorAll('#today-week-strip .week-day'));
        return {
          firstLabel: first.getAttribute('aria-label'),
          expectedLabel: expected.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }),
          expectedNum: String(expected.getDate()),
          firstNum: cells[0].querySelector('.week-day-num').textContent.trim(),
          names: cells.map(c => c.querySelector('.week-day-name').textContent.trim()),
          expectedNames: Array.from({ length: 7 }, (_, i) => {
            const x = new Date(expected.getFullYear(), expected.getMonth(), expected.getDate() + i, 12);
            return x.toLocaleDateString(undefined, { weekday: 'short' });
          })
        };
      })()
    `);
    assert.equal(sun.firstNum, sun.expectedNum);
    assert.ok(sun.firstLabel.startsWith(sun.expectedLabel + ' - '), `first day label ${sun.firstLabel} starts with ${sun.expectedLabel}`);
    assert.deepEqual(sun.names, sun.expectedNames);

    /* restore Monday-first for subsequent checks */
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings reopen' });
    await page.run(`
      const el = document.querySelector("#settings-week-start");
      el.value = "monday";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    `);
    await page.waitFor('JSON.parse(localStorage.getItem("br_settings")).weekStartsOn === "monday"', { label: 'monday restored' });
    await page.run('document.querySelector("#settings-cancel").click();');
  });

  it('applies, persists and restores theme and accent preferences', async () => {
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open for appearance' });
    assert.equal(await page.evaluate('document.querySelector("#settings-theme").value'), 'dark');
    assert.equal(await page.evaluate('document.querySelector("#settings-accent").value'), 'gold');
    await page.run(`
      const set = (id, value) => { const el = document.querySelector(id); el.value = value; el.dispatchEvent(new Event("change", { bubbles: true })); };
      set("#settings-theme", "light");
      set("#settings-accent", "blue");
    `);
    await page.waitFor('document.documentElement.dataset.theme === "light" && document.documentElement.dataset.accent === "blue"', { label: 'light + blue applied' });
    const applied = await page.evaluate(`
      (() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase(),
        meta: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
        stored: JSON.parse(localStorage.getItem('br_settings'))
      }))()
    `);
    assert.equal(applied.bg, 'rgb(242, 245, 250)');
    assert.equal(applied.accent, '#4c8dff');
    assert.equal(applied.meta, '#F2F5FA');
    assert.equal(applied.stored.theme, 'light');
    assert.equal(applied.stored.accent, 'blue');

    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.waitFor('document.documentElement.dataset.theme === "light" && document.documentElement.dataset.accent === "blue"', { label: 'appearance persisted across reload' });

    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings reopen appearance' });
    await page.run(`
      const set = (id, value) => { const el = document.querySelector(id); el.value = value; el.dispatchEvent(new Event("change", { bubbles: true })); };
      set("#settings-theme", "dark");
      set("#settings-accent", "gold");
    `);
    await page.waitFor('document.documentElement.dataset.theme === "dark" && document.documentElement.dataset.accent === "gold"', { label: 'dark + gold restored' });
    await page.run('document.querySelector("#settings-cancel").click();');
  });

  it('renders one-tap routine cards and routes See all / View into Builder', async () => {
    const routines = await page.evaluate(`
      (() => ({
        cards: document.querySelectorAll('#home-routines .routine-card').length,
        firstTitle: document.querySelector('#home-routines .routine-card-title').textContent.trim(),
        firstButtons: Array.from(document.querySelectorAll('#home-routines .routine-card')[0].querySelectorAll('button')).map(b => b.textContent.trim())
      }))()
    `);
    assert.ok(routines.cards >= 1 && routines.cards <= 8);
    assert.equal(routines.firstTitle, 'Today Probe Session');
    assert.deepEqual(routines.firstButtons, ['Start workout', 'View']);

    await page.run('document.querySelector("#home-routines .routine-card button").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'routine Start workout opens modal' });
    await page.run('document.querySelector("#start-modal-close").click();');
    await page.waitFor('document.querySelector("#start-modal").classList.contains("hidden")', { label: 'start modal closes' });

    await page.run('document.querySelector("#home-see-all-routines").click();');
    await page.waitFor(readyFor('builder'), { label: 'See all goes to builder' });
    assert.equal(await page.evaluate('document.querySelector("#builder-panel-sessions").classList.contains("active")'), true);
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'bottom nav back home' });
    assert.equal(await page.evaluate('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').classList.contains("active")'), true);
  });

  it('starts a workout from the mobile FAB with prefills, last-time values and a live PR callout', async () => {
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const nav = await page.evaluate(`
      (() => ({ display: getComputedStyle(document.querySelector('#bottom-nav')).display, buttons: document.querySelectorAll('#bottom-nav button').length }))()
    `);
    assert.equal(nav.display, 'grid', 'bottom nav is shown on mobile widths');
    assert.equal(nav.buttons, 5);
    const mobileHome = await page.evaluate(`
      (() => {
        const today = document.querySelector('#home-today').getBoundingClientRect();
        const routines = document.querySelector('#home-routines').getBoundingClientRect();
        const topbar = document.querySelector('.topbar').getBoundingClientRect();
        return {
          todayTop: today.top,
          routinesTop: routines.top,
          topbarHeight: topbar.height,
          menuDisplay: getComputedStyle(document.querySelector('#menu-btn')).display,
          topNavDisplay: getComputedStyle(document.querySelector('#main-nav')).display,
          actionsDisplay: getComputedStyle(document.querySelector('.topbar-actions')).display,
          hero: !!document.querySelector('.hero-dashboard')
        };
      })()
    `);
    assert.ok(mobileHome.todayTop < mobileHome.routinesTop, 'Today hub leads the mobile home view');
    assert.equal(mobileHome.hero, false, 'marketing hero is removed from Home');
    assert.ok(mobileHome.topbarHeight <= 72, 'mobile top bar stays compact');
    assert.notEqual(mobileHome.menuDisplay, 'none');
    assert.equal(mobileHome.topNavDisplay, 'none');
    assert.equal(mobileHome.actionsDisplay, 'none');

    await page.run('document.querySelector("#mobile-start-btn").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'mobile FAB opens start modal' });
    const preselected = await page.evaluate(`
      (() => ({
        date: document.querySelector('#start-date').value,
        session: document.querySelector('#start-session').value,
        sessionText: document.querySelector('#start-session option:checked').textContent.trim()
      }))()
    `);
    assert.equal(preselected.date, todayIso);
    assert.equal(preselected.session, SESSION.id);
    assert.equal(preselected.sessionText, 'Today Probe Session');

    await page.run('document.querySelector("#start-confirm").click();');
    await page.waitFor(readyFor('tracker'), { label: 'quick start enters tracker' });
    await page.waitFor('document.querySelector("#tracker-active").textContent.includes("Today Probe Session")', { label: 'active session rendered' });
    assert.match(await page.evaluate('document.querySelector("#tracker-active").textContent'), /Exit focus/);
    await page.run('Array.from(document.querySelectorAll("#tracker-active button")).find(b => b.textContent.trim() === "Exit focus").click();');
    await page.waitFor('!document.querySelector("#tracker-active .focus-runner")', { label: 'focus mode exited' });

    const last = await page.evaluate(`
      (() => {
        const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Bench Press');
        return { last: row.querySelector('.tracker-last') ? row.querySelector('.tracker-last').textContent : '', text: row.textContent };
      })()
    `);
    assert.match(last.last, /^Last/);
    assert.match(last.last, /200 x 5 reps/);

    await page.run(`
      const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Bench Press');
      Array.from(row.querySelectorAll('button')).find(b => ['Log', 'Edit'].includes(b.textContent.trim())).click();
    `);
    await page.waitFor(`
      (() => {
        const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Bench Press');
        return row && !row.querySelector('.log-form').classList.contains('hidden');
      })()
    `, { label: 'bench log form open' });
    await page.run(`
      const row = Array.from(document.querySelectorAll('#tracker-active .tracker-item')).find(r => r.querySelector('.content h4').textContent === 'Bench Press');
      const form = row.querySelector('.log-form');
      const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
      setVal(form.querySelector('input[placeholder="Weight"]'), '225');
      setVal(form.querySelector('input[placeholder="Reps"]'), '5');
      Array.from(form.querySelectorAll('button')).find(b => b.textContent.trim() === 'Save result').click();
    `);
    await page.waitFor('document.querySelector("#toast").classList.contains("show") && document.querySelector("#toast").textContent.includes("New PR!")', { label: 'live PR toast' });
    const toast = await page.evaluate('document.querySelector("#toast").textContent');
    assert.match(toast, /New PR! 225 × 5/);
    const stored = await page.evaluate(`
      (() => {
        const entry = JSON.parse(localStorage.getItem('br_tracker'))[${JSON.stringify(todayIso)}].sessions[${JSON.stringify(SESSION.id)}];
        return entry.results['it-bench'].actual.sets[0];
      })()
    `);
    assert.equal(stored.weight, '225');
    assert.equal(stored.reps, '5');

    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
