"use strict";
/* Unit tests for the PWA shell (manifest.webmanifest, sw.js, icons).
 *
 * There is no build step, so a stale service-worker precache list or a cache
 * version that disagrees with index.html would only fail in the field — after
 * deployment. These checks keep the shipped files honest with the repository.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));

function indexVersion() {
  const versions = [...new Set((html.match(/\?v=battle-rhythm-(\d+)/g) || []).map((t) => t.replace(/\D+/g, "")))];
  assert.equal(versions.length, 1, "index.html tags must be uniform before checking the SW");
  return versions[0];
}

function swVersion() {
  const match = sw.match(/var\s+CACHE_VERSION\s*=\s*"battle-rhythm-(\d+)"/);
  assert.ok(match, "sw.js must declare CACHE_VERSION = \"battle-rhythm-N\"");
  return match[1];
}

function precacheEntries() {
  const match = sw.match(/var\s+PRECACHE\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, "sw.js must declare a PRECACHE array");
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function localIndexRefs() {
  const refs = [];
  for (const tag of html.match(/<(?:script|link)\b[^>]*>/gi) || []) {
    const attr = /^<script\b/i.test(tag) ? /\ssrc\s*=\s*"([^"]*)"/i : /\shref\s*=\s*"([^"]*)"/i;
    const match = tag.match(attr);
    if (!match || !match[1]) continue;
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(match[1])) continue;
    refs.push(match[1]);
  }
  return refs;
}

test("service worker cache version matches index.html's cache-buster", () => {
  assert.equal(swVersion(), indexVersion());
  assert.ok(sw.includes('var CACHE_NAME = "br-shell-" + CACHE_VERSION;'), "old caches are keyed by the same version");
});

test("every local script/link in index.html is precached", () => {
  const precache = new Set(precacheEntries());
  const missing = localIndexRefs().filter((ref) => !precache.has(ref));
  assert.deepEqual(missing, [], "index.html references missing from sw.js PRECACHE");
});

test("every precache entry exists in the repository", () => {
  const missing = [];
  for (const entry of precacheEntries()) {
    if (entry === "./") continue;
    const file = path.join(ROOT, entry.split("?")[0]);
    if (!fs.existsSync(file)) missing.push(entry);
  }
  assert.deepEqual(missing, []);
  assert.ok(precacheEntries().includes("index.html"), "navigation fallback needs index.html");
});

test("service worker installs, activates, cleans old caches and skips waiting on request", () => {
  assert.match(sw, /addEventListener\("install"/);
  assert.match(sw, /cache\.addAll\(PRECACHE\)/);
  assert.match(sw, /addEventListener\("activate"/);
  assert.match(sw, /caches\.keys\(\)/);
  assert.match(sw, /caches\.delete\(key\)/);
  assert.match(sw, /SKIP_WAITING/);
  assert.match(sw, /self\.skipWaiting\(\)/);
  assert.match(sw, /request\.mode === "navigate"/, "navigations fall back to the cached shell");
});

test("manifest is valid, installable and every icon exists at the declared size", () => {
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.theme_color, "#0B0C0F");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));

  for (const icon of manifest.icons) {
    const file = path.join(ROOT, icon.src);
    assert.ok(fs.existsSync(file), `missing manifest icon: ${icon.src}`);
    const bytes = fs.readFileSync(file);
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    const [expectedW, expectedH] = icon.sizes.split("x").map(Number);
    assert.equal(width, expectedW, `${icon.src} width`);
    assert.equal(height, expectedH, `${icon.src} height`);
  }
});
