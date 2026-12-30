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
 *   1. DESKTOP ONLY. Mobile keeps the still. The clip is real weight on cell data, and the
 *      phone hero is art-directed to a portrait crop this landscape clip does not match.
 *   2. NEVER on `prefers-reduced-motion: reduce`. The element is not rendered at all rather
 *      than hidden — a hidden <video> still downloads and decodes.
 *   3. It mounts AFTER hydration and sits over the static image, so it can never delay LCP.
 *      The image is what paints; this is decoration arriving later.
 *   4. `preload="none"`, so it costs nothing until the browser chooses to fetch it.
 *
 * THE FILE IS NOT A PALINDROME, whatever this comment said before 2026-12-30. Measured by
 * sampling mirrored frame pairs and diffing them: t=0 against t=9.166 comes back at 0.74
 * mean absolute difference, so the loop point is clean — but t=1.5 against t=7.666 is 5.15
 * and t=3.0 against t=6.166 is 3.19, which a mirrored file could not produce. It is a
 * one-way clip whose first and last frames happen to match.
 *
 * That matters because the train overhead moves in one direction. A genuinely mirrored file
 * would run it backwards for half of every cycle. Any replacement must keep this property:
 * loop cleanly WITHOUT mirroring — `scripts/loopify.sh` does it by cross-fading the tail
 * into the head. Do not "restore" the mirroring described by the old comment.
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
      <source src="/brand/slappz/campaign/hero-ssr-loop.mp4" type="video/mp4" />
    </video>
  );
}
