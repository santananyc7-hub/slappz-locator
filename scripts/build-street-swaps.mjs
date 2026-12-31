#!/usr/bin/env node
/**
 * Puts the Run 02 tube into two of SLAPPZ's own street photographs.
 *
 * Both frames were taken with a Run 01 tube in the hand, a SKU that is delisted. SLAPPZ
 * asked for the current pack in them (2026-12-31). What comes out is a RETOUCHED
 * PHOTOGRAPH, and the manifest says so: the street, the hand and the light are theirs,
 * the tube is not what was in the hand that day.
 *
 * The work is split so that nothing a generator drew ends up on the label:
 *
 *   1. `place`   The real pack render is set on the photo at its true proportions, the same
 *                length as the tube it replaces. Size is decided here, by arithmetic. A
 *                generator asked to "swap the tube" drew it 15-20% too slim, twice, and
 *                SLAPPZ caught it.
 *   2. (by hand) That placement goes to an image model with one job: make the pasted tube
 *                sit in the light and in the fingers. Its answer is saved as the `blend`.
 *   3. `finish`  The real label is laid back over the blend from the render file, so the
 *                wordmark and the lettering are the supplied artwork and not a redrawing
 *                (CLAUDE.md § NEVER). The model's version only lends its shading. Then the
 *                tube, and only the tube and the fingertips on it, goes back into the
 *                untouched original. Every other pixel of the photograph is SLAPPZ's.
 *
 * Only a band around the hand ever leaves this machine. It holds no face.
 *
 *   node scripts/build-street-swaps.mjs place    -> .preview/street-swaps/placed-*.png
 *   node scripts/build-street-swaps.mjs          -> brand/source/lifestyle/retouched/*.jpg
 *
 * Then `node scripts/prepare-lifestyle-photos.mjs`, which reads the retouched masters.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'brand/source/lifestyle');
const PACKS = path.join(ROOT, 'public/brand/slappz/product/run02');
const PREVIEW = path.join(ROOT, '.preview/street-swaps');
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

/** The band is cut at the photo's own size; everything is worked at twice that. */
const BAND = { w: 768, h: 432 };
const Z = 2;

/**
 * cx, cy, length and angle are in the band's own pixels and were measured off the old
 * tube. `length` is the old tube's; the thickness follows from the render (5.04 : 1), which
 * makes the new tube a little wider than the plastic one, as it is in the hand.
 * `hand` says which side the fingers come from, so skin stays in front of the tube.
 */
const SHOTS = [
  {
    name: 'penn-station',
    from: 'WhatsApp Image 2026-09-25 at 6.45.47 PM.jpeg',
    bandTop: 546,
    sku: 'z-bomb',
    cx: 406, cy: 175, length: 452, angle: -1,
    hand: { side: 'left', until: 262 },
    blend: 'brand/source/generated/street-penn-station-run02-blend.webp',
  },
  {
    name: 'midtown-night',
    from: 'WhatsApp Image 2026-09-25 at 6.45.46 PM (9).jpeg',
    bandTop: 251,
    sku: 'chocolate-thai',
    cx: 384, cy: 297, length: 522, angle: 0.5,
    hand: { side: 'right', from: 548 },
    blend: 'brand/source/generated/street-midtown-night-run02-blend.webp',
  },
];

const isSkin = (r, g, b) => r > 105 && r > g + 18 && g > b - 4 && r - b > 38 && g > 55;
const inHand = (shot, x) => (shot.hand.side === 'left' ? x < shot.hand.until : x > shot.hand.from);

/** The pack render, cap to the left and lettering upright, as raw RGBA. */
async function loadTube(sku) {
  const upright = await sharp(path.join(PACKS, `${sku}-1g-pack.webp`)).rotate(270, { background: CLEAR }).trim().toBuffer();
  const { data, info } = await sharp(upright).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/**
 * The cut-out leaves printed areas slightly see-through. On the site they sit on black, so
 * anything more than half solid is set on black here too; only real glass stays clear.
 */
function tubePixel(tube, i) {
  const a = tube.data[i + 3] / 255;
  const solid = a >= 0.5;
  const k = solid ? a : 1;
  return [tube.data[i] * k, tube.data[i + 1] * k, tube.data[i + 2] * k, solid ? 1 : a];
}

async function loadBand(shot) {
  return sharp(path.join(SRC, shot.from))
    .extract({ left: 0, top: shot.bandTop, width: BAND.w, height: BAND.h })
    .resize({ width: BAND.w * Z, height: BAND.h * Z, kernel: 'lanczos3' })
    .removeAlpha().raw().toBuffer();
}

/** Bilinear read of one channel-interleaved raw image. */
function sample(buf, w, h, ch, x, y, out) {
  const x0 = Math.max(0, Math.min(w - 2, Math.floor(x))), y0 = Math.max(0, Math.min(h - 2, Math.floor(y)));
  const fx = Math.max(0, Math.min(1, x - x0)), fy = Math.max(0, Math.min(1, y - y0));
  const i = (y0 * w + x0) * ch;
  for (let c = 0; c < out.length; c++) {
    const a = buf[i + c], b = buf[i + ch + c], d = buf[i + w * ch + c], e = buf[i + w * ch + ch + c];
    out[c] = (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy;
  }
  return out;
}

// ---------------------------------------------------------------- place

async function place(shot) {
  const W = BAND.w * Z, H = BAND.h * Z;
  const base = await loadBand(shot);
  const src = await loadTube(shot.sku);
  const scaled = await sharp(src.data, { raw: { width: src.w, height: src.h, channels: 4 } })
    .resize({ width: Math.round(shot.length * Z), kernel: 'lanczos3' })
    .rotate(shot.angle, { background: CLEAR })
    .raw().toBuffer({ resolveWithObject: true });
  const tube = { data: scaled.data, w: scaled.info.width, h: scaled.info.height };
  const left = Math.round(shot.cx * Z - tube.w / 2), top = Math.round(shot.cy * Z - tube.h / 2);

  const skin = Buffer.alloc(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inHand(shot, x / Z)) continue;
    const i = (y * W + x) * 3;
    if (isSkin(base[i], base[i + 1], base[i + 2])) skin[y * W + x] = 255;
  }
  const front = await sharp(skin, { raw: { width: W, height: H, channels: 1 } }).median(5).blur(1.6).extractChannel(0).raw().toBuffer();

  const out = Buffer.from(base);
  for (let y = 0; y < tube.h; y++) for (let x = 0; x < tube.w; x++) {
    const X = left + x, Y = top + y;
    if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const [r, g, b, a0] = tubePixel(tube, (y * tube.w + x) * 4);
    const a = a0 * (1 - front[Y * W + X] / 255);
    if (a <= 0) continue;
    const o = (Y * W + X) * 3;
    out[o] = Math.round(out[o] * (1 - a) + r * a);
    out[o + 1] = Math.round(out[o + 1] * (1 - a) + g * a);
    out[o + 2] = Math.round(out[o + 2] * (1 - a) + b * a);
  }
  const file = path.join(PREVIEW, `placed-${shot.name}.png`);
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toFile(file);
  console.log(`  ${shot.name}: ${shot.length} x ${(shot.length * src.h / src.w).toFixed(1)} px tube -> ${path.relative(ROOT, file)}`);
}

// ---------------------------------------------------------------- finish

/** Where a point of the render lands in the blend, and back. */
function mapper(src, t) {
  const cos = Math.cos((t.angle * Math.PI) / 180), sin = Math.sin((t.angle * Math.PI) / 180);
  return {
    fwd(rx, ry) {
      const dx = (rx - src.w / 2) * t.s, dy = (ry - src.h / 2) * t.s * t.sy;
      return [t.cx + dx * cos - dy * sin, t.cy + dx * sin + dy * cos];
    },
    inv(gx, gy) {
      const ax = gx - t.cx, ay = gy - t.cy;
      return [(ax * cos + ay * sin) / t.s + src.w / 2, (-ax * sin + ay * cos) / (t.s * t.sy) + src.h / 2];
    },
  };
}

/**
 * Where the printed label sits along the render, as a share of its length. Measured on the
 * render: the cap ends and the glass neck runs to 18%, the glass foot starts at 97%. All
 * four Run 02 renders are the same template, so one pair of numbers serves them all. It
 * cannot be found from the cut-out's transparency, because the glass is drawn solid.
 */
const LABEL = [0.1837, 0.9725];
const labelSpan = (src) => [Math.round(src.w * LABEL[0]), Math.round(src.w * LABEL[1])];

async function finish(shot) {
  const W = BAND.w * Z, H = BAND.h * Z;
  const blendFile = path.join(ROOT, shot.blend);
  if (!fs.existsSync(blendFile)) throw new Error(`${shot.name}: no blend at ${shot.blend}. Run "place", blend that picture, save the answer there.`);

  const band = await loadBand(shot);
  const gMeta = await sharp(blendFile).metadata();
  const GW = gMeta.width, GH = gMeta.height, K = GW / W; // blend pixels per working pixel
  const gen = await sharp(blendFile).removeAlpha().raw().toBuffer();

  // 1. The model may have nudged the whole frame by a pixel or two. Find by how much, on
  //    the outer strips where it was told to change nothing.
  const small = await sharp(blendFile).resize({ width: W, height: H }).removeAlpha().blur(2).raw().toBuffer();
  const soft = await sharp(band, { raw: { width: W, height: H, channels: 3 } }).blur(2).raw().toBuffer();
  let shift = [Infinity, 0, 0];
  for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
    let s = 0, n = 0;
    for (let y = 12; y < H - 12; y += 4) for (let x = 12; x < W - 12; x += 4) {
      if (Math.abs(y / Z - shot.cy) < 90) continue;
      const i = (y * W + x) * 3, j = ((y + dy) * W + x + dx) * 3;
      s += Math.abs(soft[i] - small[j]) + Math.abs(soft[i + 1] - small[j + 1]) + Math.abs(soft[i + 2] - small[j + 2]); n++;
    }
    if (s / n < shift[0]) shift = [s / n, dx, dy];
  }
  const [, sx, sy] = shift;

  // 2. Find the label in the blend. It starts from where `place` put it and is then pulled
  //    onto what the model actually drew, so the real artwork lands on the drawn one.
  const src = await loadTube(shot.sku);
  const [l0, l1] = labelSpan(src);
  const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
  const pts = [];
  for (let ry = 8; ry < src.h - 8; ry += 3) for (let rx = l0 + 4; rx < l1 - 4; rx += 4) {
    const i = (ry * src.w + rx) * 4;
    if (src.data[i + 3] < 128) continue;
    const [r, g, b] = tubePixel(src, i);
    pts.push([rx, ry, lum(r, g, b)]);
  }
  const px = [0, 0, 0];
  const score = (t) => {
    const m = mapper(src, t);
    let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    for (const [rx, ry, a] of pts) {
      const [gx, gy] = m.fwd(rx, ry);
      sample(gen, GW, GH, 3, gx, gy, px);
      const b = lum(px[0], px[1], px[2]);
      sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b;
    }
    const n = pts.length;
    return (sab - (sa * sb) / n) / Math.sqrt((saa - (sa * sa) / n) * (sbb - (sb * sb) / n));
  };
  let t = { cx: (shot.cx * Z + sx) * K, cy: (shot.cy * Z + sy) * K, s: (shot.length * Z * K) / src.w, sy: 1, angle: shot.angle };
  let best = score(t);
  const steps = { cx: 6, cy: 6, s: 0.006, sy: 0.01, angle: 0.25 };
  for (let level = 0; level < 6; level++) {
    for (let round = 0; round < 4; round++) {
      for (const key of Object.keys(steps)) for (const dir of [1, -1]) {
        for (;;) {
          const trial = { ...t, [key]: t[key] + dir * steps[key] };
          const v = score(trial);
          if (v <= best + 1e-6) break;
          best = v; t = trial;
        }
      }
    }
    for (const key of Object.keys(steps)) steps[key] /= 2;
  }
  const map = mapper(src, t);

  // 3. Shading. Across a tube the light changes; along it, hardly at all. So for every row
  //    of the label, take how much brighter or darker the model made it than the flat
  //    artwork, as a median along the whole length. A median, so that a patch the model
  //    got wrong, or a thumb lying across the label, does not tint its neighbours.
  const lw = l1 - l0, lh = src.h;
  const gain = [new Float64Array(lh).fill(1), new Float64Array(lh).fill(1), new Float64Array(lh).fill(1)];
  const KEEP = 24;
  for (let ry = 0; ry < lh; ry++) {
    const ratios = [[], [], []];
    for (let x = 0; x < lw; x++) {
      const rx = l0 + x, i = (ry * src.w + rx) * 4;
      const [gx, gy] = map.fwd(rx, ry);
      sample(gen, GW, GH, 3, gx, gy, px);
      if (inHand(shot, (gx / K - sx) / Z) && isSkin(px[0], px[1], px[2])) continue;
      if (src.data[i + 3] < 128) continue;
      const real = tubePixel(src, i);
      for (let c = 0; c < 3; c++) ratios[c].push((px[c] + KEEP) / (real[c] + KEEP));
    }
    for (let c = 0; c < 3; c++) if (ratios[c].length > lw * 0.3) {
      ratios[c].sort((a, b) => a - b);
      gain[c][ry] = Math.max(0.35, Math.min(1.9, ratios[c][ratios[c].length >> 1]));
    }
  }
  // smooth the profile a little so one odd row does not print as a line
  for (let c = 0; c < 3; c++) {
    const g = gain[c], sm = new Float64Array(lh);
    for (let y = 0; y < lh; y++) { let s = 0, n = 0; for (let d = -2; d <= 2; d++) if (y + d >= 0 && y + d < lh) { s += g[y + d]; n++; } sm[y] = s / n; }
    gain[c] = sm;
  }

  // 4. Lay the real label over the blend.
  const fixed = Buffer.from(gen);
  const corners = [map.fwd(l0, 0), map.fwd(l1, 0), map.fwd(l1, lh), map.fwd(l0, lh)];
  const bx0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[0])))), bx1 = Math.min(GW - 1, Math.ceil(Math.max(...corners.map((c) => c[0]))));
  const by0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[1])))), by1 = Math.min(GH - 1, Math.ceil(Math.max(...corners.map((c) => c[1]))));
  const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
  const skinG = Buffer.alloc(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const i = ((by0 + y) * GW + bx0 + x) * 3;
    if (inHand(shot, ((bx0 + x) / K - sx) / Z) && isSkin(gen[i], gen[i + 1], gen[i + 2])) skinG[y * bw + x] = 255;
  }
  const skinSoft = await sharp(skinG, { raw: { width: bw, height: bh, channels: 1 } }).median(7).blur(2.2).extractChannel(0).raw().toBuffer();
  const rgba = [0, 0, 0, 0];

  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const gx = bx0 + x, gy = by0 + y;
    const [rx, ry] = map.inv(gx, gy);
    if (rx < l0 || rx > l1 - 1 || ry < 0 || ry > lh - 1) continue;
    sample(src.data, src.w, src.h, 4, rx, ry, rgba);
    const a0 = rgba[3] / 255;
    if (a0 < 0.5) continue;
    // fade in over the label's own edge so no hard cut-out line survives
    const edge = Math.min(1, (rx - l0) / 2, (l1 - 1 - rx) / 2, (a0 - 0.5) * 4);
    const a = Math.max(0, edge) * (1 - skinSoft[y * bw + x] / 255);
    if (a <= 0) continue;
    const row = Math.max(0, Math.min(lh - 1, Math.round(ry)));
    const o = (gy * GW + gx) * 3;
    for (let c = 0; c < 3; c++) {
      const v = Math.min(255, rgba[c] * a0 * gain[c][row]);
      fixed[o + c] = Math.round(fixed[o + c] * (1 - a) + v * a);
    }

  }

  // 5. Back into the untouched photograph: the tube, and whatever the model changed right
  //    beside it (fingertips), and nothing else.
  let down = await sharp(fixed, { raw: { width: GW, height: GH, channels: 3 } }).resize({ width: W, height: H, kernel: 'lanczos3' }).raw().toBuffer();

  // The model is allowed to light the tube, not to resize it, but it still shaves a few
  // percent off the thickness now and then. Put that back: stretch the picture across the
  // tube's axis until the tube is exactly as thick as the render says, easing to nothing a
  // little way out so the fingers and the street beside it are not torn.
  const squeezed = t.sy;
  if (Math.abs(squeezed - 1) > 0.004) {
    const ax = t.cx / K, ay = t.cy / K, cos = Math.cos((t.angle * Math.PI) / 180), sin = Math.sin((t.angle * Math.PI) / 180);
    const r1 = (src.h * t.s) / K / 2 + 12, r2 = r1 + 70;
    const fixedDown = Buffer.from(down), rgb = [0, 0, 0];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x - ax) * cos + (y - ay) * sin, d = -(x - ax) * sin + (y - ay) * cos, ad = Math.abs(d);
      if (ad >= r2) continue;
      const from = ad <= r1 ? ad * squeezed : r1 * squeezed + ((ad - r1) * (r2 - r1 * squeezed)) / (r2 - r1);
      const dd = Math.sign(d) * from;
      sample(down, W, H, 3, ax + u * cos - dd * sin, ay + u * sin + dd * cos, rgb);
      const o = (y * W + x) * 3;
      fixedDown[o] = Math.round(rgb[0]); fixedDown[o + 1] = Math.round(rgb[1]); fixedDown[o + 2] = Math.round(rgb[2]);
    }
    down = fixedDown;
    t = { ...t, sy: 1 };
  }
  const downSoft = await sharp(down, { raw: { width: W, height: H, channels: 3 } }).blur(2).raw().toBuffer();
  const shape = Buffer.alloc(W * H);
  // the same placement, in the working size and with the frame shift taken back out
  const mz = mapper(src, { ...t, s: t.s / K, cx: t.cx / K - sx, cy: t.cy / K - sy });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [rx, ry] = mz.inv(x, y);
    const near = rx > -70 && rx < src.w + 70 && ry > -70 && ry < src.h + 70;
    if (!near) continue;
    const inside = rx >= 0 && rx < src.w && ry >= 0 && ry < src.h && src.data[(Math.floor(ry) * src.w + Math.floor(rx)) * 4 + 3] > 8;
    const i = (y * W + x) * 3, j = ((y + sy) * W + x + sx) * 3;
    const yy = y + sy, xx = x + sx;
    let changed = 0;
    if (yy >= 0 && yy < H && xx >= 0 && xx < W) changed = (Math.abs(soft[i] - downSoft[j]) + Math.abs(soft[i + 1] - downSoft[j + 1]) + Math.abs(soft[i + 2] - downSoft[j + 2])) / 3;
    if (inside || changed > 16) shape[y * W + x] = 255;
  }
  const mask = await sharp(shape, { raw: { width: W, height: H, channels: 1 } }).median(5).blur(5).linear(2.2, 0).blur(4).extractChannel(0).raw().toBuffer();
  // never let the edit reach the edge of the band, where it would meet the rest of the photo
  const FADE = 14;
  const full = await sharp(path.join(SRC, shot.from)).metadata();
  const photo = await sharp(path.join(SRC, shot.from)).resize({ width: full.width * Z, height: full.height * Z, kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
  const PW = full.width * Z;
  let touched = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const yy = y + sy, xx = x + sx;
    if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
    const edge = Math.min(1, y / FADE, (H - 1 - y) / FADE, x / FADE, (W - 1 - x) / FADE);
    const a = (mask[y * W + x] / 255) * Math.max(0, edge);
    if (a <= 0.004) continue;
    const o = ((y + shot.bandTop * Z) * PW + x) * 3, j = (yy * W + xx) * 3;
    for (let c = 0; c < 3; c++) photo[o + c] = Math.round(photo[o + c] * (1 - a) + down[j + c] * a);
    touched++;
  }
  const outFile = path.join(SRC, 'retouched', `slappz-${shot.name}-run02.jpg`);
  await sharp(photo, { raw: { width: PW, height: full.height * Z, channels: 3 } }).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(outFile);
  const thick = (src.h * t.s * t.sy) / K / Z, long = (src.w * t.s) / K / Z;
  console.log(`  ${shot.name}: frame shift ${sx},${sy}; label match ${best.toFixed(3)}; blend came back ${((1 - squeezed) * 100).toFixed(1)}% thin, corrected; tube ${long.toFixed(0)} x ${thick.toFixed(0)} px (${(long / thick).toFixed(2)} : 1, render is ${(src.w / src.h).toFixed(2)} : 1); ${((touched / (PW * full.height * Z)) * 100).toFixed(1)}% of the photo touched -> ${path.relative(ROOT, outFile)}`);
  // Shading alone pulls this well under 1. Under about 0.5 the label was not found.
  if (best < 0.5) console.warn(`  ! ${shot.name}: the label match is weak. Look at the result before using it.`);
  if (Math.abs(squeezed - 1) > 0.06) console.warn(`  ! ${shot.name}: the blend changed the tube's thickness by more than 6%. Blend it again rather than stretch it this far.`);
}

const mode = process.argv[2] ?? 'finish';
fs.mkdirSync(PREVIEW, { recursive: true });
fs.mkdirSync(path.join(SRC, 'retouched'), { recursive: true });
console.log(mode === 'place' ? 'Placing the real render:' : 'Finishing the retouch:');
for (const shot of SHOTS) await (mode === 'place' ? place(shot) : finish(shot));
