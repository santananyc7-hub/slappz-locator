/**
 * Cuts the pre-roll tube out of the R9 concept deck's mockup pages.
 *
 *   node scripts/extract-deck-pack-shot.mjs <page.png> <out.webp>
 *
 * The deck renders each tube as a vertical studio shot on a light grey plate with a soft
 * gradient and a drop shadow. Two things make a plain colour key fail:
 *
 *   1. THE TUBE IS GLASS. Above and below the label the plate shows straight THROUGH it, at
 *      very nearly the plate's own colour. Key on colour alone and the pack shot comes out
 *      with its top and bottom punched out.
 *   2. The drop shadow is the same hue as the plate, just darker, so a generous threshold
 *      that catches the glass also drags the shadow in with it.
 *
 * So the mask is not a colour key: it is a SILHOUETTE. For each row we find the leftmost and
 * rightmost pixel that is clearly not plate — the cylinder's edges always register, even
 * where its middle is transparent — and fill the whole span between them. A glass section
 * becomes solid because its edges bound it, and the shadow is excluded because it never
 * produces a row whose span looks like the tube's.
 *
 * Output is rotated to horizontal to match the pack shots already on the product cards
 * (~881 x 230, alpha, label reading left to right).
 */

import path from 'node:path';

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error('Usage: node scripts/extract-deck-pack-shot.mjs <page.png> <out.webp>');
  process.exit(1);
}

let sharp;
try {
  ({ default: sharp } = await import('sharp'));
} catch {
  console.error('sharp is unavailable — run `npm install` first.');
  process.exit(1);
}

/** Working width. The tube is ~11% of the page, so this leaves ~880px across it. */
const WORK = 8000;
/** Drop the page's header caption before masking; it is text, not product. */
const HEADER = 0.09;
/**
 * A pixel is TUBE when it is dark or saturated. Note the polarity: this tests for the
 * product, not against the background.
 *
 * The first version tested for the background — "not plate grey" — and it left a grey halo
 * hugging every tube. The plate is not one flat colour: it carries a soft vignette that
 * darkens as it approaches the subject, so the ring of plate nearest the tube failed the
 * "is plate" test, got classified as product, and was filled in opaque. On the site's near
 * black surface that read as a white border around each pre-roll.
 *
 * Testing for the product instead is immune to it. The cap is near black, the label art is
 * strongly coloured, and NO shade of neutral grey passes either test however the plate is
 * lit.
 */
const TUBE_MAX_L = 110;
const TUBE_MIN_CHROMA = 42;
/**
 * Pull the silhouette in by this many working pixels before using it.
 *
 * Sized by MEASUREMENT, not by eye. The cut edge keeps a bright rim — part plate bleed, part
 * the specular highlight running down a glossy cylinder — and at ERODE = 5 it survived: the
 * outermost three rows of the finished 163px-tall shot were still rgb(~210) and fully
 * opaque, which is what SLAPPZ was seeing as a white background. Three output rows is about
 * fourteen working pixels at this scale, so this clears it with margin.
 *
 * If the working width or the output size changes, re-measure rather than assuming this
 * number still covers it: profile the first rows of a finished shot and find where the
 * values drop to the product.
 */
const ERODE = 6;
/** A row counts as tube only if its span is at least this fraction of the widest span. */
const SPAN_FLOOR = 0.45;
/** Final served width, matching the existing pack shots. */
const OUT_WIDTH = 881;

const src = sharp(path.resolve(input)).resize({ width: WORK });
const { data, info } = await src
  .clone()
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width: W, height: H, channels: C } = info;
const top = Math.round(H * HEADER);

const isTube = (i) => {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max <= TUBE_MAX_L || max - min >= TUBE_MIN_CHROMA;
};

/**
 * Pass 1 — per-row extent of the tube: the run cluster, not the bounding box.
 *
 * Two earlier readings of "extent" both failed, and the reason is worth keeping.
 *
 * Taking the row's first and last matching pixel put a grey RECTANGLE around every pack
 * shot. `isTube` accepts dark pixels, because the tube's crimped ends and unlit side are
 * dark, and the deck's plate carries a dark vignette into the corners of the page. Those
 * corner pixels matched, so each row's extent reached the page edge and the silhouette
 * became the bounding box — a filled rectangle whose soft edge read as a frame on the card.
 *
 * Taking only the LONGEST run shredded the tube into stripes: the artwork on the label is
 * bright and unsaturated in places, so `isTube` drops out inside the product and one row is
 * many short runs, not one.
 *
 * So: start from the longest run and absorb neighbouring runs while the gap stays small.
 * Gaps inside the label are tens of pixels; the vignette specks sit hundreds of pixels away
 * at the page edge and are never reached. This keeps the product whole and the page out.
 */
const GAP_MAX = Math.round(W * 0.012);

const rows = [];
let widest = 0;
for (let y = top; y < H; y++) {
  const runs = [];
  let runStart = -1;
  for (let x = 0; x <= W; x++) {
    const on = x < W && isTube((y * W + x) * C);
    if (on) {
      if (runStart < 0) runStart = x;
    } else if (runStart >= 0) {
      runs.push([runStart, x - 1]);
      runStart = -1;
    }
  }

  let lo = -1, hi = -1;
  if (runs.length) {
    let best = 0;
    for (let i = 1; i < runs.length; i++) {
      if (runs[i][1] - runs[i][0] > runs[best][1] - runs[best][0]) best = i;
    }
    [lo, hi] = runs[best];
    for (let i = best - 1; i >= 0 && lo - runs[i][1] <= GAP_MAX; i--) lo = runs[i][0];
    for (let i = best + 1; i < runs.length && runs[i][0] - hi <= GAP_MAX; i++) hi = runs[i][1];
  }

  const span = lo < 0 ? 0 : hi - lo + 1;
  rows[y] = { lo, hi, span };
  if (span > widest) widest = span;
}

// Pass 2 — keep only rows whose span looks like the cylinder, not stray shadow.
const floor = widest * SPAN_FLOOR;
let yTop = -1, yBottom = -1;
for (let y = top; y < H; y++) {
  if (rows[y].span >= floor) {
    if (yTop < 0) yTop = y;
    yBottom = y;
  }
}
if (yTop < 0) {
  console.error('No tube found — check PLATE_MIN_L / PLATE_MAX_CHROMA against this page.');
  process.exit(1);
}

/**
 * Pass 2b — close the gaps. The tube is one solid object, so NO row between its two ends
 * may be empty.
 *
 * Without this, rows where the label goes bright and unsaturated fail `isTube` across their
 * whole width, get skipped, and leave transparent SLITS straight through the middle of the
 * finished pack shot — visible as thin dark lines across the tube on the card. A row that
 * failed the test is a row the test could not read, not a hole in the product, so it
 * inherits the extent of the nearest row above and below that could be read.
 */
{
  let lastGood = -1;
  for (let y = yTop; y <= yBottom; y++) {
    if (rows[y].span >= floor) {
      if (lastGood >= 0 && y - lastGood > 1) {
        const a = rows[lastGood], b = rows[y];
        for (let g = lastGood + 1; g < y; g++) {
          const t = (g - lastGood) / (y - lastGood);
          rows[g] = {
            lo: Math.round(a.lo + (b.lo - a.lo) * t),
            hi: Math.round(a.hi + (b.hi - a.hi) * t),
            span: floor,
          };
        }
      }
      lastGood = y;
    }
  }
}

let xLeft = W, xRight = 0;
for (let y = yTop; y <= yBottom; y++) {
  if (rows[y].span < floor) continue;
  if (rows[y].lo < xLeft) xLeft = rows[y].lo;
  if (rows[y].hi > xRight) xRight = rows[y].hi;
}

const cropW = xRight - xLeft + 1;
const cropH = yBottom - yTop + 1;

// Build the silhouette alpha over the crop: every row solid between its own edges.
const alpha = Buffer.alloc(cropW * cropH, 0);
for (let y = yTop; y <= yBottom; y++) {
  const row = rows[y];
  if (row.span < floor) continue;
  const o = (y - yTop) * cropW;
  // Erode the row inwards, and drop rows within ERODE of the top and bottom, so no cut edge
  // keeps its part-plate outermost pixel.
  if (y - yTop < ERODE || yBottom - y < ERODE) continue;
  for (let x = row.lo + ERODE; x <= row.hi - ERODE; x++) {
    const px = x - xLeft;
    if (px >= 0 && px < cropW) alpha[o + px] = 255;
  }
}

const rgb = await src
  .clone()
  .removeAlpha()
  .extract({ left: xLeft, top: yTop, width: cropW, height: cropH })
  .raw()
  .toBuffer();

/**
 * Black out every pixel the mask does not keep, BEFORE the resize.
 *
 * This is what actually produced the white edge, and it is worth understanding because no
 * amount of eroding fixes it. Zeroing alpha hides a pixel; it does not change its colour.
 * The pixels just outside the silhouette were still bright plate, so when the image was
 * scaled from 680px down to 165px, each output pixel averaged its neighbours — visible
 * product AND invisible plate — and the bright plate bled back in along the whole edge as a
 * near-white rim, fully opaque.
 *
 * With the hidden pixels set to black, that same bleed is black, which on the cards' near
 * black surface cannot be seen at all.
 */
for (let i = 0, p = 0; i < rgb.length; i += 3, p += 1) {
  if (alpha[p] === 0) {
    rgb[i] = 0;
    rgb[i + 1] = 0;
    rgb[i + 2] = 0;
  }
}

// A one-pixel blur on the mask alone softens the eroded edge without letting any plate back
// in — the blur can only make edge pixels MORE transparent, never less.
const softAlpha = await sharp(alpha, { raw: { width: cropW, height: cropH, channels: 1 } })
  .blur(1.2)
  .toBuffer();

const cut = await sharp(rgb, { raw: { width: cropW, height: cropH, channels: 3 } })
  .joinChannel(softAlpha, { raw: { width: cropW, height: cropH, channels: 1 } })
  .png()
  .toBuffer();

const info2 = await sharp(cut)
  // -90 lays the tube down with its label reading left to right, as the cards expect.
  .rotate(-90)
  .trim({ threshold: 1 })
  .resize({ width: OUT_WIDTH })
  .webp({ quality: 88, effort: 6, alphaQuality: 100 })
  .toFile(path.resolve(output));

console.log(
  `${path.basename(output)} — ${info2.width}x${info2.height}, ${Math.round(info2.size / 1024)}KB ` +
    `(cut ${cropW}x${cropH} from ${W}x${H})`,
);
