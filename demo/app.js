import {
  bestTextColor, generatePalette, getContrastReport,
  toCssVariables, toDesignTokens, toHex,
} from "../src/index.js";

const $ = (selector) => document.querySelector(selector);
const fg = $("#foreground");
const bg = $("#background");
const fgHex = $("#foreground-hex");
const bgHex = $("#background-hex");
const paletteRoot = $("#palette");
let palette = {};
let suggestion = null;

function setColor(picker, field, value) {
  const hex = toHex(value).slice(0, 7);
  picker.value = hex;
  field.value = hex;
}

function status(id, pass) {
  const node = $(id);
  node.classList.toggle("is-pass", pass);
  node.classList.toggle("is-fail", !pass);
  node.querySelector("b").textContent = pass ? "PASS" : "FAIL";
}

function refresh() {
  const report = getContrastReport(fg.value, bg.value);
  const a = fg.value.toUpperCase();
  const b = bg.value.toUpperCase();
  $("#preview").style.setProperty("--foreground", fg.value);
  $("#preview").style.setProperty("--background", bg.value);
  $("#preview-colors").textContent = a + " ON " + b;
  $("#ratio").textContent = report.ratio.toFixed(2);
  $("#result-message").textContent = report.level === "Fail" ? "This pairing needs more contrast." : report.level + " contrast achieved.";
  status("#aa-normal", report.aaNormal);
  status("#aa-large", report.aaLarge);
  status("#aaa-normal", report.aaaNormal);
  status("#aaa-large", report.aaaLarge);
  suggestion = bestTextColor(bg.value);
  $("#recommendation-text").textContent = suggestion.color.toUpperCase() + " gives the strongest contrast on this background (" + suggestion.ratio.toFixed(2) + ":1).";
  $("#apply-suggestion").disabled = suggestion.color.toLowerCase() === fg.value.toLowerCase();
  setColor(fg, fgHex, fg.value);
  setColor(bg, bgHex, bg.value);
}

function renderPalette() {
  palette = generatePalette(bg.value);
  paletteRoot.replaceChildren();
  for (const [step, color] of Object.entries(palette)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.style.setProperty("--swatch", color);
    button.setAttribute("aria-label", "Copy tone " + step + ", " + color);
    const chip = document.createElement("span");
    chip.className = "swatch-chip";
    const label = document.createElement("span");
    label.className = "swatch-label";
    label.textContent = step;
    const hex = document.createElement("span");
    hex.className = "swatch-hex";
    hex.textContent = color.toUpperCase();
    button.append(chip, label, hex);
    button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(color.toUpperCase()); } catch {}
      hex.textContent = "COPIED";
      window.setTimeout(() => { hex.textContent = color.toUpperCase(); }, 900);
    });
    paletteRoot.append(button);
  }
  updateTokenPreview();
}

function updateTokenPreview() {
  const name = $("#palette-name").value.trim() || "brand";
  const first = Object.keys(palette)[0];
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  $("#token-preview").textContent = first ? "--" + slug + "-" + first + ": " + palette[first] + ";" : "Generate a palette first";
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

fg.addEventListener("input", refresh);
bg.addEventListener("input", () => { refresh(); renderPalette(); });

fgHex.addEventListener("change", () => {
  try { setColor(fg, fgHex, fgHex.value); refresh(); }
  catch { fgHex.value = fg.value; }
});
bgHex.addEventListener("change", () => {
  try { setColor(bg, bgHex, bgHex.value); refresh(); renderPalette(); }
  catch { bgHex.value = bg.value; }
});

$("#swap").addEventListener("click", () => {
  const previous = fg.value;
  setColor(fg, fgHex, bg.value);
  setColor(bg, bgHex, previous);
  refresh();
  renderPalette();
});

$("#apply-suggestion").addEventListener("click", () => {
  if (!suggestion) return;
  setColor(fg, fgHex, suggestion.color);
  refresh();
});

$("#regenerate").addEventListener("click", renderPalette);
$("#palette-name").addEventListener("input", updateTokenPreview);
$("#copy-css").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(toCssVariables($("#palette-name").value || "brand", palette)); } catch {}
  $("#copy-css").textContent = "Copied ✓";
  window.setTimeout(() => { $("#copy-css").textContent = "Copy CSS"; }, 1200);
});
$("#download-json").addEventListener("click", () => {
  const name = $("#palette-name").value.trim() || "brand";
  const json = JSON.stringify(toDesignTokens(palette, name), null, 2);
  download(name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-tokens.json", json, "application/json");
});

refresh();
renderPalette();
