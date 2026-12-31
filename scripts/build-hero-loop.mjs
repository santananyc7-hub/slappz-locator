/**
 * Hero loop builder — one train, then a quiet street.
 *
 *   node scripts/build-hero-loop.mjs <raw clip.mp4> <out.mp4> [passes=3]
 *
 * The generated clip is five seconds: the train pulls away down the elevated line. Looped
 * as it comes, a train leaves every five seconds, which reads as a GIF rather than a
 * street. A longer clip would have meant paying to generate one. This gets the same result
 * from the clip already on disk.
 *
 * HOW. The camera is locked off, so the only thing that differs between "train" and "no
 * train" is a wedge of night sky above the top girder. The closed loop (scripts/loopify.sh)
 * is played `passes` times, and on every pass after the first that wedge is covered with an
 * empty track. The wet street underneath keeps shimmering throughout, because that part is
 * never covered.
 *
 * THE EMPTY TRACK IS MEASURED, NOT PAINTED. No single frame of the clip has an empty line —
 * the train is still a speck at the far end when it stops. But every pixel in the wedge is
 * train-free for part of the clip, and at night the train is always the brighter thing. So
 * the empty track is, per pixel, the average of the darkest quarter of the frames.
 *
 * THE THREE JOINS:
 *   start of pass 1   loopify opens on a blend: the far-end speck fading out while the
 *                     train fades in upper right. The far end is covered for that second,
 *                     so the cycle opens on an empty line with a train arriving.
 *   end of pass 1     the cover fades in over the last second, so the receding train thins
 *                     out rather than blinking off.
 *   last pass -> 1    covered wedge to covered far end and a train at 0% — the same picture.
 *
 * THE WEDGE IS MEASURED TOO. Every frame was diffed against the last and the maximum kept:
 * the train's footprint is one clean wedge and nothing else above the street changes, so
 * the train lights nothing that would give the cover away. WEDGE is that footprint at
 * 1280x720 with ~15px of margin. A clip from a different still needs a new polygon —
 * re-run the diff, do not reuse this one.
 *
 * Needs ffmpeg on PATH. sharp ships with Next.js (see optimize-brand-image.mjs).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [, , input, output, passesArg = '3'] = process.argv;
if (!input || !output) {
  console.error('Usage: node scripts/build-hero-loop.mjs <raw clip.mp4> <out.mp4> [passes=3]');
  process.exit(1);
}
const { default: sharp } = await import('sharp');

const W = 1280;
const H = 720;
const FPS = 20; // the 24fps render played at 20, so the train takes longer to leave
const FADE = 1; // seconds of tail cross-faded into head by loopify
const passes = Number(passesArg);

/** The train's footprint: along its roofline, round the last car, back along the girder. */
const WEDGE = [
  [100, 395], [320, 296], [480, 225], [640, 149], [800, 70], [900, 22], [960, 6], [1100, 0],
  [1110, 0], [1110, 60],
  [1040, 83], [960, 112], [880, 145], [800, 180], [720, 213], [640, 244], [560, 274],
  [480, 303], [400, 326], [320, 350], [100, 425],
];
const WEDGE_H = 440; // rows that can contain the wedge
const FAR_END = 470; // x left of which only the departing speck ever is, during the blend

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-loop-'));
const ff = (...args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });
const slow = path.join(tmp, 'slow.mp4');
const base = path.join(tmp, 'base.mp4');

// 1. Retime. One source frame per output frame, so nothing is dropped or doubled.
ff('-i', input, '-vf', `setpts=${24 / FPS}*PTS`, '-r', String(FPS), '-an',
  '-c:v', 'libx264', '-crf', '10', '-pix_fmt', 'yuv420p', slow);

// 2. Close the loop, near-lossless: the only lossy encode should be the last one.
execFileSync('sh', ['scripts/loopify.sh', slow, base, String(FADE), String(FPS), '10'], { stdio: 'ignore' });
const frames = Number(
  execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', base]).toString().trim(),
);

// 3. The empty track: per pixel, the mean of the darkest quarter of the source frames.
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', slow, '-vf', `crop=${W}:${WEDGE_H}:0:0`,
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
const frameBytes = W * WEDGE_H * 3;
const n = raw.length / frameBytes;
const keep = Math.max(1, Math.round(n / 4));
const empty = Buffer.alloc(frameBytes);
const order = new Uint16Array(n);
const luma = new Float32Array(n);
for (let p = 0; p < W * WEDGE_H; p++) {
  for (let f = 0; f < n; f++) {
    const o = f * frameBytes + p * 3;
    luma[f] = raw[o] * 0.2126 + raw[o + 1] * 0.7152 + raw[o + 2] * 0.0722;
    order[f] = f;
  }
  order.sort((a, b) => luma[a] - luma[b]);
  let r = 0, g = 0, b = 0;
  for (let k = 0; k < keep; k++) {
    const o = order[k] * frameBytes + p * 3;
    r += raw[o]; g += raw[o + 1]; b += raw[o + 2];
  }
  empty[p * 3] = Math.round(r / keep);
  empty[p * 3 + 1] = Math.round(g / keep);
  empty[p * 3 + 2] = Math.round(b / keep);
}

// 4. Two covers cut from it: the whole wedge, and only its far end.
const maskSvg = (extra) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${WEDGE_H}"><rect width="100%" height="100%" fill="#000"/><polygon points="${WEDGE.map((p) => p.join(',')).join(' ')}" fill="#fff"/>${extra}</svg>`,
);
const cover = async (file, extra = '') => {
  const mask = await sharp(maskSvg(extra)).blur(5).extractChannel(0).raw().toBuffer();
  await sharp(empty, { raw: { width: W, height: WEDGE_H, channels: 3 } })
    .joinChannel(mask, { raw: { width: W, height: WEDGE_H, channels: 1 } })
    .extend({ bottom: H - WEDGE_H, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(file);
};
const full = path.join(tmp, 'full.png');
const far = path.join(tmp, 'far.png');
await cover(full);
await cover(far, `<rect x="${FAR_END}" y="0" width="${W - FAR_END}" height="${WEDGE_H}" fill="#000"/>`);

// 5. Play the loop `passes` times with the covers on.
const still = ['-loop', '1', '-framerate', String(FPS)];
const lastSecond = (frames - FADE * FPS) / FPS;
ff('-stream_loop', String(passes - 1), '-i', base, ...still, '-i', far, ...still, '-i', full,
  '-filter_complex',
  `[1:v]format=rgba[far];` +
  `[2:v]format=rgba,fade=t=in:st=${lastSecond}:d=${FADE}:alpha=1[full];` +
  `[0:v][far]overlay=enable='lt(n,${FADE * FPS + 4})'[a];[a][full]overlay[v]`,
  '-map', '[v]', '-frames:v', String(frames * passes), '-an', '-r', String(FPS),
  '-c:v', 'libx264', '-crf', '31', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output);

fs.rmSync(tmp, { recursive: true, force: true });
const kb = Math.round(fs.statSync(output).size / 1024);
console.log(`${output}: ${passes} x ${frames} frames at ${FPS}fps = ${((frames * passes) / FPS).toFixed(2)}s, ${kb}KB`);
