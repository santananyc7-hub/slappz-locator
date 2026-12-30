'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * COUNT-UP — the hero's stat numbers running up from zero when they are seen.
 *
 * The reference sites SLAPPZ sent all put hard numbers over the hero image and
 * animate them. The number here is real: the shop count comes from the retailer
 * data and cannot drift (§ RETAILER RULES).
 *
 * Three things keep this honest rather than decorative:
 *
 * - It renders the FINAL value in the server HTML. The count is a fact about
 *   coverage, so a crawler, a reader with JS off, and the first paint all show
 *   27, not 0. The animation only ever runs on top of an already-correct number.
 * - It is announced once, not sixty times. The ticking value is aria-hidden and
 *   a visually-hidden span carries the real figure, so a screen reader is not
 *   read a counter.
 * - It does not run at all under reduced motion.
 */
export function CountUp({
  to,
  duration = 1100,
  className,
}: {
  to: number;
  duration?: number;
  className?: string;
}) {
  // Starts at the true value, so SSR and no-JS are correct. The effect drops it
  // to 0 only once it knows it is going to animate.
  const [value, setValue] = useState(to);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          // Ease out — fast off the mark, settling onto the real figure.
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(Math.round(eased * to));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        setValue(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{value}</span>
      <span className="sr-only">{to}</span>
    </span>
  );
}
