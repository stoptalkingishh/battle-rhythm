/* End-to-end UI audit regression: critical fixes and polish pass.
 * Covers hash routing, empty AFT validation, opaque modals, single select
 * chevrons, brand styling, drawer hit-testing at tablet width, content
 * duplication/copy cleanup, library filters, program/session metadata,
 * tracker notes and notification deduplication.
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

describe('UX audit fixes: routing, validation, modals, selects, copy, drawers and polish (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  let todayIso = '';

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    todayIso = await page.evaluate(`(() => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })()`);
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('applies the critical visual and control fixes on the Home and Library screens', async () => {
    const home = await page.evaluate(`
      (() => {
        const sel = document.querySelector('#home-routines-filter');
        const brand = document.querySelector('.brand');
        const lefts = Array.from(document.querySelectorAll('.week-plan-pick')).map(b => Math.round(b.getBoundingClientRect().left));
        const badge = document.querySelector('#home-routines .routine-card .badge');
        return {
          selectAppearance: getComputedStyle(sel).webkitAppearance || getComputedStyle(sel).appearance,
          selectBg: getComputedStyle(sel).backgroundImage,
          brandDecoration: getComputedStyle(brand).textDecorationLine,
          weekPickersAligned: new Set(lefts).size === 1 || Array.from(document.querySelectorAll('.week-plan-grid')).length === 0,
          badgeWrap: badge ? getComputedStyle(badge).whiteSpace : 'n/a',
          summaryHeadings: document.querySelectorAll('summary h1, summary h2, summary h3, summary h4').length
        };
      })()
    `);
    assert.match(home.selectAppearance, /none/);
    assert.match(home.selectBg, /url\(/);
    assert.equal(home.brandDecoration, 'none');
    assert.equal(home.weekPickersAligned, true, 'weekday picker buttons share one left edge');
    assert.equal(home.badgeWrap, 'nowrap');
    assert.equal(home.summaryHeadings, 0, 'no headings inside summary controls');

    /* focusing a select must keep one non-repeating custom chevron in both themes */
    const focusedSelect = await page.evaluate(`
      (() => {
        const sel = document.querySelector('#home-routines-filter');
        sel.focus();
        const dark = getComputedStyle(sel);
        const darkOut = {
          appearance: dark.appearance,
          repeat: dark.backgroundRepeat,
          size: dark.backgroundSize,
          image: dark.backgroundImage
        };
        document.documentElement.setAttribute('data-theme', 'light');
        const light = getComputedStyle(sel);
        const lightOut = {
          appearance: light.appearance,
          repeat: light.backgroundRepeat,
          size: light.backgroundSize,
          image: light.backgroundImage
        };
        document.documentElement.setAttribute('data-theme', 'dark');
        return { dark: darkOut, light: lightOut };
      })()
    `);
    for (const state of [focusedSelect.dark, focusedSelect.light]) {
      assert.equal(state.appearance, 'none');
      assert.match(state.image, /^url\(/);
      assert.equal((state.image.match(/url\(/g) || []).length, 1, 'select paints exactly one chevron image');
      assert.equal(state.repeat, 'no-repeat');
      assert.equal(state.size, '11px 7px');
    }

    /* Log weigh-in reports invalid input once inline, not also via toast */
    await page.run('document.querySelector("#bw-log-btn").click();');
    await page.waitFor('document.querySelector("#bw-status").textContent.includes("Invalid weigh-in")', { label: 'inline weigh-in error' });
    assert.equal(await page.evaluate('document.querySelector("#toast").classList.contains("show")'), false, 'no duplicate toast for weigh-in validation');

    /* Opaque, non-animated calculator modal */
    await page.run('document.querySelector("#drawer-calc").click();');
    await page.waitFor('!document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calculator modal open' });
    const modal = await page.evaluate(`
      (() => {
        const m = document.querySelector('#calc-modal');
        const c = m.querySelector('.modal-card');
        return {
          bg: getComputedStyle(c).backgroundColor,
          anim: getComputedStyle(c).animationName,
          modalAnim: getComputedStyle(m).animationName,
          text: m.textContent
        };
      })()
    `);
    assert.match(modal.bg, /^rgb\(/); // opaque rgb, never rgba/transparent
    assert.equal(modal.anim, 'none');
    assert.equal(modal.modalAnim, 'none');
    assert.match(modal.text, /Sixteen offline calculators/);
    assert.doesNotMatch(modal.text, /Twelve offline calculators/);
    await page.run('document.querySelector("#calc-close").click();');
    await page.waitFor('document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calculator modal closed' });

    /* Every select across routes/modals uses appearance:none and one chevron image */
    const selectAudit = [];
    await page.run('document.querySelector("#calc-open-btn").click();');
    await page.waitFor('!document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calc modal open for select audit' });
    selectAudit.push(...await page.evaluate(`Array.from(document.querySelectorAll('select')).filter(s => s.offsetParent !== null).map(s => ({ view: 'calculator', id: s.id, appearance: getComputedStyle(s).appearance, webkit: getComputedStyle(s).webkitAppearance, image: getComputedStyle(s).backgroundImage, repeat: getComputedStyle(s).backgroundRepeat }))`));
    await page.run('document.querySelector("#calc-close").click();');
    await page.waitFor('document.querySelector("#calc-modal").classList.contains("hidden")', { label: 'calc modal closed for select audit' });
    for (const view of ['home', 'library', 'tracker']) {
      await page.run(`window.location.hash = "#${view}";`);
      await page.waitFor(readyFor(view), { label: view + ' for select audit' });
      selectAudit.push(...await page.evaluate(`Array.from(document.querySelectorAll('section[data-view="${view}"] select')).map(s => ({ view: '${view}', id: s.id, appearance: getComputedStyle(s).appearance, webkit: getComputedStyle(s).webkitAppearance, image: getComputedStyle(s).backgroundImage, repeat: getComputedStyle(s).backgroundRepeat }))`));
    }
    assert.ok(selectAudit.some(s => s.id === 'calc-pick'), 'calculator select audited');
    assert.ok(selectAudit.some(s => s.id === 'filter-equipment'), 'library select audited');
    assert.ok(selectAudit.some(s => s.id === 'track-select') || selectAudit.some(s => s.view === 'tracker'), 'tracker select audited');
    for (const s of selectAudit) {
      assert.equal(s.appearance, 'none', s.view + ' #' + s.id + ' has no native appearance');
      assert.equal(s.webkit, 'none', s.view + ' #' + s.id + ' has no webkit native appearance');
      assert.equal((s.image.match(/url\(/g) || []).length, 1, s.view + ' #' + s.id + ' has one custom chevron');
      assert.equal(s.repeat, 'no-repeat', s.view + ' #' + s.id + ' chevron is not tiled');
    }
    await page.run('window.location.hash = "#home";');
    await page.waitFor(readyFor('home'), { label: 'home back for select audit' });

    /* Library guide typography, component filter visibility, equipment groups, aligned links */
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="library"]\').click();');
    await page.waitFor(readyFor('library'), { label: 'library view' });
    const library = await page.evaluate(`
      (() => {
        const sel = document.querySelector('#filter-equipment');
        return {
          componentFieldDisplay: getComputedStyle(document.querySelector('.filter-component-field')).display,
          equipmentGroups: sel.querySelectorAll('optgroup').length,
          guideLinkOffsets: Array.from(document.querySelectorAll('#exercise-grid .exercise-tile')).slice(0, 4).map(tile => Math.round((tile.getBoundingClientRect().bottom - tile.querySelector('.exercise-tile-link').getBoundingClientRect().bottom) * 100) / 100)
        };
      })()
    `);
    assert.equal(library.componentFieldDisplay, 'none', 'duplicate component select hidden in favor of chips');
    assert.ok(library.equipmentGroups >= 3, 'equipment choices grouped');
    assert.ok(library.guideLinkOffsets.every(v => Math.abs(v - library.guideLinkOffsets[0]) <= 1), 'guide links sit consistently at the bottom of their cards');

    await page.run('document.querySelector("#exercise-grid .exercise-tile").click();');
    await page.waitFor('!document.querySelector("#ex-modal").classList.contains("hidden")', { label: 'exercise guide open' });
    const guide = await page.evaluate(`
      (() => {
        const modal = document.querySelector('#ex-modal');
        const targetsStrong = modal.querySelector('.coach-targets > strong');
        const stepsStrong = modal.querySelector('.coach-steps > strong');
        const plate = modal.querySelector('.coach-anatomy-plate');
        return {
          targetsText: targetsStrong ? targetsStrong.textContent.trim() : '',
          stepsText: stepsStrong ? stepsStrong.textContent.trim() : '',
          stepItems: modal.querySelectorAll('.coach-steps > ol > li').length,
          stepsBefore: stepsStrong ? getComputedStyle(stepsStrong, '::before').content : null,
          strongCounter: stepsStrong ? getComputedStyle(stepsStrong).counterIncrement : null,
          olCounter: modal.querySelector('.coach-steps > ol') ? getComputedStyle(modal.querySelector('.coach-steps > ol')).counterIncrement : null,
          liCounter: modal.querySelector('.coach-steps > ol > li') ? getComputedStyle(modal.querySelector('.coach-steps > ol > li')).counterIncrement : null,
          targetBg: targetsStrong ? getComputedStyle(targetsStrong).backgroundColor : null,
          plateRadius: plate ? getComputedStyle(plate).borderRadius : null
        };
      })()
    `);
    assert.equal(guide.targetsText, 'Target muscle groups');
    assert.equal(guide.stepsText, 'Coaching steps');
    assert.equal(guide.stepItems, 3, 'one numbered circle set per coaching step');
    assert.ok(guide.stepsBefore === 'none' || guide.stepsBefore === 'normal', 'label itself is not numbered');
    assert.equal(guide.strongCounter, 'none', 'label does not advance the step counter');
    assert.equal(guide.olCounter, 'none', 'list wrapper does not advance the step counter');
    assert.match(guide.liCounter, /coach-step/);
    assert.equal(guide.targetBg, 'rgba(0, 0, 0, 0)', 'target label is not a gold pill');
    assert.notEqual(guide.plateRadius, '0px', 'anatomy plate is rounded');
    await page.run('document.querySelector("#ex-modal-close").click();');
    await page.waitFor('document.querySelector("#ex-modal").classList.contains("hidden")', { label: 'guide closed' });

    /* Plan/Progress/Tracker de-duplication and polish */
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'plan view for polish' });
    const plan = await page.evaluate(`
      (() => {
        const lead = document.querySelector('#sessions-list .lead');
        const manageVisible = Array.from(document.querySelectorAll('button')).filter(b => /^\\+?\\s*Manage Groups$/.test(b.textContent.trim()));
        return {
          lead: lead ? lead.textContent.trim() : '',
          manageButtons: manageVisible.length,
          rowTitleGap: getComputedStyle(document.querySelector('#sessions-list .list-item .content h4')).gap
        };
      })()
    `);
    assert.match(plan.lead, /^W1$|^W\d+$/);
    assert.equal(plan.manageButtons, 1, 'single Manage Groups opener');
    assert.ok(plan.rowTitleGap !== '' && plan.rowTitleGap !== 'normal');
    await page.run('document.querySelector(\'#builder-tabs [data-builder-tab="programs"]\').click();');
    await page.waitFor('document.querySelector("#builder-panel-programs").classList.contains("active")', { label: 'programs tab' });
    const program = await page.evaluate(`
      (() => {
        const card = document.querySelector('#programs-list .card');
        const tags = Array.from(card.querySelectorAll('.tag-row .tags')).map(n => n.textContent.trim());
        return { tags, text: card.textContent };
      })()
    `);
    assert.equal(program.tags.filter(tg => /^\d+\s+weeks?$/i.test(tg)).length, 1, 'program week count appears once');
    await page.run('document.querySelector(\'#builder-tabs [data-builder-tab="sessions"]\').click();');
    await page.waitFor('document.querySelector("#builder-panel-sessions").classList.contains("active")', { label: 'sessions tab back' });
    await page.run('document.querySelector("#new-session-btn").click();');
    await page.waitFor('!document.querySelector("#session-editor").classList.contains("hidden")', { label: 'new session editor' });
    const editor = await page.evaluate(`
      (() => ({
        roundHidden: document.querySelector('#circuit-round-field').classList.contains('hidden'),
        workHidden: document.querySelector('#circuit-fields').classList.contains('hidden'),
        switchGap: getComputedStyle(document.querySelector('.switch')).columnGap
      }))()
    `);
    assert.equal(editor.roundHidden, true, 'circuit rounds hidden for non-circuit session');
    assert.equal(editor.workHidden, true);
    assert.equal(editor.switchGap, '10px');
    await page.run('document.querySelector("#session-cancel").click();');

    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="progress"]\').click();');
    await page.waitFor(readyFor('progress'), { label: 'progress polish' });
    assert.equal(await page.evaluate('!!document.querySelector("#calc-open-progress")'), false, 'duplicate progress calculators header button removed');
    assert.equal(await page.evaluate('!!document.querySelector("#progress-log-btn")'), false, 'duplicate first-run log button removed');
    const progressCursors = await page.evaluate(`Array.from(document.querySelectorAll('section[data-view="progress"] [role="tabpanel"]')).map(p => getComputedStyle(p).cursor)`);
    assert.ok(progressCursors.length >= 4);
    assert.ok(progressCursors.every(c => c === 'default'), 'every progress tab panel uses the default cursor');
    const progressDescendantCursors = await page.evaluate(`
      (() => {
        const panel = document.querySelector('#progress-panel-overview');
        const nonControls = Array.from(panel.querySelectorAll('.card, .section-head, .section-title, .section-sub, p, h2, h3, td, th'));
        return nonControls.map(el => getComputedStyle(el).cursor);
      })()
    `);
    assert.ok(progressDescendantCursors.length > 0);
    assert.ok(progressDescendantCursors.every(c => c === 'default'), 'progress panel content does not pretend to be clickable');

    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker polish' });
    const tracker = await page.evaluate(`
      (() => {
        const brief = document.querySelector('.tracker-session-brief');
        const actions = document.querySelector('.tracker-header-actions');
        return {
          briefExists: !!brief,
          briefOpen: brief ? brief.open : null,
          briefSummary: brief ? brief.querySelector('summary').textContent.trim() : '',
          actionDisplay: actions ? getComputedStyle(actions).display : ''
        };
      })()
    `);
    assert.equal(tracker.briefExists, true);
    assert.equal(tracker.briefOpen, false, 'session brief starts collapsed');
    assert.match(tracker.briefSummary, /Session brief/);
    assert.equal(tracker.actionDisplay, 'grid', 'tracker actions use tidy mobile grid');
    await page.run('document.querySelector(".tracker-session-brief summary").click();');
    await page.waitFor('document.querySelector(".tracker-session-brief").open === true', { label: 'session brief expands' });
    const briefText = await page.evaluate('document.querySelector(".tracker-session-brief").textContent');
    assert.match(briefText, /Goal/);
    assert.match(briefText, /Safety/);
    const briefStarts = await page.evaluate(`Array.from(document.querySelectorAll('.tracker-session-brief .session-brief-section p')).map(p => p.textContent.trim().charAt(0))`);
    assert.ok(briefStarts.length >= 4);
    assert.ok(briefStarts.every(ch => !/[a-z]/.test(ch)), 'session brief entries do not start with a lowercase letter');
  });

  it('switches routes from hash changes and browser Back/Forward', async () => {
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.run('window.location.hash = "#progress";');
    await page.waitFor(readyFor('progress'), { label: 'hash sets progress view' });
    await page.run('window.location.hash = "#library";');
    await page.waitFor(readyFor('library'), { label: 'hash sets library view' });
    await page.run('history.back();');
    await page.waitFor(readyFor('progress'), { label: 'Back returns to progress' });
    assert.equal(await page.evaluate('window.location.hash'), '#progress');
    await page.run('history.forward();');
    await page.waitFor(readyFor('library'), { label: 'Forward returns to library' });
    assert.equal(await page.evaluate('document.querySelector("#main-nav .nav-btn.active").dataset.view'), 'library');
    await page.run('window.location.hash = "#builder";');
    await page.waitFor(readyFor('builder'), { label: 'hash sets builder view' });
    assert.equal(await page.evaluate('document.querySelector(".bottom-nav-btn.active").dataset.view'), 'builder');
  });

  it('validates AFT results inline and cleans up Doctrine copy duplication', async () => {
    await page.goto(`${site.origin}/index.html#doctrine`, { ready: readyFor('doctrine') });
    const doctrine = await page.evaluate(`
      (() => ({
        disclaimerCount: (document.body.textContent.match(/not an official Department of the Army publication/g) || []).length,
        footerDisclaimer: document.querySelector('#footer-disclaimer').textContent.length,
        removedDisclaimer: !!document.querySelector('#doctrine-disclaimer'),
        removedOverview: !!document.querySelector('#doctrine-session-overview'),
        domainsText: document.querySelector('#doctrine-domains').textContent,
        drillsText: document.querySelector('#doctrine-drills').textContent,
        strategiesText: document.querySelector('#doctrine-strategies').textContent,
        allText: document.body.textContent
      }))()
    `);
    assert.match(doctrine.allText, /If Friday involves a 10-mile foot march/);
    assert.equal(doctrine.footerDisclaimer > 50, true);
    assert.equal(doctrine.removedDisclaimer, false, 'duplicate doctrine disclaimer card removed');
    assert.equal(doctrine.removedOverview, false, 'duplicate session overview section removed');
    assert.equal(doctrine.disclaimerCount, 1, 'disclaimer appears once on the page');
    assert.doesNotMatch(doctrine.domainsText, /[“”]/);
    assert.match(doctrine.domainsText, /The amount of force/);
    assert.doesNotMatch(doctrine.drillsText, /\.\.\./);
    assert.match(doctrine.drillsText, /around a joint\./);
    assert.match(doctrine.strategiesText, /muscle groups/i);
    assert.doesNotMatch(doctrine.strategiesText, /muscles exercises/i);

    await page.run('document.querySelector("#aft-result-form button[type=submit]").click();');
    await page.waitFor('document.querySelector("#aft-result-status").textContent.includes("Enter an AFT event, date, and result.")', { label: 'AFT inline required error' });
    const invalid = await page.evaluate(`
      (() => ({ invalid: document.querySelector('#aft-result-value').getAttribute('aria-invalid'), focus: document.activeElement.id, stored: localStorage.getItem('br_aft_results') }))()
    `);
    assert.equal(invalid.invalid, 'true');
    assert.equal(invalid.focus, 'aft-result-value');
    assert.equal(invalid.stored, null);

    await page.run(`
      const input = document.querySelector('#aft-result-value');
      input.value = '245'; input.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#aft-result-form button[type=submit]').click();
    `);
    await page.waitFor('document.querySelector("#aft-result-status").textContent.includes("AFT result saved.")', { label: 'AFT saved status' });
    const saved = await page.evaluate(`
      (() => ({
        rows: JSON.parse(localStorage.getItem('br_aft_results') || '[]'),
        value: document.querySelector('#aft-result-value').value,
        invalid: document.querySelector('#aft-result-value').getAttribute('aria-invalid')
      }))()
    `);
    assert.equal(saved.rows.length, 1);
    assert.equal(saved.rows[0].value, '245');
    assert.equal(saved.value, '');
    assert.equal(saved.invalid, null);
  });

  it('cleans Settings copy/labels and deduplicates missed-session notifications', async () => {
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    const settings = await page.evaluate(`
      (() => ({
        subtitle: document.querySelector('#settings-modal .modal-header .card-muted').textContent.trim(),
        prefixStatus: document.querySelector('#settings-pref-status').textContent.trim(),
        languageLabels: Array.from(document.querySelectorAll('#settings-language option')).map(o => o.textContent.trim())
      }))()
    `);
    assert.match(settings.subtitle, /Preferences/i);
    assert.match(settings.subtitle, /JSON/);
    assert.doesNotMatch(settings.prefixStatus, /\bepley\b/, '1RM formula is capitalized');
    assert.match(settings.prefixStatus, /Epley/);
    assert.deepEqual(settings.languageLabels, ['Deutsch', 'English', 'Español', 'Français', 'Português']);
    await page.run('document.querySelector(\'#settings-tabs [data-settings-tab="import"]\').click();');
    await page.waitFor('document.querySelector(\'[data-settings-panel="import"]\').classList.contains("active")', { label: 'import settings tab' });
    const importText = await page.evaluate('document.querySelector("[data-settings-panel=import]").textContent');
    assert.doesNotMatch(importText, /README|docs\/parity-and-self-hosting/);
    await page.run('document.querySelector("#settings-cancel").click();');
    await page.waitFor('document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings closed' });

    /* Seed the same planned workout across past days; notifications dedupe by session */
    const plan = {};
    for (let d = 0; d < 7; d++) plan[d] = 'pw-1-upper-strength';
    await page.run(`localStorage.setItem('br_week', ${JSON.stringify(JSON.stringify(plan))}); localStorage.setItem('br_tracker', JSON.stringify({ schemaVersion: 3 }));`);
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.waitFor('document.querySelector("#home-notifications").textContent.length > 10', { label: 'missed session notification' });
    const notice = await page.evaluate(`
      (() => {
        const host = document.querySelector('#home-notifications');
        return { title: host.querySelector('h3').textContent.trim(), body: host.querySelector('p').textContent };
      })()
    `);
    assert.doesNotMatch(notice.title, /\(s\)/);
    assert.match(notice.title, /scheduled sessions?$/i);
    assert.equal((notice.body.match(/Upper Body Strength/g) || []).length, 1, 'repeated missed workout name shown once');
  });

  it('keeps session-picker rows clear of tag overflow and themes the category scrollbar', async () => {
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.run('document.querySelector(".week-plan-pick").click();');
    await page.waitFor('!document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'session picker open' });
    await page.waitFor('document.querySelectorAll("#session-picker-list .picker-option").length > 1', { label: 'picker rows rendered' });
    const picker = await page.evaluate(`
      (() => {
        const options = Array.from(document.querySelectorAll('#session-picker-list .picker-option')).slice(0, 6);
        const cats = document.querySelector('.picker-cats');
        const catsStyle = getComputedStyle(cats);
        return {
          options: options.map(o => {
            const r = o.getBoundingClientRect();
            const tags = o.querySelector('.picker-option-tags');
            const tr = tags ? tags.getBoundingClientRect() : null;
            return {
              clientHeight: o.clientHeight,
              scrollHeight: o.scrollHeight,
              bottom: r.bottom,
              tagsBottom: tr ? tr.bottom : r.bottom,
              flexShrink: getComputedStyle(o).flexShrink
            };
          }),
          catsScrollbarColor: catsStyle.scrollbarColor,
          catsOverflowX: catsStyle.overflowX
        };
      })()
    `);
    assert.ok(picker.options.length >= 4);
    for (const opt of picker.options) {
      assert.equal(opt.flexShrink, '0', 'picker rows never shrink below their content');
      assert.ok(opt.scrollHeight <= opt.clientHeight + 1, 'row content fits inside its border');
      assert.ok(opt.tagsBottom <= opt.bottom + 0.5, 'tag pills stay inside the row card');
    }
    assert.notEqual(picker.catsScrollbarColor, 'auto', 'category strip scrollbar is themed');
    assert.match(picker.catsOverflowX, /auto|scroll/);
    await page.run('document.querySelector("#session-picker-close").click();');
    await page.waitFor('document.querySelector("#session-picker-modal").classList.contains("hidden")', { label: 'session picker closed' });
  });

  it('keeps front body-map hotspots separated with readable labels', async () => {
    await page.goto(`${site.origin}/index.html#builder`, { ready: readyFor('builder') });
    await page.run('document.querySelector(\'#builder-tabs [data-builder-tab="bodymap"]\').click();');
    await page.waitFor('document.querySelector("#builder-panel-bodymap").classList.contains("active")', { label: 'body map tab active' });
    await page.waitFor('!!document.querySelector("#body-map-builder .body-map-region")', { label: 'body map rendered' });
    const map = await page.evaluate(`
      (() => {
        const regions = Array.from(document.querySelectorAll('#body-map-builder .body-map-region'));
        const boxes = regions.map(r => {
          const b = r.getBoundingClientRect();
          return { text: r.textContent.trim(), label: r.getAttribute('aria-label'), left: b.left, right: b.right, top: b.top, bottom: b.bottom, clipped: r.scrollWidth > r.clientWidth + 1 };
        });
        const quads = boxes.filter(b => b.text === 'Quads');
        const inner = boxes.find(b => b.label === 'Adductors');
        const overlaps = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
        return {
          quadCount: quads.length,
          innerText: inner ? inner.text : '',
          innerClipped: inner ? inner.clipped : true,
          innerOverlapsQuads: inner ? quads.some(q => overlaps(inner, q)) : true
        };
      })()
    `);
    assert.equal(map.quadCount, 2);
    assert.equal(map.innerText, 'Inner');
    assert.equal(map.innerClipped, false, 'adductor label is not clipped');
    assert.equal(map.innerOverlapsQuads, false, 'inner-thigh hotspot does not overlap either quad hotspot');
  });

  it('keeps the drawer close button hit-testable at tablet width', async () => {
    await page.send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer open at 768px' });
    const hit = await page.evaluate(`
      (() => {
        const b = document.querySelector('#drawer-close');
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          hitClose: !!(el && el.closest && el.closest('#drawer-close')),
          tag: el && el.tagName,
          animation: getComputedStyle(document.querySelector('#nav-drawer')).animationName
        };
      })()
    `);
    assert.equal(hit.hitClose, true, 'close button is the top hit target');
    assert.equal(hit.animation, 'drawerFade');
    await page.run('document.querySelector("#drawer-close").click();');
    await page.waitFor('document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer closes' });
    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
