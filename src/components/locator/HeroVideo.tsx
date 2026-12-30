'use client';

import { useMediaQuery } from '@/lib/useMediaQuery';

/**
 * Hero ambient loop — the graffiti train rolling along the elevated line.
 *
 * Generated FROM the hero still it sits on top of, so the first frame matches the static
 * image and the handover is invisible. That pairing is the whole trick, and it is also why
 * an earlier loop had to be retired: it had been generated from a DIFFERENT still, so once
 * the hero image changed it would have cross-faded one scene into another.
 *
 * THERE IS ONE PER PHASE now, which is why `src` is a prop rather than a constant in here.
 * It used to be night-only and hardcoded. The caller passes the loop belonging to the frame
 * it is showing — pass the wrong one and you cross-fade night into day, which is the exact
 * failure the paragraph above describes. See SCENE_FRAMES.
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
 * The file is CROSS-FADED, not mirrored. The old SSR clip was a palindrome — the generated
 * clip followed by its own reverse — which works for a car pulling away and breaks for a
 * train, which would visibly change direction halfway through. `scripts/loopify.sh` instead
 * blends the tail back over the head, so `loop` wraps without a cut and the train keeps
 * rolling one way. Do not replace one of these with a raw one-way clip; a hard jump every few
 * seconds in a hero is worse than no motion at all.
 *
 * A consequence of that blend: the loop's first frame is the source clip's TAIL, not its
 * first frame, so it does not match the poster exactly. The 900ms fade-in covers the handover
 * — the train is simply already moving by the time the video is opaque.
 */
export function HeroVideo({ poster, src }: { poster: string; src: string }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  if (!isDesktop || prefersReducedMotion) return null;

  return (
    <video
      key={src}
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
      <source src={src} type="video/mp4" />
    </video>
  );
}
