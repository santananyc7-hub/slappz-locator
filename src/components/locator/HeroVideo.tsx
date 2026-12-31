'use client';

import { useMediaQuery } from '@/lib/useMediaQuery';

/**
 * Hero ambient loop — the SSR rolling under the elevated line.
 *
 * Generated FROM the hero still it sits on top of, so the first frame matches the static
 * image and the handover is invisible. That pairing is the whole trick, and it is also why
 * an earlier loop had to be retired: it had been generated from a DIFFERENT still, so once
 * the hero image changed it would have cross-faded one scene into another.
 *
 * Four constraints, because this product's primary runtime is a phone inside the Instagram
 * in-app browser (CLAUDE.md § PERFORMANCE):
 *
 *   1. DESKTOP ONLY. Mobile keeps the still. The clip is real weight on cell data, and it
 *      is cut for a full-bleed landscape box, which the phone hero is not.
 *   2. NEVER on `prefers-reduced-motion: reduce`. The element is not rendered at all rather
 *      than hidden — a hidden <video> still downloads and decodes.
 *   3. It mounts AFTER hydration and sits over the static image, so it can never delay LCP.
 *      The image is what paints; this is decoration arriving later.
 *   4. `preload="none"`, so it costs nothing until the browser chooses to fetch it.
 *
 * THE FILE IS NOT A PALINDROME, and must not become one. The train overhead moves in one
 * direction — away from camera, down the line — and a mirrored file would run it backwards
 * for half of every cycle. `scripts/loopify.sh` closes the loop by cross-fading the tail
 * into the head instead.
 *
 * ONE TRAIN, THEN A QUIET STREET. The generated clip is five seconds, and played as it came
 * a train left every five seconds — a GIF, not a street. `scripts/build-hero-loop.mjs`
 * plays the closed loop three times and covers the line with a measured empty track on the
 * second and third, so the file (`hero-ssr-low-loop.mp4`, 2026-12-31) is 15.15s at 20fps:
 * the train arrives and leaves over the first five, and the wet street shimmers on its own
 * for ten. Build it with that script, not with loopify alone.
 *
 * Measured on it: the frame where the cover comes on differs from the one before by 0.09
 * mean absolute, last frame against first by 3.22, and the headline's worst contrast across
 * eleven sampled frames is 14.4:1. It OPENS on empty track with the train fading in where
 * the poster's train sits, which is what makes the hand-off from poster to video read as
 * one picture.
 */
export function HeroVideo({ poster }: { poster: string }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  if (!isDesktop || prefersReducedMotion) return null;

  return (
    <video
      className="absolute inset-0 h-full w-full object-cover object-center motion-safe:animate-[slappz-fade-in_900ms_ease-out_both]"
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src="/brand/slappz/campaign/hero-ssr-low-loop.mp4" type="video/mp4" />
    </video>
  );
}
