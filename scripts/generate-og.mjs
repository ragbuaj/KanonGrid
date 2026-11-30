// Membuat gambar Open Graph (1200x630 PNG) untuk preview link di WhatsApp, LinkedIn, X, Slack, dll.
// Jalankan: npm run og  →  menulis public/og-image.png (hasilnya di-commit, CI tidak perlu menjalankan ini).
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200;
const H = 630;

const C = {
  bg: '#141413',
  grid: '#232321',
  text: '#ecebe6',
  text2: '#b0afa8',
  text3: '#85847e',
  tile: '#1d1d1b',
  tileBorder: '#34332f',
  accentBg: '#0b3a2f',
  accentBorder: '#1d9e75',
  accentText: '#9fe1cb',
};

const SANS = "Inter, 'Segoe UI', Arial, sans-serif";
const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";

// Pola grid tipis di latar (merujuk ke nama "Grid").
let gridLines = '';
for (let x = 0; x <= W; x += 48) gridLines += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" />`;
for (let y = 0; y <= H; y += 48) gridLines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" />`;

// Petak kode modul di kanan; sebagian "tercentang" untuk menggambarkan checklist.
const codes = ['AN', 'AZ', 'SE', 'AP', 'RL', 'DB', 'CA', 'SC', 'RE', 'MQ', 'BJ', 'OB', 'FS', 'SR', 'PY', 'NT'];
const done = new Set(['AN', 'AZ', 'SE', 'DB', 'CA', 'RE', 'OB']);
const TILE = 58;
const GAP = 14;
const gridW = TILE * 4 + GAP * 3;
const gx = W - 80 - gridW;
const gy = 150;
let tiles = '';
codes.forEach((code, i) => {
  const x = gx + (i % 4) * (TILE + GAP);
  const y = gy + Math.floor(i / 4) * (TILE + GAP);
  const on = done.has(code);
  tiles += `
    <rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="12"
      fill="${on ? C.accentBg : C.tile}" stroke="${on ? C.accentBorder : C.tileBorder}" stroke-width="1.5" />
    <text x="${x + TILE / 2}" y="${y + TILE / 2 + 7}" text-anchor="middle"
      font-family="${MONO}" font-size="19" font-weight="700" fill="${on ? C.accentText : C.text2}">${code}</text>`;
  if (on) {
    tiles += `
    <circle cx="${x + TILE - 6}" cy="${y + 6}" r="9" fill="${C.accentBorder}" />
    <path d="M${x + TILE - 10} ${y + 6} l3 3 l5 -6" fill="none" stroke="${C.bg}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />`;
  }
});

// Pill statistik di bawah headline.
let px = 80;
let pills = '';
for (const [value, label] of [
  ['19', 'modules'],
  ['146', 'best practices'],
  ['31', 'diagrams'],
  ['ID', '· EN'],
]) {
  const w = 50 + (value.length + label.length) * 9.4;
  pills += `
    <rect x="${px}" y="486" width="${w}" height="44" rx="22" fill="${C.tile}" stroke="${C.tileBorder}" stroke-width="1.5" />
    <text x="${px + 18}" y="515" font-family="${SANS}" font-size="20" fill="${C.text2}"><tspan font-weight="700" fill="${C.text}">${value}</tspan> ${label}</text>`;
  px += w + 12;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="fade" cx="0.25" cy="0.45" r="0.8">
      <stop offset="0" stop-color="${C.bg}" stop-opacity="0.95" />
      <stop offset="0.7" stop-color="${C.bg}" stop-opacity="0.55" />
      <stop offset="1" stop-color="${C.bg}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}" />
  <g stroke="${C.grid}" stroke-width="1">${gridLines}</g>
  <rect width="${W}" height="${H}" fill="url(#fade)" />

  <rect x="80" y="76" width="64" height="64" rx="16" fill="${C.accentBg}" stroke="${C.accentBorder}" stroke-width="1.5" />
  <text x="112" y="118" text-anchor="middle" font-family="${MONO}" font-size="26" font-weight="700" fill="${C.accentText}">KG</text>
  <text x="164" y="121" font-family="${SANS}" font-size="40" font-weight="700" fill="${C.text}">KanonGrid</text>

  <text font-family="${SANS}" font-size="50" font-weight="700" fill="${C.text}" letter-spacing="-1">
    <tspan x="80" y="250">System design</tspan>
    <tspan x="80" y="312">best practices,</tspan>
    <tspan x="80" y="374" fill="${C.accentText}">ready to check off.</tspan>
  </text>
  <text font-family="${SANS}" font-size="23" fill="${C.text2}">
    <tspan x="80" y="422">Katalog best practice system design,</tspan>
    <tspan x="80" y="454">lengkap dengan diagram dan checklist.</tspan>
  </text>

  ${pills}
  ${tiles}

  <rect x="${gx}" y="${gy + 4 * (TILE + GAP)}" width="${gridW}" height="10" rx="5" fill="${C.tile}" />
  <rect x="${gx}" y="${gy + 4 * (TILE + GAP)}" width="${Math.round(gridW * 0.44)}" height="10" rx="5" fill="${C.accentBorder}" />

  <text x="80" y="584" font-family="${MONO}" font-size="21" fill="${C.text3}">ragbuaj.github.io/KanonGrid</text>
  <rect x="0" y="${H - 8}" width="${W}" height="8" fill="${C.accentBorder}" />
</svg>`;

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: W },
  font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' },
}).render().asPng();

const out = resolve(root, 'public/og-image.png');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`og-image.png ditulis (${(png.length / 1024).toFixed(0)} KB) → ${out}`);
