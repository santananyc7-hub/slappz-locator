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
 * The file is a palindrome — the generated clip followed by its own reverse — so `loop`
 * returns to frame one with no visible cut. Do not replace it with a one-way clip without
 * re-mirroring it; a hard jump every few seconds in a hero is worse than no motion at all.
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
