/* End-to-end browser test: remaining audit phases.
 *
 * Covers the shared searchable session picker, dedicated read-only workout
 * preview, preset naming/routine-filters, tabbed Progress with contextual
 * empty and populated states (including endurance + AFT history), and
 * responsive/accessibility smoke checks at the audited widths.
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

describe('Phases 2-4: picker, workout preview, preset labels/filters, Progress tabs/empty states, responsive checks (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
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
    todayWeekday = String(await page.evaluate(`(() => { const d = new Date(${JSON.stringify(todayIso)} + 'T12:00:00'); return (d.getDay() + 6) % 7; })()`));
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('shows descriptive preset titles with Workout N as metadata and filters routines/sessions', async () => {
    const home = await page.evaluate(`
      (() => {
        const card = document.querySelector('#home-routines .routine-card');
        const stored = JSON.parse(localStorage.getItem('br_sessions') || '[]').find(s => s.id === 'pw-1-upper-strength');
        return {
          title: card.querySelector('.routine-card-title').textContent.trim(),
          tags: Array.from(card.querySelectorAll('.routine-card-top .tags')).map(n => n.textContent.trim()),
          storedName: stored ? stored.name : null,
          storedId: stored ? stored.id : null
        };
      })()
    `);
    assert.equal(home.title, 'Upper Body Strength');
    assert.ok(home.tags.includes('Workout 1'));
    assert.equal(home.storedName, 'Workout 1 (Upper Body Strength)', 'stored preset name stays canonical');
    assert.equal(home.storedId, 'pw-1-upper-strength', 'preset ID untouched');

    await page.run(`
      const input = document.querySelector('#home-routines-search');
      input.value = 'ruck';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await page.waitFor('document.querySelectorAll("#home-routines .routine-card").length === 3', { label: 'routine search narrows to ruck-capable routines' });
    const ruckTitles = await page.evaluate('Array.from(document.querySelectorAll("#home-routines .routine-card-title")).map(n => n.textContent.trim())');
    assert.ok(ruckTitles.some(t => /Ruck March/.test(t)) && ruckTitles.some(t => /Mountain Loaded Hike/.test(t)));

    await page.run(`
      const input = document.querySelector('#home-routines-search');
      input.value = 'zzzz-no-match';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#home-routines-empty").classList.contains("hidden") === false && document.querySelectorAll("#home-routines .routine-card").length === 0', { label: 'routine search empty state' });
    await page.run(`
      const input = document.querySelector('#home-routines-search');
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const filter = document.querySelector('#home-routines-filter');
      filter.value = 'custom';
      filter.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('!document.querySelector("#home-routines-empty").classList.contains("hidden")', { label: 'routine custom filter has no customs yet' });
    await page.run(`
      const filter = document.querySelector('#home-routines-filter');
      filter.value = 'all';
      filter.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.querySelectorAll("#home-routines .routine-card").length > 0', { label: 'routine filter reset' });

    /* Plan list uses the same title convention and a search/category filter */
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'plan view' });
    const row = await page.evaluate(`
      (() => {
        const row = Array.from(document.querySelectorAll('#sessions-list .list-item')).find(r => r.textContent.includes('Upper Body Strength'));
        return row ? { text: row.textContent, view: Array.from(row.querySelectorAll('button')).some(b => b.textContent.trim() === 'View') } : null;
      })()
    `);
    assert.ok(row && row.view, 'preset row found with View action');
    assert.match(row.text, /Workout 1/);
    assert.doesNotMatch(row.text, /Workout 1 \(Upper Body Strength\)/, 'main label uses descriptive title');
    await page.run(`
      const search = document.querySelector('#sessions-search');
      search.value = 'ruck'; search.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await page.waitFor('document.querySelectorAll("#sessions-list .list-item").length === 3', { label: 'Plan session search filters to ruck-capable sessions' });
    const sessionRows = await page.evaluate('Array.from(document.querySelectorAll("#sessions-list .list-item")).map(r => r.textContent)');
    assert.ok(sessionRows.some(r => /Ruck March/.test(r)) && sessionRows.some(r => /Mountain Loaded Hike/.test(r)));
    await page.run(`
      const search = document.querySelector('#sessions-search');
      search.value = ''; search.dispatchEvent(new Event('input', { bubbles: true }));
      const filter = document.querySelector('#sessions-filter');
      filter.value = 'custom'; filter.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('!document.querySelector("#sessions-empty").classList.contains("hidden")', { label: 'Plan custom filter empty state' });
    await page.run(`
      const filter = document.querySelector('#sessions-filter');
      filter.value = 'all'; filter.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('!document.querySelector("#sessions-empty").classList.contains("hidden") === false', { label: 'Plan filter reset' });
  });

  it('opens a dedicated read-only preview with guides, safety notes, schedule and duplicate actions', async () => {
    await page.run(`
      const row = Array.from(document.querySelectorAll('#sessions-list .list-item')).find(r => r.textContent.includes('Upper Body Strength'));
      Array.from(row.querySelectorAll('button')).find(b => b.textContent.trim() === 'View').click();
    `);
    await page.waitFor('!document.querySelector("#session-preview-modal").classList.contains("hidden")', { label: 'preview modal opens' });
    const preview = await page.evaluate(`
      (() => ({
        title: document.querySelector('#session-preview-title').textContent.trim(),
        tags: document.querySelector('#session-preview-tags').textContent,
        phases: Array.from(document.querySelectorAll('#session-preview-body .session-preview-phase')).map(p => p.getAttribute('data-phase')),
        guides: document.querySelectorAll('#session-preview-body .session-preview-item.clickable').length,
        notes: document.querySelector('#session-preview-body').textContent,
        editorHidden: document.querySelector('#session-editor').classList.contains('hidden'),
        presetBefore: JSON.parse(localStorage.getItem('br_sessions')).find(s => s.id === 'pw-1-upper-strength').name
      }))()
    `);
    assert.equal(preview.title, 'Upper Body Strength');
    assert.match(preview.tags, /Built-in/);
    assert.match(preview.tags, /Workout 1/);
    assert.deepEqual(preview.phases, ['prep', 'activity', 'recovery']);
    assert.ok(preview.guides >= 5);
    assert.match(preview.notes, /Goal:\s|Goal/);
    assert.match(preview.notes, /Safety/);
    assert.equal(preview.editorHidden, true, 'preset is not opened in the disabled editing form');

    /* Guide opens as a nested accessible dialog and returns focus to the item */
    const itemLabel = await page.evaluate(`(() => { const b = document.querySelector('#session-preview-body .session-preview-item.clickable'); b.click(); return b.getAttribute('aria-label'); })()`);
    await page.waitFor('!document.querySelector("#ex-modal").classList.contains("hidden")', { label: 'exercise guide opens above preview' });
    assert.equal(await page.evaluate('document.querySelector("#session-preview-modal").inert === true'), true, 'lower preview modal is inert while guide is open');
    await page.run('document.querySelector("#ex-modal-close").click();');
    await page.waitFor('document.querySelector("#ex-modal").classList.contains("hidden")', { label: 'guide closes' });
    const focusBack = await page.evaluate(`
      (() => ({
        previewVisible: !document.querySelector('#session-preview-modal').classList.contains('hidden'),
        previewInert: document.querySelector('#session-preview-modal').inert,
        focusLabel: document.activeElement ? document.activeElement.getAttribute('aria-label') : null
      }))()
    `);
    assert.equal(focusBack.previewVisible, true);
    assert.equal(focusBack.previewInert, false);
    assert.equal(focusBack.focusLabel, itemLabel, 'focus returns to the clicked preview item');

    /* Schedule keeps the previewed workout fixed and asks for a weekday. */
    const targetDay = (Number(todayWeekday) + 2) % 7;
    const occupiedDay = (Number(todayWeekday) + 4) % 7;
    await page.run(`localStorage.setItem('br_week', JSON.stringify({ ${occupiedDay}: 'pw-3-lower-strength' }))`);
    await page.run('document.querySelector("#session-preview-schedule").click();');
    await page.waitFor('!document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'preview schedule modal opens above preview' });
    const opened = await page.evaluate(`
      (() => ({
        title: document.querySelector('#preview-schedule-title').textContent.trim(),
        days: document.querySelectorAll('#preview-schedule-days .schedule-day-option').length,
        selected: document.querySelector('#preview-schedule-days .schedule-day-option[aria-checked="true"]').dataset.weekday,
        note: document.querySelector('#preview-schedule-note').textContent,
        clearHidden: document.querySelector('#preview-schedule-clear').classList.contains('hidden'),
        previewInert: document.querySelector('#session-preview-modal').inert,
        focusDay: document.activeElement ? document.activeElement.dataset.weekday : null
      }))()
    `);
    assert.equal(opened.title, 'Upper Body Strength', 'previewed session is the item being scheduled');
    assert.equal(opened.days, 7);
    assert.equal(opened.selected, String(todayWeekday), 'defaults to today but allows any weekday');
    assert.equal(opened.focusDay, String(todayWeekday));
    assert.match(opened.note, /is open/);
    assert.equal(opened.clearHidden, true, 'clear is hidden when the day is already open');
    assert.equal(opened.previewInert, true, 'lower preview modal is inert while scheduling');

    /* Choose a different, open weekday and confirm */
    await page.run(`document.querySelector('#preview-schedule-days [data-weekday="${targetDay}"]').click();`);
    await page.waitFor(`document.querySelector('#preview-schedule-days .schedule-day-option[aria-checked="true"]').dataset.weekday === "${targetDay}"`, { label: 'selected a different weekday' });
    await page.run('document.querySelector("#preview-schedule-confirm").click();');
    await page.waitFor('document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'schedule modal closes after confirm' });
    assert.equal(await page.evaluate(`JSON.parse(localStorage.getItem('br_week') || '{}')[${JSON.stringify(targetDay)}]`), 'pw-1-upper-strength');
    assert.equal(await page.evaluate('document.querySelector("#session-preview-modal").classList.contains("hidden")'), false, 'preview remains open');
    assert.equal(await page.evaluate('document.activeElement.id'), 'session-preview-schedule', 'focus returns to Schedule action');

    /* Occupied weekday shows the existing assignment before replacing it */
    await page.run('document.querySelector("#session-preview-schedule").click();');
    await page.waitFor('!document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'schedule modal reopens' });
    await page.run(`document.querySelector('#preview-schedule-days [data-weekday="${occupiedDay}"]').click();`);
    await page.waitFor(`document.querySelector('#preview-schedule-note').textContent.includes('Lower Body Strength')`, { label: 'occupied day reveals current assignment' });
    const occupied = await page.evaluate(`
      (() => ({
        note: document.querySelector('#preview-schedule-note').textContent,
        warning: document.querySelector('#preview-schedule-note').classList.contains('replace-warning'),
        clearHidden: document.querySelector('#preview-schedule-clear').classList.contains('hidden')
      }))()
    `);
    assert.match(occupied.note, /replace/i);
    assert.equal(occupied.warning, true);
    assert.equal(occupied.clearHidden, false);
    await page.run('document.querySelector("#preview-schedule-confirm").click();');
    await page.waitFor('document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'occupied day replaced and modal closes' });
    assert.equal(await page.evaluate(`JSON.parse(localStorage.getItem('br_week') || '{}')[${JSON.stringify(occupiedDay)}]`), 'pw-1-upper-strength');

    /* Clear option works consistently in this flow: make the occupied day a rest day */
    await page.run('document.querySelector("#session-preview-schedule").click();');
    await page.waitFor('!document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'schedule modal opens for clear' });
    await page.run(`document.querySelector('#preview-schedule-days [data-weekday="${occupiedDay}"]').click();`);
    await page.waitFor(`document.querySelector('#preview-schedule-note').textContent.includes('already has this workout')`, { label: 'same-session day explains current assignment' });
    await page.run('document.querySelector("#preview-schedule-clear").click();');
    await page.waitFor('document.querySelector("#preview-schedule-modal").classList.contains("hidden")', { label: 'rest-day action closes modal' });
    assert.ok(!(await page.evaluate(`JSON.parse(localStorage.getItem('br_week') || '{}')[${JSON.stringify(occupiedDay)}]`)), 'clear removes the assignment');
    assert.equal(await page.evaluate('document.querySelector("#session-preview-modal").classList.contains("hidden")'), false, 'preview stays open after clear');

    await page.run('document.querySelector("#session-preview-duplicate").click();');
    await page.waitFor(`!document.querySelector('#session-editor').classList.contains('hidden') && document.querySelector('#session-name').value.includes('(copy)')`, { label: 'Duplicate & edit opens editable copy' });
    const copied = await page.evaluate(`document.querySelector('#session-name').value`);
    assert.equal(copied, 'Workout 1 (Upper Body Strength) (copy)');
    assert.equal(await page.evaluate(`JSON.parse(localStorage.getItem('br_sessions')).find(s => s.id === 'pw-1-upper-strength').name`), preview.presetBefore, 'built-in preset stays canonical and untouched');
    await page.run('document.querySelector("#session-cancel").click();');
    await page.waitFor('document.querySelector("#session-editor").classList.contains("hidden")', { label: 'copy editor closed' });
  });

  it('uses the shared searchable, categorized and keyboard-friendly picker for Start workout', async () => {
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home for picker' });
    await page.run('document.querySelector("#today-start-btn").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'start modal opens' });
    assert.equal(await page.evaluate('document.activeElement.id'), 'start-session-pick', 'session picker trigger receives focus');
    await page.run('document.querySelector("#start-session-pick").click();');
    await page.waitFor('!document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'picker opens above start modal' });
    const picker = await page.evaluate(`
      (() => ({
        active: document.activeElement.id,
        count: document.querySelectorAll('#session-picker-list .picker-option').length,
        categories: Array.from(document.querySelectorAll('#session-picker-cats .chip')).map(c => c.textContent.trim()),
        countText: document.querySelector('#session-picker-count').textContent,
        clearHidden: document.querySelector('#session-picker-clear').classList.contains('hidden'),
        startInert: document.querySelector('#start-modal').inert
      }))()
    `);
    assert.equal(picker.active, 'session-picker-search');
    assert.ok(picker.count >= 32, 'all built-ins and any personal copies are listed');
    assert.deepEqual(picker.categories.slice(0, 3), ['All', 'Built-in', 'My sessions']);
    assert.match(picker.countText, new RegExp(picker.count + ' sessions'));
    assert.equal(picker.clearHidden, true, 'no clear action in Start mode');
    assert.equal(picker.startInert, true, 'lower start modal is inert');

    await page.run(`
      const input = document.querySelector('#session-picker-search');
      input.value = 'ruck'; input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    await page.waitFor('document.querySelectorAll("#session-picker-list .picker-option").length === 3', { label: 'picker search filters live to ruck-capable sessions' });
    await page.run(`
      const input = document.querySelector('#session-picker-search');
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    `);
    await page.waitFor('document.activeElement && document.activeElement.classList.contains("picker-option")', { label: 'ArrowDown focuses first option' });
    const firstId = await page.evaluate('document.activeElement.dataset.sessionId');
    await page.run('document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));');
    await page.waitFor(`document.activeElement && document.activeElement.dataset.sessionId && document.activeElement.dataset.sessionId !== ${JSON.stringify(firstId)}`, { label: 'ArrowDown moves to next option' });
    const chosen = await page.evaluate(`
      (() => {
        const options = document.querySelectorAll('#session-picker-list .picker-option');
        const target = Array.from(options).find(o => /ruck/i.test(o.textContent));
        const id = target.dataset.sessionId;
        const title = target.querySelector('.picker-option-copy strong').textContent.trim();
        target.click();
        return { id, title };
      })()
    `);
    await page.waitFor('document.querySelector("#session-picker-modal").classList.contains("hidden") && !document.querySelector("#start-modal").classList.contains("hidden")', { label: 'picker closes back to start modal' });
    const chosenState = await page.evaluate(`
      (() => ({
        value: document.querySelector('#start-session').value,
        label: document.querySelector('#start-session-pick-name').textContent.trim(),
        meta: document.querySelector('#start-session-pick-meta').textContent.trim(),
        focus: document.activeElement.id
      }))()
    `);
    assert.equal(chosenState.value, chosen.id);
    assert.equal(chosenState.label, chosen.title);
    assert.match(chosenState.meta, /min/);
    assert.equal(chosenState.focus, 'start-session-pick', 'focus returns to trigger');
    await page.run('document.querySelector("#start-cancel").click();');
    await page.waitFor('document.querySelector("#start-modal").classList.contains("hidden")', { label: 'start modal closes' });

    /* Scheduling picker clear path makes a rest day */
    await page.run(`document.querySelector('#week-plan-btn-${todayWeekday}').click();`);
    await page.waitFor('!document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'weekly picker opens' });
    assert.equal(await page.evaluate('document.querySelector("#session-picker-clear").classList.contains("hidden")'), false);
    await page.run('document.querySelector("#session-picker-clear").click();');
    await page.waitFor('document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'weekly picker clear closes' });
    await page.waitFor('document.querySelector("#today-routine").textContent.includes("Nothing scheduled today") && document.querySelector("#today-change-btn").classList.contains("hidden")', { label: 'cleared weekday is a rest day' });
  });

  it('organizes Progress into tabs with first-run and per-section contextual empty states', async () => {
    /* No completed workouts exist in this isolated browser profile yet. */
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="progress"]\').click();');
    await page.waitFor(readyFor('progress'), { label: 'progress view' });
    const empty = await page.evaluate(`
      (() => ({
        tabs: Array.from(document.querySelectorAll('#progress-tabs [data-progress-tab]')).map(t => t.textContent.trim()),
        activeTab: document.querySelector('#progress-tabs .subnav-btn.active').getAttribute('data-progress-tab'),
        firstRunVisible: !document.querySelector('#progress-first-run').classList.contains('hidden'),
        overviewHidden: document.querySelector('#progress-overview-content').classList.contains('hidden'),
        strengthHidden: document.querySelector('#progress-strength-content').classList.contains('hidden'),
        strengthEmptyVisible: !document.querySelector('#progress-strength-empty').classList.contains('hidden'),
        enduranceEmptyVisible: !document.querySelector('#progress-endurance-empty').classList.contains('hidden'),
        aftEmptyVisible: !document.querySelector('#progress-aft-empty').classList.contains('hidden')
      }))()
    `);
    assert.deepEqual(empty.tabs, ['Overview', 'Strength', 'Endurance', 'Readiness']);
    assert.equal(empty.activeTab, 'overview');
    assert.equal(empty.firstRunVisible, true);
    assert.equal(empty.overviewHidden, true);
    assert.equal(empty.strengthHidden, true);
    assert.equal(empty.strengthEmptyVisible, true);
    assert.equal(empty.enduranceEmptyVisible, true);
    assert.equal(empty.aftEmptyVisible, true);
    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="strength"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="strength"]\').classList.contains("active")', { label: 'strength tab active' });
    await page.run('document.querySelector("#progress-start-btn").click();');
    await page.waitFor('!document.querySelector("#start-modal").classList.contains("hidden")', { label: 'first-run start opens launcher' });
    await page.run('document.querySelector("#start-cancel").click();');
    await page.waitFor('document.querySelector("#start-modal").classList.contains("hidden")', { label: 'launcher closed' });
  });

  it('shows real logged strength, endurance and AFT data in the right Progress tabs', async () => {
    const session = {
      id: 's-prog-probe', name: 'Progress Probe', duration: 40, focus: 'muscular-strength', rpe: 7,
      format: 'session', circuit: { rounds: 3, work: '45 sec', rest: '30 sec' }, notes: '', tags: ['test'],
      safetyConfirmed: true,
      phases: {
        prep: { name: 'Preparation', items: [] },
        activity: {
          name: 'Activity',
          items: [
            { id: 'it-bench', type: 'exercise', ref: 's3-bench-press', label: 'Bench Press', sets: '1', reps: '5', duration: '', rest: '90s', machine: 'barbell' },
            { id: 'it-run', type: 'exercise', ref: 'a5-2-mile-run', label: '2-Mile Run', sets: '', reps: '', duration: '20 min', rest: '', machine: 'none', mode: 'cardio' }
          ]
        },
        recovery: { name: 'Recovery', items: [] }
      }
    };
    const logs = {
      schemaVersion: 3,
      [todayIso]: {
        sessions: {
          [session.id]: {
            schema: 2, complete: true, startedAt: `${todayIso}T10:00:00.000Z`, completedAt: `${todayIso}T11:00:00.000Z`,
            snapshot: JSON.parse(JSON.stringify(session)),
            results: {
              'it-bench': { done: true, actual: { sets: [{ weight: '200', reps: '5' }] } },
              'it-run': { done: true, actual: { duration: '20 min', distance: '2 mi', speed: '6 mph' } }
            }
          }
        }
      }
    };
    const aft = [{ id: 'aft1', event: 'MDL', date: todayIso, value: '245', unit: 'lb', note: 'Test record' }];
    await page.run(`
      const sessions = JSON.parse(localStorage.getItem('br_sessions') || '[]');
      sessions.push(${JSON.stringify(session)});
      localStorage.setItem('br_sessions', JSON.stringify(sessions));
      localStorage.setItem('br_tracker', ${JSON.stringify(JSON.stringify(logs))});
      localStorage.setItem('br_aft_results', ${JSON.stringify(JSON.stringify(aft))});
    `);
    await page.goto(`${site.origin}/index.html#progress`, { ready: readyFor('progress') });
    await page.waitFor('document.querySelector("#progress-first-run").classList.contains("hidden") && !document.querySelector("#progress-overview-content").classList.contains("hidden")', { label: 'populated overview visible' });
    const overview = await page.evaluate(`
      (() => ({
        summary: document.querySelector('#progress-overview-summary').textContent,
        tabs: Array.from(document.querySelectorAll('#progress-tabs [data-progress-tab]')).map(t => t.getAttribute('data-progress-tab')),
        firstRunHidden: document.querySelector('#progress-first-run').classList.contains('hidden')
      }))()
    `);
    assert.equal(overview.firstRunHidden, true);
    assert.match(overview.summary, /This week/);
    assert.match(overview.summary, /This month/);
    assert.match(overview.summary, /1,000 lb/);
    assert.match(overview.summary, /Working sets1|Working sets1/);

    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="strength"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="strength"]\').classList.contains("active")', { label: 'strength panel' });
    const strength = await page.evaluate(`
      (() => ({
        contentVisible: !document.querySelector('#progress-strength-content').classList.contains('hidden'),
        emptyHidden: document.querySelector('#progress-strength-empty').classList.contains('hidden'),
        prs: document.querySelector('#progress-prs').textContent,
        balance: document.querySelector('#progress-balance').textContent,
        chart: document.querySelector('#progress-chart').textContent,
        best: document.querySelector('#progress-best').textContent
      }))()
    `);
    assert.equal(strength.contentVisible, true);
    assert.equal(strength.emptyHidden, true);
    assert.match(strength.prs, /Bench Press/);
    assert.match(strength.balance, /Ratio to bench/i);
    assert.ok(strength.chart.length > 0);
    assert.match(strength.best, /233\.3/);

    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="endurance"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="endurance"]\').classList.contains("active")', { label: 'endurance panel' });
    const endurance = await page.evaluate(`
      (() => ({
        summary: document.querySelector('#progress-endurance-summary').textContent,
        rows: Array.from(document.querySelectorAll('#progress-endurance-list tr')).map(tr => tr.textContent),
        emptyHidden: document.querySelector('#progress-endurance-empty').classList.contains('hidden'),
        tableHidden: document.querySelector('#progress-endurance-table-card').classList.contains('hidden')
      }))()
    `);
    assert.match(endurance.summary, /1 cardio result/);
    assert.equal(endurance.rows.length, 1);
    assert.match(endurance.rows[0], /2-Mile Run/);
    assert.match(endurance.rows[0], /20 min/);
    assert.match(endurance.rows[0], /2 mi/);
    assert.match(endurance.rows[0], /6 mph/);
    assert.equal(endurance.emptyHidden, true);
    assert.equal(endurance.tableHidden, false);

    await page.run('document.querySelector(\'#progress-tabs [data-progress-tab="readiness"]\').click();');
    await page.waitFor('document.querySelector(\'[data-progress-panel="readiness"]\').classList.contains("active")', { label: 'readiness panel' });
    const readiness = await page.evaluate(`
      (() => ({
        recovery: document.querySelector('#progress-recovery').textContent,
        aftSummary: document.querySelector('#progress-aft-summary').textContent,
        aftRows: Array.from(document.querySelectorAll('#progress-aft-list .list-item')).map(n => n.textContent),
        aftEmptyHidden: document.querySelector('#progress-aft-empty').classList.contains('hidden')
      }))()
    `);
    assert.match(readiness.recovery, /Chest|Triceps|Shoulders|muscle|fresh|recovering/i);
    assert.match(readiness.aftSummary, /1 personal AFT result/);
    assert.equal(readiness.aftRows.length, 1);
    assert.match(readiness.aftRows[0], /MDL/);
    assert.match(readiness.aftRows[0], /245 lb/);
    assert.equal(readiness.aftEmptyHidden, true);
  });

  it('holds responsive, landmark and baseline performance smoke checks at audited widths', async () => {
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    const widths = [320, 390, 768, 1024, 1440];
    for (const w of widths) {
      await page.send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w <= 900 });
      await new Promise((r) => setTimeout(r, 80));
      for (const view of ['home', 'builder', 'progress', 'library']) {
        await page.run(`document.querySelector('.nav-btn[data-view=${JSON.stringify(view)}]').click();`);
        await page.waitFor(readyFor(view), { label: `${view} at ${w}px` });
        const layout = await page.evaluate(`
          (() => ({
            docW: document.documentElement.scrollWidth,
            innerW: window.innerWidth,
            menu: getComputedStyle(document.querySelector('#menu-btn')).display,
            nav: getComputedStyle(document.querySelector('#main-nav')).display,
            bottom: getComputedStyle(document.querySelector('#bottom-nav')).display,
            main: !!document.querySelector('main'),
            header: !!document.querySelector('header.topbar'),
            heading: !!document.querySelector('section[data-view=${JSON.stringify(view)}].active .section-title')
          }))()
        `);
        assert.ok(layout.docW <= layout.innerW + 1, `${view} has no horizontal overflow at ${w}px (doc ${layout.docW}, view ${layout.innerW})`);
        assert.equal(layout.main && layout.header && layout.heading, true, `${view} landmarks/heading at ${w}px`);
        if (w <= 900) {
          assert.notEqual(layout.menu, 'none', `hamburger visible at ${w}px`);
          assert.equal(layout.nav, 'none', `top tabs hidden at ${w}px`);
          assert.equal(layout.bottom, 'grid', `bottom nav visible at ${w}px`);
        } else {
          assert.equal(layout.menu, 'none', `hamburger hidden at ${w}px`);
          assert.notEqual(layout.nav, 'none', `top tabs visible at ${w}px`);
          assert.equal(layout.bottom, 'none', `bottom nav hidden at ${w}px`);
        }
      }
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    const baseline = await page.evaluate(`
      (() => {
        const nav = performance.getEntriesByType('navigation')[0] || {};
        return {
          domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd || 0),
          loadMs: Math.round(nav.loadEventEnd || 0),
          scripts: document.scripts.length,
          domNodes: document.querySelectorAll('*').length
        };
      })()
    `);
    assert.ok(baseline.scripts <= 80, `script reference count (got ${baseline.scripts})`);
    assert.ok(baseline.domNodes < 6000, `DOM node count baseline (got ${baseline.domNodes})`);
    assert.ok(baseline.domContentLoadedMs < 5000, `local DCL baseline (got ${baseline.domContentLoadedMs}ms)`);
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
