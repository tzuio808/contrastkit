const NAMED_COLORS = new Map([
  ["black", "#000000"], ["white", "#ffffff"], ["red", "#ff0000"],
  ["green", "#008000"], ["blue", "#0000ff"], ["yellow", "#ffff00"],
  ["cyan", "#00ffff"], ["aqua", "#00ffff"], ["magenta", "#ff00ff"],
  ["fuchsia", "#ff00ff"], ["gray", "#808080"], ["grey", "#808080"],
  ["silver", "#c0c0c0"], ["maroon", "#800000"], ["olive", "#808000"],
  ["lime", "#00ff00"], ["teal", "#008080"], ["navy", "#000080"],
  ["purple", "#800080"], ["rebeccapurple", "#663399"], ["orange", "#ffa500"],
  ["pink", "#ffc0cb"], ["hotpink", "#ff69b4"], ["coral", "#ff7f50"],
  ["tomato", "#ff6347"], ["gold", "#ffd700"], ["indigo", "#4b0082"],
  ["crimson", "#dc143c"], ["transparent", "#00000000"],
]);
const round = (n, places = 2) => Number(n.toFixed(places));

function parseAlpha(value) {
  const text = String(value).trim();
  const result = text.endsWith("%") ? Number.parseFloat(text) / 100 : Number.parseFloat(text);
  if (!Number.isFinite(result) || result < 0 || result > 1) throw new TypeError("Color alpha must be between 0 and 1 (or 0% and 100%)");
  return result;
}
function parseRgbChannel(value) {
  const text = String(value).trim();
  const result = text.endsWith("%") ? Number.parseFloat(text) * 255 / 100 : Number.parseFloat(text);
  if (!Number.isFinite(result) || result < 0 || result > 255) throw new TypeError("RGB channels must be between 0 and 255 (or 0% and 100%)");
  return result;
}
function parseHue(value) {
  const text = String(value).trim().toLowerCase();
  let hue = Number.parseFloat(text);
  if (text.endsWith("turn")) hue *= 360;
  else if (text.endsWith("rad")) hue *= 180 / Math.PI;
  else if (text.endsWith("grad")) hue *= 0.9;
  if (!Number.isFinite(hue)) throw new TypeError("HSL hue must be a finite number");
  return ((hue % 360) + 360) % 360;
}
function parsePercentage(value, label) {
  const text = String(value).trim();
  if (!text.endsWith("%")) throw new TypeError(label + " must be a percentage");
  const number = Number.parseFloat(text);
  if (!Number.isFinite(number) || number < 0 || number > 100) throw new TypeError(label + " must be between 0% and 100%");
  return number / 100;
}
function hslToRgb(h, s, l) {
  const hue = (((h % 360) + 360) % 360) / 360;
  if (s === 0) return { r: l * 255, g: l * 255, b: l * 255 };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return { r: channel(hue + 1 / 3) * 255, g: channel(hue) * 255, b: channel(hue - 1 / 3) * 255 };
}

/** Parse supported hex, RGB(A), HSL(A), named CSS colors, or RGB objects. */
export function parseColor(input) {
  if (input && typeof input === "object") {
    const { r, g, b, a = 1 } = input;
    for (const [key, value] of Object.entries({ r, g, b })) {
      if (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 255) throw new TypeError(key.toUpperCase() + " channel must be between 0 and 255");
    }
    const alpha = Number(a);
    if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new TypeError("Alpha must be between 0 and 1");
    return { r: Number(r), g: Number(g), b: Number(b), a: alpha };
  }
  if (typeof input !== "string") throw new TypeError("Color must be a CSS color string or RGB object");
  let value = input.trim().toLowerCase();
  if (!value) throw new TypeError("Color cannot be empty");
  value = NAMED_COLORS.get(value) ?? value;
  const hex = value.match(/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) digits = [...digits].map((c) => c + c).join("");
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16),
      a: digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1,
    };
  }
  const match = value.match(/^(rgba?|hsla?)\((.*)\)$/i);
  if (!match) throw new TypeError("Unsupported color format: " + input);
  const [, name, body] = match;
  const parts = body.replace(/\s*\/\s*/, ",").split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) throw new TypeError("Color function must contain three channels and an optional alpha");
  const a = parts.length === 4 ? parseAlpha(parts[3]) : 1;
  if (name.startsWith("hsl")) {
    return { ...hslToRgb(parseHue(parts[0]), parsePercentage(parts[1], "HSL saturation"), parsePercentage(parts[2], "HSL lightness")), a };
  }
  return { r: parseRgbChannel(parts[0]), g: parseRgbChannel(parts[1]), b: parseRgbChannel(parts[2]), a };
}

/** Convert a supported color to #rrggbb or #rrggbbaa. */
export function toHex(color) {
  const { r, g, b, a } = parseColor(color);
  const byte = (value) => Math.round(value).toString(16).padStart(2, "0");
  return "#" + byte(r) + byte(g) + byte(b) + (a < 1 ? byte(a * 255) : "");
}

/** Convert a color to HSL channels. */
export function toHsl(color) {
  const { r, g, b, a } = parseColor(color);
  const red = r / 255, green = g / 255, blue = b / 255;
  const max = Math.max(red, green, blue), min = Math.min(red, green, blue);
  const delta = max - min;
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === red) h = 60 * (((green - blue) / delta) % 6);
    else if (max === green) h = 60 * ((blue - red) / delta + 2);
    else h = 60 * ((red - green) / delta + 4);
  }
  return { h: round((h + 360) % 360), s: round(s * 100), l: round(l * 100), a };
}

/** Calculate WCAG relative luminance for an opaque sRGB color. */
export function relativeLuminance(color) {
  const { r, g, b, a } = parseColor(color);
  if (a !== 1) throw new TypeError("WCAG contrast calculations require opaque colors; composite transparent colors first");
  const linear = (channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Calculate the WCAG contrast ratio between foreground and background. */
export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground), b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Return WCAG 2.x AA/AAA results for a foreground/background pair. */
export function getContrastReport(foreground, background) {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio: round(ratio),
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    level: ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail",
  };
}

/** Choose the highest-contrast text candidate for a background. */
export function bestTextColor(background, candidates = ["#111111", "#ffffff"]) {
  if (!Array.isArray(candidates) || candidates.length === 0) throw new TypeError("candidates must be a non-empty array");
  return candidates.map((color) => ({ color: toHex(color), ratio: contrastRatio(color, background) }))
    .sort((a, b) => b.ratio - a.ratio)
    .map((item) => ({ ...item, ratio: round(item.ratio) }))[0];
}

/** Generate a tonal palette from a base color. */
export function generatePalette(baseColor, options = {}) {
  const { h, s, a } = toHsl(baseColor);
  if (a !== 1) throw new TypeError("Palette generation requires an opaque base color");
  const steps = options.steps ?? [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  const lightness = options.lightness ?? [97, 94, 86, 76, 64, 52, 43, 34, 25, 16];
  if (!Array.isArray(steps) || !Array.isArray(lightness) || steps.length === 0 || steps.length !== lightness.length) {
    throw new TypeError("steps and lightness must be non-empty arrays of equal length");
  }
  const palette = {};
  steps.forEach((step, index) => {
    const tone = Number(lightness[index]);
    if (!Number.isFinite(Number(step)) || !Number.isFinite(tone) || tone < 0 || tone > 100) throw new TypeError("Palette lightness values must be between 0 and 100");
    palette[String(step)] = toHex(hslToRgb(h, s / 100, tone / 100));
  });
  return palette;
}

/** Export a palette as CSS custom properties. */
export function toCssVariables(name, palette) {
  const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new TypeError("Palette name must contain at least one letter or number");
  if (!palette || typeof palette !== "object" || Array.isArray(palette) || Object.keys(palette).length === 0) throw new TypeError("palette must be a non-empty object");
  const lines = Object.entries(palette).map(([key, value]) => "  --" + slug + "-" + key + ": " + toHex(value) + ";");
  return ":root {\n" + lines.join("\n") + "\n}";
}

/** Export a palette as portable design tokens. */
export function toDesignTokens(palette, group = "color") {
  if (!palette || typeof palette !== "object" || Array.isArray(palette) || Object.keys(palette).length === 0) throw new TypeError("palette must be a non-empty object");
  const slug = String(group).trim();
  if (!slug) throw new TypeError("Token group cannot be empty");
  return {
    [slug]: Object.fromEntries(Object.entries(palette).map(([key, value]) => [key, { $type: "color", $value: toHex(value) }])),
  };
}
