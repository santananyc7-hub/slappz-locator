// Builds src/app/opengraph-image.jpg — the picture a link to the site unfurls into.
//
//   1. start the dev server            (npm run dev)
//   2. node scripts/build-social-card.mjs [http://localhost:3000]
//
// It photographs the /card artboard (src/app/card/page.tsx) with the Chrome already on this
// machine, so the card is made of the site's own logo file, pack renders and fonts. No new
// dependency and no service: $0 LOCAL.
//
// Re-run it when the edition changes or `release` flips in src/data/editions.ts — the
// artboard follows the data, the JPEG does not.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:3000';
const url = `${base}/card`;
const OUT = 'src/app/opengraph-image.jpg';
const SIZE = { width: 1200, height: 630 };

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');

// Warm the route first: the dev server compiles it on the first request, and Chrome's clock
// below would otherwise run out while it does.
const res = await fetch(url);
if (!res.ok) throw new Error(`${url} answered ${res.status}. Is the dev server running?`);

// The real typeface or nothing. When the dev server cannot reach Google Fonts it serves a
// fallback and says so only in its own log, and a card photographed then is set in Arial.
// That happened once, and the card looked plausible enough to be shown before it was caught.
const sheets = [...new Set([...(await res.text()).matchAll(/href="([^"]+\.css[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&')))];
const css = (await Promise.all(sheets.map((h) => fetch(new URL(h, base)).then((r) => r.text())))).join('\n');
if (!/@font-face\s*\{[^}]*font-family:\s*["']?Archivo["']?\s*[;}]/.test(css)) {
  throw new Error('The page is not using the real Archivo typeface. Restart the dev server and run this again.');
}

const dir = mkdtempSync(join(tmpdir(), 'slappz-card-'));
const shot = join(dir, 'card.png');
try {
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--user-data-dir=${join(dir, 'profile')}`,
      // Taller than the card: the screenshot is cropped to the artboard below, so nothing
      // depends on how this Chrome rounds its window.
      `--window-size=${SIZE.width},${SIZE.height + 200}`,
      '--virtual-time-budget=12000',
      `--screenshot=${shot}`,
      url,
    ],
    { stdio: 'ignore', timeout: 90_000 },
  );

  await sharp(shot)
    .extract({ left: 0, top: 0, ...SIZE })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(OUT);
  const meta = await sharp(OUT).metadata();
  console.log(`${OUT}  ${meta.width}x${meta.height}`);
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}
