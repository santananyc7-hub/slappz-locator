/**
 * Phone cut of the hero — built from the wide frame, not generated separately.
 *
 *   node scripts/build-hero-phone-cut.mjs
 *
 * WHY THIS EXISTS. The first low-angle phone frames were separate 2:3 generations with the
 * truck in the middle of the picture. On the Run 02 cover the middle of a phone is where the
 * four tubes stand, so the truck was hidden behind the product and the train sat behind the
 * headline under the scrim. Nothing was wrong with the picture; there was no room for it.
 *
 * So the phone now gets the WIDE frame at full viewport width across the top of the cover —
 * train upper right, truck right, logo over the dark left, exactly the desktop arrangement —
 * and the type and tubes start underneath it. Cover.tsx reserves that band (--band, 43vw).
 *
 * WHAT IS BELOW THE BAND. A phone cover is far taller than a 16:9 frame, so the street has
 * to carry on downwards behind the headline and the tubes. It is the frame's own bottom
 * rows, stretched: each row further down the canvas reads a row a little nearer the bottom
 * of the frame, approaching the last row and never passing it. The stretch starts with a
 * slope of exactly 1, so there is no line where the photograph stops and the stretch
 * begins, and every reflection stays in the column it started in. It then darkens and
 * softens with distance and is black by the bottom edge, so the picture can simply end:
 * the cover behind it is black too, and HeroScene never has to stretch it to fit.
 *
 * THE FRAME IS NOT CROPPED AT THE TOP. The nearest train car sits in the top 4-10% of the
 * frame; a crop to pull the truck up would cut the train off. Canvas is 1000 wide, so
 * 10px = 1vw: the frame is the top 56.3vw, the truck's wheels are at ~44vw, and that is
 * where Cover.tsx's --band comes from. HeroScene sizes the neon layer to the same 56.25vw.
 *
 * Sources are the wide masters in /brand/source/generated. Output replaces nothing the
 * desktop uses.
 */
import path from 'node:path';

const { default: sharp } = await import('sharp');

const W = 1000;
const FRAME_H = 563; // 16:9 at 1000 wide
const H = 2300; // 2.3x the width: taller than the cover on any phone
const STRETCH_FROM = 462; // row where the stretch takes over (just under the truck's wheels)

for (const phase of ['night', 'golden', 'day']) {
  const src = path.resolve(`brand/source/generated/hero-ssr-low-${phase}-wide.webp`);
  const out = path.resolve(`public/brand/slappz/campaign/hero-ssr-low-${phase}-phone.webp`);
  const frame = await sharp(src).resize(W, FRAME_H, { fit: 'cover' }).removeAlpha().raw().toBuffer();

  const last = FRAME_H - 1;
  const span = last - STRETCH_FROM;
  const canvas = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    // Identity down to the hand-over, then ease toward the last row. d/dy is 1 at the join.
    const row = y <= STRETCH_FROM ? y : last - span * Math.exp(-(y - STRETCH_FROM) / span);
    const r0 = Math.min(last, Math.floor(row));
    const r1 = Math.min(last, r0 + 1);
    const f = row - r0;
    // Fade with distance from the band: full at the join, black at the bottom edge.
    const t = Math.max(0, y - STRETCH_FROM) / (H - STRETCH_FROM);
    const gain = Math.pow(1 - t, 1.7);
    for (let x = 0; x < W * 3; x++) {
      const v = frame[r0 * W * 3 + x] * (1 - f) + frame[r1 * W * 3 + x] * f;
      canvas[y * W * 3 + x] = Math.round(v * (y <= STRETCH_FROM ? 1 : gain));
    }
  }

  // Soften only the stretched part: a hard stripe is what a smeared row looks like, a soft
  // one is what a reflection on wet asphalt looks like. The photograph above is untouched.
  const top = await sharp(canvas, { raw: { width: W, height: H, channels: 3 } })
    .extract({ left: 0, top: 0, width: W, height: STRETCH_FROM + 60 })
    .png()
    .toBuffer();
  const feather = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${STRETCH_FROM + 60}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="${STRETCH_FROM / (STRETCH_FROM + 60)}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  const mask = await sharp(feather).extractChannel(0).raw().toBuffer();
  const topRgba = await sharp(top).removeAlpha().joinChannel(mask, { raw: { width: W, height: STRETCH_FROM + 60, channels: 1 } }).png().toBuffer();

  const info = await sharp(canvas, { raw: { width: W, height: H, channels: 3 } })
    .blur(7)
    .composite([{ input: topRgba, left: 0, top: 0 }])
    .webp({ quality: phase === 'night' ? 74 : 80, effort: 6 })
    .toFile(out);
  console.log(`${path.basename(out)} ${info.width}x${info.height} ${Math.round(info.size / 1024)}KB`);
}
