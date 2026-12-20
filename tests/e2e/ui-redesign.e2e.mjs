/* End-to-end UI regression: redesigned information architecture + visual refresh wiring. */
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

describe('UI redesign: dashboard, library pagination, builder/tracker/settings tabs (browser E2E)', { skip: unavailable ? 'no Chromium-family browser found' : false }, () => {
  let browser, site, page;
  before(async () => {
    site = await serve(root);
    browser = await launch();
    page = new Page(browser.connection, browser.sessionId);
    await page.goto(`${site.origin}/index.html`, { ready: readyFor('home') });
    await page.run('localStorage.clear();');
    await page.goto(`${site.origin}/index.html#home`, { ready: readyFor('home') });
  });
  after(async () => {
    if (browser) browser.close();
    if (site) await site.close();
  });

  it('keeps Home focused on the Today dashboard and moves doctrine overview to Doctrine', async () => {
    const home = await page.evaluate(`
      (() => ({
        dashboard: !!document.querySelector('.dashboard-grid'),
        hero: !!document.querySelector('.hero-dashboard'),
        statsHost: !!document.querySelector('#home-stats'),
        today: !!document.querySelector('#home-today'),
        sessionsCollapsed: document.querySelector('#home-sessions-details').open === false,
        weekly: !!document.querySelector('#home-weekly'),
        coach: !!document.querySelector('#home-coach'),
        legacyDomains: !!document.querySelector('#home-domains')
      }))()
    `);
    assert.deepEqual(home, { dashboard: true, hero: false, statsHost: false, today: true, sessionsCollapsed: true, weekly: true, coach: true, legacyDomains: false });
    await page.run('document.querySelector(\'.nav-btn[data-view="doctrine"]\').click()');
    await page.waitFor(readyFor('doctrine'), { label: 'doctrine view' });
    const doctrine = await page.evaluate(`
      (() => ({
        quote: document.querySelector('#doctrine-quote').textContent,
        domains: document.querySelectorAll('#doctrine-domains .card').length,
        principles: document.querySelectorAll('#doctrine-principles .card').length,
        session: document.querySelector('#doctrine-session').textContent.length,
        duplicateElements: !!document.querySelector('#doctrine-session-overview') || !!document.querySelector('#doctrine-disclaimer')
      }))()
    `);
    assert.match(doctrine.quote, /movement lethality/i);
    assert.ok(doctrine.domains >= 6);
    assert.ok(doctrine.principles >= 3);
    assert.ok(doctrine.session > 50);
    assert.equal(doctrine.duplicateElements, false, 'doctrine duplicate overview and disclaimer are removed');
  });

  it('paginates the exercise library, resets on search, and opens the collapsible custom card', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="library"]\').click()');
    await page.waitFor(readyFor('library'), { label: 'library view' });
    let count = await page.evaluate('document.querySelectorAll("#exercise-grid .exercise-tile").length');
    assert.equal(count, 24, 'initial library page is capped at 24 cards');
    assert.equal(await page.evaluate('!!document.querySelector("#library-more button")'), true);
    await page.run('document.querySelector("#library-more button").click()');
    await page.waitFor('document.querySelectorAll("#exercise-grid .exercise-tile").length === 48', { label: 'second page loaded' });

    await page.run(`
      const s = document.querySelector("#search-input");
      s.value = "Goblet Squat"; s.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await page.waitFor('document.querySelectorAll("#exercise-grid .exercise-tile").length === 1', { label: 'search narrows results' });
    assert.equal(await page.evaluate('!!document.querySelector("#library-more button")'), false);

    await page.run('document.querySelector("#custom-exercises-card summary").click();');
    await page.waitFor('document.querySelector("#custom-exercises-card").open === true', { label: 'custom exercises details open' });
    assert.equal(await page.evaluate('!!document.querySelector("#cex-name")'), true);
  });

  it('switches Builder panels and routes new/view session actions back to My Sessions', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="builder"]\').click()');
    await page.waitFor(readyFor('builder'), { label: 'builder view' });
    assert.equal(await page.evaluate('document.querySelector("#builder-panel-sessions").classList.contains("active")'), true);
    for (const tab of ['programs', 'regiments', 'bodymap']) {
      await page.run(`document.querySelector('#builder-tabs [data-builder-tab="${tab}"]').click();`);
      await page.waitFor(`document.querySelector('#builder-panel-${tab}').classList.contains("active")`, { label: `builder panel ${tab}` });
      assert.equal(await page.evaluate(`document.querySelector('#builder-tabs [data-builder-tab="${tab}"]').getAttribute('aria-selected')`), 'true');
    }
    await page.run('document.querySelector("#new-session-btn").click();');
    await page.waitFor('document.querySelector("#builder-panel-sessions").classList.contains("active") && !document.querySelector("#session-editor").classList.contains("hidden")', { label: 'new session opens My Sessions editor' });
    await page.run('document.querySelector("#session-cancel").click();');
  });

  it('switches Tracker tool tabs and Settings tabs without errors', async () => {
    await page.run('document.querySelector(\'.nav-btn[data-view="tracker"]\').click()');
    await page.waitFor(readyFor('tracker'), { label: 'tracker view' });
    assert.equal(await page.evaluate('document.querySelector("[data-tracker-tool-panel=stopwatch]").classList.contains("active")'), true);
    assert.equal(await page.evaluate('document.querySelector("#tracker-tools-details").open'), false);
    assert.equal(await page.evaluate('document.querySelector("#tracker-log-details").open'), false);
    assert.equal(await page.evaluate('document.querySelector("#tracker-tools-card") === null && document.querySelectorAll("#tracker-tool-tabs").length === 1'), true, 'tools markup is not duplicated');
    await page.run('document.querySelector("#tracker-tool-tabs [data-tracker-tool=circuit]").click();');
    await page.waitFor('document.querySelector("[data-tracker-tool-panel=circuit]").classList.contains("active")', { label: 'circuit tool panel' });
    await page.run('document.querySelector("#tracker-tool-tabs [data-tracker-tool=freestyle]").click();');
    await page.waitFor('document.querySelector("[data-tracker-tool-panel=freestyle]").classList.contains("active")', { label: 'freestyle tool panel' });

    await page.run('document.querySelector("#settings-btn").click();');
    await page.waitFor('!document.querySelector("#settings-modal").classList.contains("hidden")', { label: 'settings open' });
    assert.equal(await page.evaluate('document.querySelector("[data-settings-panel=preferences]").classList.contains("active")'), true);
    await page.run('document.querySelector("#settings-tabs [data-settings-tab=backup]").click();');
    await page.waitFor('document.querySelector("[data-settings-panel=backup]").classList.contains("active")', { label: 'backup settings tab' });
    await page.run('document.querySelector("#settings-tabs [data-settings-tab=import]").click();');
    await page.waitFor('document.querySelector("[data-settings-panel=import]").classList.contains("active")', { label: 'import settings tab' });
    await page.run('document.querySelector("#settings-cancel").click();');

    assert.deepEqual(page.pageErrors, []);
    assert.deepEqual(page.consoleErrors, []);
  });
});
