'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The hero drifts against the cursor.
 *
 * The interactive half of the hero's motion: the loop and the neon run on their own, this
 * one answers the visitor. The scene leans a few pixels the other way from the pointer, so
 * the street has a little depth and the frame stops reading as a flat photograph.
 *
 * Constraints, all of them for the same reason as HeroVideo's — the primary runtime is a
 * phone inside the Instagram in-app browser (CLAUDE.md § PERFORMANCE):
 *
 *   1. POINTER DEVICES ONLY, via `(pointer: fine)`. A touch screen has no hovering cursor to
 *      track, so on a phone this attaches nothing at all — no listener, no rAF, no work. The
 *      phone's motion comes from the neon layer instead, which is pure CSS.
 *   2. NEVER on `prefers-reduced-motion: reduce`. Checked before the listener is attached,
 *      and the transform is cleared if the preference changes while the page is open.
 *   3. It renders its children either way. This wrapper NEVER gates what is inside it — the
 *      hero frame itself is in here, and a decoration must not be able to unmount the LCP
 *      element. Failure mode if this is ever "simplified": a blank hero.
 *   4. Transform only, written inside rAF, listener passive. No layout, no paint, one
 *      composited property.
 *
 * The scale is not decoration. Drifting a cover-cropped image by N px would pull its edge
 * into frame on the side it moves away from; 1.04 is the smallest scale that keeps MAX_SHIFT
 * covered on both axes.
 */

/** Pixels of drift at full deflection. Small on purpose — this should be felt, not watched. */
const MAX_SHIFT = 10;
const SCALE = 1.04;

export function HeroParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fine = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frame = 0;
    let attached = false;

    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        // Deflection from the centre of the viewport, -1..1 on each axis.
        const dx = (e.clientX / window.innerWidth) * 2 - 1;
        const dy = (e.clientY / window.innerHeight) * 2 - 1;
        // Negative: the scene leans AWAY from the cursor, which is what reads as parallax.
        el.style.transform = `scale(${SCALE}) translate3d(${-dx * MAX_SHIFT}px, ${-dy * MAX_SHIFT}px, 0)`;
      });
    };

    const sync = () => {
      const want = fine.matches && !reduced.matches;
      if (want && !attached) {
        window.addEventListener('pointermove', onMove, { passive: true });
        el.style.willChange = 'transform';
        el.style.transition = 'transform 400ms cubic-bezier(0.2, 0, 0, 1)';
        attached = true;
      } else if (!want && attached) {
        window.removeEventListener('pointermove', onMove);
        // Hand the frame back exactly as it was, so turning the preference on mid-visit
        // leaves no residual offset or stale compositor hint.
        el.style.transform = '';
        el.style.willChange = '';
        el.style.transition = '';
        attached = false;
      }
    };

    sync();
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      fine.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      {children}
    </div>
  );
}
