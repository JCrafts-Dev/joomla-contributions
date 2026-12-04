// Builds the Open Graph cards (1200x630) per language: yellow panel with the
// logo wave, word mark, two lines from og_image in src/_data/i18n.yml, domain.
// Usage: npm run og (needs rsvg-convert, Debian package librsvg2-bin).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { load as loadYaml } from "js-yaml";

const raw = readFileSync("src/_includes/svg/logo-band.svg", "utf8");
const wave = raw.match(/<path fill="#172533"[^>]*\/>/)[0];
const mark = raw.match(/<g style="fill:var\(--li\)"[\s\S]*?<\/g>/)[0].replaceAll("var(--li)", "#172533");
const i18n = loadYaml(readFileSync("src/_data/i18n.yml", "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = "DejaVu Sans, sans-serif";

mkdirSync(".cache", { recursive: true });
mkdirSync("src/assets/og", { recursive: true });
for (const lang of ["de", "en"]) {
  const [l1, l2] = i18n[lang].og_image;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect width="420" height="630" fill="#f6cb2c"/>
  <svg x="40" y="165" width="340" height="300" viewBox="112 508 146 202">${wave}</svg>
  <svg x="490" y="120" width="560" height="140" viewBox="258 540 582 140" preserveAspectRatio="xMinYMid meet">${mark}</svg>
  <text font-family="${font}" font-size="40" font-weight="700" fill="#1b1f22"><tspan x="500" y="350">${esc(l1)}</tspan><tspan x="500" y="402">${esc(l2)}</tspan></text>
  <text x="500" y="520" font-family="${font}" font-size="26" fill="#5b6570">contribute.jcrafts.dev</text>
</svg>`;
  writeFileSync(`.cache/og-${lang}.svg`, svg);
  execFileSync("rsvg-convert", ["-w", "1200", "-h", "630", "-o", `src/assets/og/og-${lang}.png`, `.cache/og-${lang}.svg`]);
  console.log(`src/assets/og/og-${lang}.png`);
}
