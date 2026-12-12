// Generates the app icon, Android adaptive icon layers, splash image and favicon
// from a single vector emblem (eight-pointed star + open book). No text, no
// Arabic letters: the artwork is purely geometric.
//
// Usage: node scripts/generate-app-icons.mjs
// Needs Playwright with Chromium (pre-installed in the cloud workspace; locally:
// `npx playwright install chromium`). Playwright is intentionally not a project
// dependency: this script only runs when the artwork changes.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// createRequire so a globally installed Playwright (NODE_PATH) is found too.
const { chromium } = createRequire(import.meta.url)('playwright');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const BRAND = {
  green: '#14532D',
  greenDark: '#0B2E1A',
  gold: '#D4A537',
  cream: '#F7F1E3',
  splashLight: '#F7F1E3',
  splashDark: '#0B2E1A',
};

// Emblem drawn in a 1024×1024 box, centred on (512, 512).
// `mono` draws a single-colour silhouette (Android themed icon).
function emblem({ mono = false } = {}) {
  const star = mono ? '#FFFFFF' : BRAND.gold;
  const starFill = mono ? 'none' : BRAND.green;
  const page = mono ? '#FFFFFF' : BRAND.cream;
  const s = 270; // half side of each square of the star
  const square = `M${512 - s} ${512 - s} H${512 + s} V${512 + s} H${512 - s} Z`;
  const leftPage =
    'M500 448 C440 408 372 400 318 414 L318 626 C372 612 440 620 500 660 Z';
  const rightPage =
    'M524 448 C584 408 652 400 706 414 L706 626 C652 612 584 620 524 660 Z';
  return `
    <g stroke="${star}" stroke-width="28" stroke-linejoin="round" fill="${starFill}">
      <path d="${square}"/>
      <path d="${square}" transform="rotate(45 512 512)"/>
      ${mono ? '' : `<path d="${square}" stroke="none"/>`}
    </g>
    <g fill="${page}">
      <path d="${leftPage}"/>
      <path d="${rightPage}"/>
    </g>
    ${
      mono
        ? ''
        : `<g stroke="${BRAND.gold}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.55">
        <path d="M360 470 C405 462 445 470 470 486"/><path d="M360 520 C405 512 445 520 470 536"/>
        <path d="M360 570 C405 562 445 570 470 586"/><path d="M664 470 C619 462 579 470 554 486"/>
        <path d="M664 520 C619 512 579 520 554 536"/><path d="M664 570 C619 562 579 570 554 586"/>
      </g>`
    }`;
}

function svg({ size, background, scale, mono = false }) {
  const bg = background
    ? `<defs><radialGradient id="bg" cx="50%" cy="40%" r="75%">
         <stop offset="0%" stop-color="${BRAND.green}"/><stop offset="100%" stop-color="${BRAND.greenDark}"/>
       </radialGradient></defs><rect width="1024" height="1024" fill="url(#bg)"/>`
    : '';
  // Scale the emblem around the centre of the 1024 box.
  const t = `translate(512 512) scale(${scale}) translate(-512 -512)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    ${bg}<g transform="${t}">${emblem({ mono })}</g></svg>`;
}

function solid(size, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${color}"/></svg>`;
}

// Android adaptive icons show only the central 66/108 of the layer: the
// foreground emblem is scaled to stay inside that safe zone.
const outputs = [
  { file: 'assets/icon.png', size: 1024, svg: svg({ size: 1024, background: true, scale: 0.92 }), opaque: true },
  { file: 'assets/favicon.png', size: 48, svg: svg({ size: 48, background: true, scale: 0.95 }), opaque: true },
  { file: 'assets/android-icon-foreground.png', size: 512, svg: svg({ size: 512, background: false, scale: 0.75 }) },
  { file: 'assets/android-icon-background.png', size: 512, svg: solid(512, BRAND.green), opaque: true },
  { file: 'assets/android-icon-monochrome.png', size: 432, svg: svg({ size: 432, background: false, scale: 0.75, mono: true }) },
  { file: 'assets/splash-icon.png', size: 1024, svg: svg({ size: 1024, background: false, scale: 1 }) },
];

const browser = await chromium.launch();
const pageCtx = await browser.newPage({ deviceScaleFactor: 1 });
mkdirSync(join(root, 'assets/brand'), { recursive: true });
writeFileSync(join(root, 'assets/brand/emblem.svg'), svg({ size: 1024, background: true, scale: 0.92 }));
for (const o of outputs) {
  await pageCtx.setViewportSize({ width: o.size, height: o.size });
  await pageCtx.setContent(
    `<html><body style="margin:0;background:transparent">${o.svg}</body></html>`,
  );
  const buf = await pageCtx.locator('svg').screenshot({ omitBackground: !o.opaque, type: 'png' });
  writeFileSync(join(root, o.file), buf);
  console.log(`wrote ${o.file} (${o.size}×${o.size})`);
}
await browser.close();
