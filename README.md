# ContrastKit

**Make color work for everyone.**

ContrastKit is a zero-runtime-dependency JavaScript toolkit for checking WCAG color contrast, exploring tonal palettes, and exporting design tokens. It includes a local browser demo for designers and developers.

## Features

- Parse common hex, RGB(A), HSL(A), and a documented set of named CSS colors.
- Convert colors to canonical hex and HSL values.
- Calculate WCAG relative luminance and contrast ratios for opaque colors.
- Report WCAG 2.x AA and AAA thresholds for normal and large text.
- Find the strongest foreground choice from a candidate set.
- Generate a configurable tonal palette from a base color.
- Export palettes as CSS custom properties or JSON design tokens.
- No runtime dependencies, credentials, accounts, analytics, tracking, or external API calls.

## Quick start

Node.js 18+ is required for the test suite. In a browser project, import the module directly:

```js
import { contrastRatio, getContrastReport, bestTextColor } from "./src/index.js";

const report = getContrastReport("#20242b", "#f2f0e9");
console.log(`${report.ratio}:1`, report.level);

const suggestion = bestTextColor("#f2f0e9");
console.log(`Try ${suggestion.color} (${suggestion.ratio.toFixed(2)}:1)`);
```

## API

### `parseColor(input)`

Parse a supported CSS color string or an RGB object `{ r, g, b, a? }` into `{ r, g, b, a }`. Channels are represented as 0–255 numbers and alpha as 0–1.

Supported string formats:

- Hex: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`
- RGB: `rgb(255, 0, 0)`, `rgba(255, 0, 0, 0.5)`, `rgb(100% 0% 0% / 50%)`
- HSL: `hsl(0, 100%, 50%)`, `hsla(120, 100%, 50%, 0.7)`
- Common named colors: black, white, red, green, blue, yellow, cyan, magenta, gray, silver, maroon, olive, lime, teal, navy, purple, rebeccapurple, orange, pink, hotpink, coral, tomato, gold, indigo, crimson, and transparent.

This is not a full CSS Color 4 parser. System colors, `color()`, `lab()`, `lch()`, `oklab()`, and arbitrary browser-specific named colors are not supported.

### `toHex(color)` and `toHsl(color)`

Convert a supported color into a canonical hex value or an HSL object `{ h, s, l, a }`.

### `relativeLuminance(color)`

Return WCAG relative luminance between 0 and 1. Transparent colors are rejected instead of silently assuming a background.

### `contrastRatio(foreground, background)`

Return the WCAG contrast ratio between 1 and 21. Both colors must be opaque. Composite transparent colors against their actual background before evaluating contrast.

### `getContrastReport(foreground, background)`

Return `{ ratio, aaNormal, aaLarge, aaaNormal, aaaLarge, level }`. The thresholds are 4.5:1 for AA normal text, 3:1 for AA large text, 7:1 for AAA normal text, and 4.5:1 for AAA large text.

### `bestTextColor(background, candidates?)`

Return the candidate with the highest contrast ratio. Defaults to `#111111` and `#ffffff`.

### `generatePalette(baseColor, options?)`

Generate a tonal palette from the base color. Optional `steps` and `lightness` arrays must have the same non-zero length. Defaults are ten steps (50–900) and a curated HSL lightness scale. This is a tonal generator, not a guarantee that every swatch meets a particular contrast threshold.

### `toCssVariables(name, palette)`

Export CSS custom properties in a `:root` block.

### `toDesignTokens(palette, group?)`

Export a JSON object using `$type: "color"` and `$value` entries.

## Run the demo locally

No install step is needed:

```bash
npm run serve
```

Open `http://127.0.0.1:4174`. The demo includes editable color pickers, a preview, WCAG results, a foreground suggestion, a palette generator, and CSS/JSON export.

The demo uses only locally served project files. It does not send color values to a server. Copy-to-clipboard works where the browser permits the Clipboard API (usually on localhost or HTTPS).

## Tests

```bash
npm test
npm run check
```

The test suite uses Node's built-in test runner and has no third-party test dependencies.

## Important accessibility note

Contrast is one part of accessibility, not a complete audit. It does not assess focus visibility, semantic structure, meaningful alternative text, keyboard behavior, color-only communication, or all use cases in a finished interface. ContrastKit implements the WCAG 2.x contrast formula for opaque sRGB colors; verify critical designs against the current applicable accessibility standard and real UI context.

## Contributing and security

See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

## License

MIT. See [LICENSE](./LICENSE).
