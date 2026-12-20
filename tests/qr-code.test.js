"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const QR = require("../js/data/qr-code.js");

test("matrix returns a square boolean QR matrix with finder patterns", () => {
  const m = QR.matrix("https://example.com/#plan=abc", "L");
  assert.ok(m.length >= 21 && m.length <= 177);
  assert.equal(m.length % 4, 1, "QR module count is 4*version+17");
  for (const row of m) {
    assert.equal(row.length, m.length);
    assert.ok(row.every((v) => typeof v === "boolean"));
  }
  /* Top-left finder pattern 7x7: border dark, inner ring light, center dark. */
  for (let i = 0; i < 7; i++) {
    assert.equal(m[0][i], true);
    assert.equal(m[6][i], true);
    assert.equal(m[i][0], true);
    assert.equal(m[i][6], true);
  }
  assert.equal(m[1][1], false);
  assert.equal(m[3][3], true);
});

test("matrix scales with payload size and handles unicode text", () => {
  const small = QR.matrix("a", "L");
  const big = QR.matrix("x".repeat(200), "L");
  assert.ok(big.length > small.length);
  const uni = QR.matrix("Séance — 5×5", "M");
  assert.ok(uni.length >= 21);
});

test("svg is a self-contained labelled SVG with a quiet zone", () => {
  const svg = QR.svg("hello", { scale: 2, quiet: 4, label: "Plan QR" });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /aria-label="Plan QR"/);
  assert.match(svg, /fill="#ffffff"/);
  assert.match(svg, /<path d="M/);
  const modules = QR.matrix("hello", "L").length;
  const dim = (modules + 8) * 2;
  assert.match(svg, new RegExp('width="' + dim + '" height="' + dim + '"'));
});
