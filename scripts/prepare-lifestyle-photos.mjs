/**
 * Prepares SLAPPZ's supplied event/retail photography for the site.
 *
 *   node scripts/prepare-lifestyle-photos.mjs
 *
 * The originals are WhatsApp exports — mixed cameras, mixed sizes, 80KB to 3MB, and
 * filenames that carry no meaning. This turns the selected ones into named, uniformly
 * cropped WebP tiles so the sections they land in read as one set rather than a phone roll.
 *
 * Three things are deliberately uniform, because that is what makes them "flow":
 *
 *   - ASPECT. Every tile is 4:5. The sources are all 3:4, so this trims ~6% off the height
 *     and nothing else — no source is ever stretched or letterbox-padded.
 *   - GRADE. A very light, identical lift (saturation +4%, contrast +3%). Enough to stop a
 *     dim shop interior sitting next to a bright marina and looking broken; not enough to
 *     restyle anyone's photograph. Real photos, lightly matched — not filtered.
 *   - ENCODE. WebP q82, same as scripts/optimize-brand-image.mjs.
 *
 * The 28 originals live in /brand/source/lifestyle, NOT in /public. They are ~17MB and
 * nothing references them, so serving them would ship 17MB of dead weight to every Vercel
 * deploy. /brand is documentation, not a served directory — same place the rest of the
 * provenance lives.
 *
 * `sharp` is not a declared dependency — it ships with Next.js. Same arrangement as the
 * other scripts in here.
 */

import path from 'node:path';

const SRC = 'brand/source/lifestyle';
const OUT = 'public/brand/slappz/lifestyle';
const ASPECT = 4 / 5;
const WIDTH = 1100;
const QUALITY = 82;

/**
 * Per-pick overrides:
 *
 *   aspect  — defaults to 4:5. The About page's image slot is landscape, so that one tile
 *             is cut wide from the original rather than letting object-cover slice a
 *             portrait crop and behead the wordmark on the table cloth.
 *   band    — [top, bottom] as fractions of the source height, applied BEFORE the resize.
 *             Used to steer what survives the crop: dropping a crowd out of the bottom of
 *             one frame, keeping a full table in another.
 *   crop    — [left, top, right, bottom] as fractions of the source, applied BEFORE the
 *             resize. For when the frame has to be placed sideways as well: a band alone
 *             always cuts from the centre.
 *   grade   — { contrast, highlights, saturation, vibrance, warm }. A stronger regrade in place of the
 *             light touch every other tile gets, for a frame that came in flat. Levels are
 *             set from the frame itself, contrast is a curve on brightness only (`contrast`
 *             deepens the dark half, `highlights` below 1 holds the bright half back so a
 *             pale sky keeps its colour instead of going to white), and
 *             `vibrance` lifts dull colour more than colour that is already full, so a
 *             saturated area is not pushed into a flat block. No pixel is invented: it is
 *             the same photograph with its tones moved.
 */

/**
 * Selections from the 28 supplied frames. `note` records what is actually visible in the
 * frame — captions on the site are written from these and never from anything inferred,
 * so no tile makes a claim the photograph does not itself support.
 */
const PICKS = [
  {
    // RETOUCHED. The Run 01 tube in the hand was replaced with the Run 02 pack at SLAPPZ's
    // request (2026-12-31): scripts/build-street-swaps.mjs. The untouched frame is
    // 'WhatsApp Image 2026-09-25 at 6.45.46 PM (9).jpeg'. New file name on purpose, so no
    // cache anywhere keeps serving the old tube under the old address.
    from: 'retouched/slappz-midtown-night-run02.jpg',
    to: 'slappz-midtown-night-run02-square.webp',
    note: 'Run 02 1g tube (Chocolate Thai) held up at night, tower lit blue and orange behind. Tube retouched in.',
    // SQUARE, and cut just under the hand (2026-12-31). The street-fair crowd fills the
    // bottom third of the frame. The first crop kept the top 86% and still left a man in
    // profile, in focus, bottom left; SLAPPZ asked for him out. Nobody in a crowd shot
    // signed up to be the subject of a tile, so the cut is now above every head. A 4:5
    // tile cannot do that and still hold the whole tube, which is why this one is square.
    // The same cut takes out the empty sky, so the tube is a fifth larger in the frame.
    aspect: 1,
    crop: [0.1406, 0.0352, 0.9531, 0.6445],
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.47 PM (7).jpeg',
    to: 'slappz-cannafamily-cab.webp',
    note: 'SLAPPZ tee and tin on a yellow cab, CannaFamily Dispensary storefront behind.',
  },
  {
    // RETOUCHED, as above. Untouched frame: 'WhatsApp Image 2026-09-25 at 6.45.47 PM.jpeg'.
    from: 'retouched/slappz-penn-station-run02.jpg',
    to: 'slappz-penn-station-run02-square.webp',
    note: 'Run 02 1g tube (Z-Bomb) held up at the 34 St–Penn Station A/C/E entrance. Tube retouched in.',
    // Square to sit beside the Midtown print. What goes is a strip of sky and a quarter of
    // the frame that was paving; the billboard, the entrance sign and the hand all stay.
    aspect: 1,
    crop: [0, 0.1465, 1, 0.8965],
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.46 PM.jpeg',
    to: 'slappz-ssr-windshield.webp',
    note: "The SSR's windshield, lettered with the SLAPPZ wordmark, under an elevated line.",
    // The band is y 214-720 of the 1024 original, and it has to stay that: the frame
    // carries a third-party publication's watermark bottom right, and the cut ends above
    // it. Never widen this downwards.
    aspect: 818 / 506,
    width: 1600,
    crop: [0, 214 / 1024, 1, 720 / 1024],
    // REGRADED 2026-12-31. SLAPPZ said the colours looked muted, and they were: the frame
    // is small and has a faded, low-contrast look, and it ships at twice its size on a
    // pale page. Deeper blacks in the glass, a cleaner yellow, a blue sky. The first
    // version of this tile (slappz-ssr-el.webp) was the same crop with no grade.
    grade: { contrast: 1.35, highlights: 0.8, saturation: 1.38, vibrance: 0.55, warm: 0.01 },
    sharpen: true,
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.46 PM (2).jpeg',
    to: 'slappz-waterfront-table-wide.webp',
    note: 'The same waterfront setup, cut landscape for the About page slot.',
    // 5:4 to match the measured container, and banded so the table cloth's wordmark lands
    // whole with water still above it. A centre crop of the portrait version cut the
    // wordmark in half.
    // Measured off the source: water 33-45%, product on the table 52-65%, the wordmark on
    // the cloth 72-90%. A 0.60 band is exactly 5:4 at this source width, so this crop is
    // the final framing — sharp never has to trim it again and nothing drifts.
    aspect: 5 / 4,
    band: [0.33, 0.93],
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.45 PM (1).jpeg',
    to: 'slappz-shelf-marble.webp',
    note: 'SLAPPZ HQ table on the floor of a licensed dispensary, marble floor.',
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.47 PM (3).jpeg',
    to: 'slappz-shelf-woodroom.webp',
    note: 'SLAPPZ HQ table laid out in a wood-panelled dispensary.',
  },
  {
    from: 'WhatsApp Image 2026-09-25 at 6.45.46 PM (6).jpeg',
    to: 'slappz-shelf-blueroom.webp',
    note: 'SLAPPZ HQ table beside a full product wall in a licensed shop.',
  },
];

let sharp;
try {
  ({ default: sharp } = await import('sharp'));
} catch {
  console.error('sharp is unavailable — try `npm install` first.');
  process.exit(1);
}

/** See `grade` above. Takes a pipeline, returns a new one over the regraded pixels. */
async function regrade(pipeline, { contrast = 1, highlights = contrast, saturation = 1, vibrance = 0, warm = 0 }) {
  const { data, info } = await pipeline.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

  // Levels: the darkest 0.4% of the frame becomes black and the brightest 0.2% white.
  const hist = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 3) hist[Math.round(luma(data[i], data[i + 1], data[i + 2]))]++;
  const total = info.width * info.height;
  let lo = 0;
  for (let v = 0, n = 0; v < 256; v++) if ((n += hist[v]) > total * 0.004) { lo = v; break; }
  let hi = 255;
  for (let v = 255, n = 0; v >= 0; v--) if ((n += hist[v]) > total * 0.002) { hi = v; break; }

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const curve = (x) => (x < 0.5 ? 0.5 * (2 * x) ** contrast : 1 - 0.5 * (2 * (1 - x)) ** highlights);

  for (let i = 0; i < data.length; i += 3) {
    let r = clamp((data[i] - lo) / (hi - lo));
    let g = clamp((data[i + 1] - lo) / (hi - lo));
    let b = clamp((data[i + 2] - lo) / (hi - lo));
    const y = luma(r, g, b);
    const lift = y > 1e-4 ? curve(y) / y : 1;
    r *= lift; g *= lift; b *= lift;
    const max = Math.max(r, g, b);
    const full = max > 0 ? (max - Math.min(r, g, b)) / max : 0;
    const boost = saturation + vibrance * (1 - full);
    const grey = luma(r, g, b);
    r = (grey + (r - grey) * boost) * (1 + warm);
    g = grey + (g - grey) * boost;
    b = (grey + (b - grey) * boost) * (1 - warm);
    data[i] = Math.round(clamp(r) * 255);
    data[i + 1] = Math.round(clamp(g) * 255);
    data[i + 2] = Math.round(clamp(b) * 255);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } });
}

for (const pick of PICKS) {
  let pipeline = sharp(path.resolve(SRC, pick.from));

  if (pick.letterbox) {
    const { width, height } = await pipeline.metadata();
    const [top, bottom] = pick.letterbox;
    pipeline = await sharp(
      await pipeline
        .extract({ left: 0, top, width, height: height - top - bottom })
        .png()
        .toBuffer(),
    );
  }

  if (pick.band) {
    const { width, height } = await pipeline.metadata();
    const [from, to] = pick.band;
    pipeline = pipeline.extract({
      left: 0,
      top: Math.round(height * from),
      width,
      height: Math.round(height * (to - from)),
    });
  }

  if (pick.crop) {
    const { width, height } = await pipeline.metadata();
    const [l, t, r, b] = pick.crop;
    pipeline = pipeline.extract({
      left: Math.round(width * l),
      top: Math.round(height * t),
      width: Math.round(width * (r - l)),
      height: Math.round(height * (b - t)),
    });
  }

  const width = pick.width ?? WIDTH;
  pipeline = pipeline.resize({
    width,
    height: Math.round(width / (pick.aspect ?? ASPECT)),
    fit: 'cover',
    position: 'centre',
    kernel: 'lanczos3',
    withoutEnlargement: false,
  });
  pipeline = pick.grade
    ? await regrade(pipeline, pick.grade)
    : pipeline.modulate({ saturation: 1.04 }).linear(1.03, -4);

  if (pick.sharpen) pipeline = pipeline.sharpen({ sigma: 1, m1: 0.6, m2: 0.4 });

  const info = await pipeline
    .webp({ quality: QUALITY, effort: 5 })
    .toFile(path.resolve(pick.dir ?? OUT, pick.to));

  console.log(`${pick.to.padEnd(32)} ${info.width}x${info.height}  ${String(Math.round(info.size / 1024)).padStart(4)}KB`);
}
