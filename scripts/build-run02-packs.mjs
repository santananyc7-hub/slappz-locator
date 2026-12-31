/**
 * Cuts the four RUN 02 pack shots out of the R9 deck renders.
 *
 * The deck ships each tube standing on a pale seamless. Dropped straight onto the site's
 * black that backdrop reads as an unremoved rectangle, so the silhouette is keyed out here
 * rather than worked around in CSS.
 *
 * HOW THE KEY WORKS, and why it is not a colour threshold: the backdrop is a smooth GRADIENT,
 * lighter at the top than the bottom, so a single luminance cutoff either eats the tube's
 * glass neck or leaves a grey band under it. Instead each row samples its own background from
 * its outer 40px, then scans inward until a pixel departs from that reference. The tube is
 * convex on every row, so the first departure on each side is its true edge.
 *
 * Alpha is feathered one pixel at the boundary, otherwise the cylinder's edge aliases hard
 * against black and looks cut out with scissors.
 *
 * Regenerate with:  node scripts/build-run02-packs.mjs <dir-of-extracted-deck-jpgs>
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC_DIR = process.argv[2];
if (!SRC_DIR) {
  console.error('usage: node scripts/build-run02-packs.mjs <dir-of-extracted-deck-jpgs>');
  process.exit(1);
}

/** Deck frame -> catalog slug. Verified by reading each label plate. */
const MAP = [
  ['img_001', 'z-bomb-1g'],
  ['img_004', 'champagne-kush-1g'],
  ['img_007', 'chocolate-thai-1g'],
  ['img_010', 'sour-power-1g'],
];

/** The tube occupies identical coordinates in every deck frame. Padded a little. */
const BOX = { left: 1180, top: 120, width: 350, height: 1320 };
/** How far a pixel must depart from its row's background to count as the tube. */
const EDGE = 26;
const MARGIN = 40;

const OUT = 'public/brand/slappz/product/run02';
mkdirSync(OUT, { recursive: true });

for (const [src, slug] of MAP) {
  const base = sharp(`${SRC_DIR}/${src}.jpg`).extract(BOX);
  const { data, info } = await base.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  const lum = (i) => (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);

  for (let y = 0; y < H; y++) {
    // This row's own backdrop, averaged from both outer margins.
    let ref = 0;
    for (let x = 0; x < MARGIN; x++) ref += lum((y * W + x) * C) + lum((y * W + (W - 1 - x)) * C);
    ref /= MARGIN * 2;

    let l = 0;
    while (l < W && Math.abs(lum((y * W + l) * C) - ref) < EDGE) l++;
    // An empty row (above the cap, below the base) has no tube in it at all. Without this,
    // `l` runs off the end, and the feather below lands on the LAST COLUMN at half alpha:
    // a hairline down the right edge of every pack, wherever the image is shown.
    if (l >= W) {
      for (let x = 0; x < W; x++) data[(y * W + x) * C + 3] = 0;
      continue;
    }
    let r = W - 1;
    while (r > l && Math.abs(lum((y * W + r) * C) - ref) < EDGE) r--;

    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * C;
      if (x < l - 1 || x > r + 1) data[i + 3] = 0;
      else if (x === l - 1 || x === r + 1) data[i + 3] = 128; // one-pixel feather
    }
  }

  await sharp(data, { raw: { width: W, height: H, channels: C } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(`${OUT}/${slug}-pack.webp`);
  console.log(`${slug}  ${W}x${H}  keyed`);
}
