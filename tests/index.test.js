import test from "node:test";
import assert from "node:assert/strict";
import {
  bestTextColor, contrastRatio, generatePalette, getContrastReport,
  parseColor, relativeLuminance, toCssVariables, toDesignTokens, toHex, toHsl,
} from "../src/index.js";

test("parseColor reads short and long hex values, including alpha", () => {
  assert.deepEqual(parseColor("#abc"), { r: 170, g: 187, b: 204, a: 1 });
  assert.deepEqual(parseColor("#11223380"), { r: 17, g: 34, b: 51, a: 128 / 255 });
  assert.equal(toHex("#abc"), "#aabbcc");
});

test("parseColor supports RGB, percentages, HSL, and named colors", () => {
  assert.deepEqual(parseColor("rgb(255, 0, 128)"), { r: 255, g: 0, b: 128, a: 1 });
  const percent = parseColor("rgb(100% 0% 50% / 50%)");
  assert.equal(percent.r, 255);
  assert.equal(percent.g, 0);
  assert.ok(Math.abs(percent.b - 127.5) < 1e-8);
  assert.equal(percent.a, 0.5);
  assert.equal(toHex("hsl(0, 100%, 50%)"), "#ff0000");
  assert.equal(toHex("rebeccapurple"), "#663399");
});

test("parseColor rejects unsupported values and out-of-range channels", () => {
  assert.throws(() => parseColor("not-a-color"), /Unsupported color format/);
  assert.throws(() => parseColor("#12"), /Unsupported color format/);
  assert.throws(() => parseColor("rgb(300, 0, 0)"), /between 0 and 255/);
  assert.throws(() => parseColor("hsl(0, 110%, 50%)"), /between 0% and 100%/);
});

test("toHsl round-trips basic primary colors", () => {
  assert.deepEqual(toHsl("#ff0000"), { h: 0, s: 100, l: 50, a: 1 });
  assert.deepEqual(toHsl("#00ff00"), { h: 120, s: 100, l: 50, a: 1 });
  assert.deepEqual(toHsl("#0000ff"), { h: 240, s: 100, l: 50, a: 1 });
});

test("WCAG luminance and contrast match known black/white values", () => {
  assert.equal(relativeLuminance("#000000"), 0);
  assert.equal(relativeLuminance("#ffffff"), 1);
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.throws(() => contrastRatio("#00000080", "#ffffff"), /opaque colors/);
});

test("getContrastReport applies AA and AAA thresholds", () => {
  const blackWhite = getContrastReport("black", "white");
  assert.equal(blackWhite.ratio, 21);
  assert.equal(blackWhite.level, "AAA");
  assert.equal(blackWhite.aaaNormal, true);
  const grayWhite = getContrastReport("#777777", "#ffffff");
  assert.equal(grayWhite.aaNormal, false);
  assert.equal(grayWhite.aaLarge, true);
});

test("bestTextColor selects the stronger foreground candidate", () => {
  assert.deepEqual(bestTextColor("#ffffff"), { color: "#111111", ratio: 18.88 });
  assert.equal(bestTextColor("#000000").color, "#ffffff");
});

test("generatePalette creates named tones from a base color", () => {
  const palette = generatePalette("#3366cc");
  assert.equal(Object.keys(palette).length, 10);
  assert.equal(palette[500], "#3b6cce");
  assert.ok(Object.values(palette).every((color) => /^#[0-9a-f]{6}$/.test(color)));
  assert.throws(() => generatePalette("#3366cc", { steps: [100], lightness: [120] }), /between 0 and 100/);
});

test("CSS variables and design-token exports are stable", () => {
  const palette = { 50: "#ffffff", 500: "#3366cc" };
  assert.equal(toCssVariables("Brand Blue", palette), ":root {\n  --brand-blue-50: #ffffff;\n  --brand-blue-500: #3366cc;\n}");
  assert.deepEqual(toDesignTokens(palette), {
    color: {
      50: { $type: "color", $value: "#ffffff" },
      500: { $type: "color", $value: "#3366cc" },
    },
  });
});
