/* End-to-end browser test: mobile-first navigation cleanup.
 *
 * Covers the compact single-row mobile app bar with hamburger drawer, the
 * four-destination + center Start bottom bar, clear page purpose headers,
 * collapsed secondary sections (Home sessions, Tracker tools/log, Plan tools,
 * Library filters), and the desktop horizontal top navigation.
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

describe('Mobile-first navigation cleanup: hamburger drawer, bottom bar, clear page headers and collapsed tools (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;

  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });

  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('shows one compact mobile app bar with a hamburger and the bottom tab bar', async () => {
    const chrome = await page.evaluate(`
      (() => {
        const rect = document.querySelector('.topbar').getBoundingClientRect();
        const bottom = document.querySelector('#bottom-nav');
        return {
          topbarHeight: rect.height,
          menuDisplay: getComputedStyle(document.querySelector('#menu-btn')).display,
          topNavDisplay: getComputedStyle(document.querySelector('#main-nav')).display,
          actionsDisplay: getComputedStyle(document.querySelector('.topbar-actions')).display,
          brandTagDisplay: getComputedStyle(document.querySelector('.brand-tag')).display,
          bottomDisplay: getComputedStyle(bottom).display,
          slots: Array.from(bottom.querySelectorAll('button')).map(b => b.dataset.view || 'fab'),
          labels: Array.from(bottom.querySelectorAll('.bottom-nav-btn span')).map(s => s.textContent.trim()),
          activeTabs: Array.from(bottom.querySelectorAll('.bottom-nav-btn.active')).map(b => b.dataset.view),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()
    `);
    assert.ok(chrome.topbarHeight <= 72, `top bar stays compact (got ${chrome.topbarHeight})`);
    assert.notEqual(chrome.menuDisplay, 'none');
    assert.equal(chrome.topNavDisplay, 'none');
    assert.equal(chrome.actionsDisplay, 'none');
    assert.equal(chrome.brandTagDisplay, 'none');
    assert.equal(chrome.bottomDisplay, 'grid');
    assert.deepEqual(chrome.slots, ['home', 'builder', 'fab', 'progress', 'library']);
    assert.deepEqual(chrome.labels, ['Home', 'Plan', 'Progress', 'Library']);
    assert.deepEqual(chrome.activeTabs, ['home']);
    assert.ok(chrome.scrollWidth <= chrome.innerWidth + 1, 'no horizontal page overflow on mobile');
  });

  it('opens and closes the hamburger drawer with clear page purposes and tool shortcuts', async () => {
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden") && !document.querySelector("#drawer-overlay").classList.contains("hidden")', { label: 'drawer open' });
    const drawer = await page.evaluate(`
      (() => ({
        expanded: document.querySelector('#menu-btn').getAttribute('aria-expanded'),
        bodyLocked: document.body.classList.contains('drawer-open'),
        active: Array.from(document.querySelectorAll('.drawer-link.active')).map(b => b.dataset.view),
        links: Array.from(document.querySelectorAll('.drawer-link')).map(b => ({
          view: b.dataset.view,
          title: b.querySelector('strong').textContent.trim(),
          desc: b.querySelector('.drawer-link-copy span').textContent.trim()
        })),
        tools: Array.from(document.querySelectorAll('.drawer-tool')).map(b => b.textContent.trim())
      }))()
    `);
    assert.equal(drawer.expanded, 'true');
    assert.equal(drawer.bodyLocked, true);
    assert.deepEqual(drawer.active, ['home']);
    assert.deepEqual(drawer.links.map(l => l.view), ['home', 'builder', 'tracker', 'progress', 'library', 'doctrine']);
    assert.deepEqual(drawer.links.map(l => l.title), ['Home', 'Plan', 'Train & Log', 'Progress', 'Library', 'Doctrine']);
    assert.ok(drawer.links.every(l => l.desc.length > 15), 'every page has a clear purpose description');
    assert.deepEqual(drawer.tools, ['Calculators', 'Settings', 'Install app']);

    /* Escape closes and returns focus to the menu trigger */
    await page.run('document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));');
    await page.waitFor('document.querySelector("#nav-drawer").classList.contains("hidden") && document.querySelector("#menu-btn").getAttribute("aria-expanded") === "false"', { label: 'drawer closed with Escape' });
    assert.equal(await page.evaluate('document.activeElement && document.activeElement.id'), 'menu-btn');
    assert.equal(await page.evaluate('document.body.classList.contains("drawer-open")'), false);

    /* Backdrop click closes */
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer reopen for overlay' });
    await page.run('document.querySelector("#drawer-overlay").click();');
    await page.waitFor('document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'overlay closes drawer' });

    /* Navigating from a drawer row changes view and closes the drawer */
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer reopen for Plan' });
    await page.run('document.querySelector(\'.drawer-link[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'drawer navigates to Plan' });
    await page.waitFor('document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer closes after navigation' });
    const afterNav = await page.evaluate(`
      (() => ({
        activeDrawer: document.querySelector('.drawer-link.active').dataset.view,
        activeBottom: document.querySelector('.bottom-nav-btn.active').dataset.view,
        activeTop: document.querySelector('#main-nav .nav-btn.active').dataset.view
      }))()
    `);
    assert.deepEqual(afterNav, { activeDrawer: 'builder', activeBottom: 'builder', activeTop: 'builder' });

    /* Tool shortcuts open the existing modal routes */
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer reopen for tools' });
    await page.run('document.querySelector("#drawer-calc").click();');
    await page.waitFor('!document.querySelector("#calc-modal").classList.contains("hidden") && document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer calculators opens calculator modal' });
    await page.run('document.querySelector("#calc-close").click();');
    await page.run('document.querySelector("#menu-btn").click();');
    await page.waitFor('!document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer reopen for settings' });
    await page.run('document.querySelector("#drawer-settings").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden") && document.querySelector("#nav-drawer").classList.contains("hidden")', { label: 'drawer settings opens settings modal' });
    await page.run('document.querySelector("#settings-cancel").click();');
  });

  it('gives every page a clear purpose header and keeps doctrine quote off Home', async () => {
    const expected = [
      ['builder', 'Plan', 'Training Plan', 'Build sessions'],
      ['tracker', 'Train & Log', 'Log Workout', 'Log what you actually ran'],
      ['progress', 'Progress', 'Training Data', 'strength trends'],
      ['library', 'Exercise Library', 'Exercise Catalog', 'Find exercises'],
      ['doctrine', 'Doctrine', 'Reference', 'FM 7-22 standards']
    ];
    for (const [view, title, eyebrow, purpose] of expected) {
      await page.run(`document.querySelector('#main-nav .nav-btn[data-view=${JSON.stringify(view)}]').click();`);
      await page.waitFor(readyFor(view), { label: `view ${view}` });
      const head = await page.evaluate(`
        (() => {
          const host = document.querySelector('section[data-view=${JSON.stringify(view)}] .page-head');
          return {
            title: host.querySelector('.page-title').textContent.trim(),
            eyebrow: host.querySelector('.page-eyebrow').textContent.trim(),
            purpose: host.querySelector('.page-sub').textContent.trim()
          };
        })()
      `);
      assert.equal(head.title, title, `${view} title`);
      assert.equal(head.eyebrow, eyebrow, `${view} eyebrow`);
      assert.ok(head.purpose.includes(purpose), `${view} purpose: ${head.purpose}`);
      assert.ok(head.purpose.length > 30, `${view} has a useful purpose sentence`);
    }
    assert.match(await page.evaluate('document.querySelector("#doctrine-quote").textContent'), /movement lethality/i);

    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home via bottom nav' });
    const home = await page.evaluate(`
      (() => ({
        hero: !!document.querySelector('.hero-dashboard'),
        stats: !!document.querySelector('#home-stats'),
        today: !!document.querySelector('#home-today'),
        quoteOnHome: !!document.querySelector('#home-today .doctrine-quote')
      }))()
    `);
    assert.deepEqual(home, { hero: false, stats: false, today: true, quoteOnHome: false });
  });

  it('puts the active Tracker session first and collapses Session tools and Training Log', async () => {
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'plan before tracker ordering check' });
    await page.run('document.querySelector(\'#main-nav .nav-btn[data-view="tracker"]\').click();');
    await page.waitFor(readyFor('tracker'), { label: 'tracker view' });
    await page.waitFor('document.querySelector("#tracker-active").textContent.length > 10', { label: 'active tracker session rendered' });
    const tracker = await page.evaluate(`
      (() => {
        const active = document.querySelector('#tracker-active');
        const setup = document.querySelector('#track-date').closest('.tracker-setup-card');
        const tools = document.querySelector('#tracker-tools-details');
        const log = document.querySelector('#tracker-log-details');
        const cols = getComputedStyle(document.querySelector('.tracker-setup-card .form-grid')).gridTemplateColumns.split(' ').filter(Boolean);
        return {
          activeBeforeTools: !!(active.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING),
          activeBeforeLog: !!(active.compareDocumentPosition(log) & Node.DOCUMENT_POSITION_FOLLOWING),
          toolsOpen: tools.open,
          logOpen: log.open,
          toolTabs: document.querySelectorAll('#tracker-tool-tabs').length,
          setupCols: cols.length,
          activeTop: active.getBoundingClientRect().top,
          setupBottom: setup.getBoundingClientRect().bottom
        };
      })()
    `);
    assert.equal(tracker.activeBeforeTools, true);
    assert.equal(tracker.activeBeforeLog, true);
    assert.equal(tracker.toolsOpen, false);
    assert.equal(tracker.logOpen, false);
    assert.equal(tracker.toolTabs, 1, 'Session tools are not duplicated');
    assert.equal(tracker.setupCols, 2, 'date and session share one compact row');
    assert.ok(tracker.activeTop - tracker.setupBottom < 60, 'active session follows setup closely');
    await page.run('document.querySelector("#tracker-tools-details summary").click();');
    await page.waitFor('document.querySelector("#tracker-tools-details").open === true', { label: 'session tools expand' });
  });

  it('collapses Library filters on mobile and shows the active filter count', async () => {
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="library"]\').click();');
    await page.waitFor(readyFor('library'), { label: 'library view' });
    const before = await page.evaluate(`
      (() => ({
        toggleDisplay: getComputedStyle(document.querySelector('#library-filter-toggle')).display,
        moreDisplay: getComputedStyle(document.querySelector('#library-more-filters')).display,
        expanded: document.querySelector('#library-filter-toggle').getAttribute('aria-expanded'),
        searchVisible: document.querySelector('#search-input').getBoundingClientRect().width > 80
      }))()
    `);
    assert.notEqual(before.toggleDisplay, 'none');
    assert.equal(before.moreDisplay, 'none');
    assert.equal(before.expanded, 'false');
    assert.equal(before.searchVisible, true);

    await page.run('document.querySelector("#library-filter-toggle").click();');
    await page.waitFor('getComputedStyle(document.querySelector("#library-more-filters")).display !== "none" && document.querySelector("#library-filter-toggle").getAttribute("aria-expanded") === "true"', { label: 'library filters expand' });
    await page.run(`
      const sel = document.querySelector('#filter-component');
      sel.value = 'muscular-strength';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#library-filter-count").textContent.trim() === "1"', { label: 'active filter count shown' });
    const result = await page.evaluate(`
      (() => ({
        cards: document.querySelectorAll('#exercise-grid .exercise-tile').length,
        count: document.querySelector('#lib-count').textContent,
        activeChip: !!document.querySelector('#component-chips .chip.active')
      }))()
    `);
    assert.ok(result.cards > 0 && result.cards <= 24);
    assert.match(result.count, /267/);
    assert.equal(result.activeChip, true);

    await page.run('document.querySelector("#library-filter-toggle").click();');
    await page.waitFor('getComputedStyle(document.querySelector("#library-more-filters")).display === "none"', { label: 'library filters collapse' });
    await page.run(`
      const sel = document.querySelector('#filter-component');
      sel.value = 'all';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    `);
    await page.waitFor('document.querySelector("#library-filter-count").textContent.trim() === ""', { label: 'filter count clears' });
  });

  it('keeps Home sessions and Plan tools as compact disclosures', async () => {
    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="home"]\').click();');
    await page.waitFor(readyFor('home'), { label: 'home for disclosures' });
    const homeSessions = await page.evaluate('({ open: document.querySelector("#home-sessions-details").open, items: document.querySelectorAll("#home-saved-sessions .list-item").length })');
    assert.equal(homeSessions.open, false);
    assert.ok(homeSessions.items > 0);
    await page.run('document.querySelector("#home-sessions-details summary").click();');
    await page.waitFor('document.querySelector("#home-sessions-details").open === true', { label: 'home sessions expand' });

    await page.run('document.querySelector(\'.bottom-nav-btn[data-view="builder"]\').click();');
    await page.waitFor(readyFor('builder'), { label: 'plan for tools disclosure' });
    const planTools = await page.evaluate('({ open: document.querySelector(".saved-tools").open, panelVisible: document.querySelector("#plan-export").checkVisibility() })');
    assert.equal(planTools.open, false);
    assert.equal(planTools.panelVisible, false);
    await page.run('document.querySelector(".saved-tools summary").click();');
    await page.waitFor('document.querySelector(".saved-tools").open === true && document.querySelector("#plan-export").checkVisibility() === true', { label: 'plan tools expand' });
  });

  it('restores the desktop horizontal top navigation and hides mobile controls on wide screens', async () => {
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await new Promise(r => setTimeout(r, 120));
    const desktop = await page.evaluate(`
      (() => ({
        menuDisplay: getComputedStyle(document.querySelector('#menu-btn')).display,
        navDisplay: getComputedStyle(document.querySelector('#main-nav')).display,
        actionsDisplay: getComputedStyle(document.querySelector('.topbar-actions')).display,
        bottomDisplay: getComputedStyle(document.querySelector('#bottom-nav')).display,
        topbarHeight: document.querySelector('.topbar').getBoundingClientRect().height,
        labels: Array.from(document.querySelectorAll('#main-nav .nav-btn')).map(b => b.textContent.trim()),
        active: Array.from(document.querySelectorAll('#main-nav .nav-btn.active')).map(b => b.dataset.view),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }))()
    `);
    assert.equal(desktop.menuDisplay, 'none');
    assert.notEqual(desktop.navDisplay, 'none');
    assert.notEqual(desktop.actionsDisplay, 'none');
    assert.equal(desktop.bottomDisplay, 'none');
    assert.ok(desktop.topbarHeight <= 72, `desktop top bar stays compact (got ${desktop.topbarHeight})`);
    assert.deepEqual(desktop.labels, ['Home', 'Plan', 'Train & Log', 'Progress', 'Library', 'Doctrine']);
    assert.deepEqual(desktop.active, ['builder']);
    assert.ok(desktop.scrollWidth <= desktop.innerWidth + 1, 'no horizontal page overflow on desktop');

    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
