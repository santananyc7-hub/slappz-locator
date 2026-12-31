/**
 * Renders the pointer artwork to the PNGs the browser is given.
 *
 *   node scripts/build-cursor.mjs
 *
 * Source: public/brand/slappz/ui/cursor-preroll.svg. PNG rather than the SVG itself because
 * a cursor is the one place a browser will not rescale a vector for a dense screen — an SVG
 * cursor is rasterised once at 32px and then stretched — and Safari is unreliable with SVG
 * cursors at all. Two sizes, offered through image-set() in globals.css.
 *
 * 32 CSS px is the ceiling on purpose. Browsers accept larger cursors but drop back to the
 * arrow whenever a larger one would cross the edge of the window.
 */
import fs from 'node:fs';
import path from 'node:path';

const { default: sharp } = await import('sharp');
const dir = path.resolve('public/brand/slappz/ui');
const svg = fs.readFileSync(path.join(dir, 'cursor-preroll.svg'));

for (const [scale, name] of [[1, 'cursor-preroll.png'], [2, 'cursor-preroll-2x.png']]) {
  const info = await sharp(svg, { density: 72 * scale * 4 })
    .resize(32 * scale, 32 * scale, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(dir, name));
  console.log(`${name} ${info.width}x${info.height} ${info.size}B`);
}
