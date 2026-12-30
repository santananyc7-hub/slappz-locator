'use client';

import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

/**
 * SCROLL REVEAL — the only JavaScript in the motion system.
 *
 * SLAPPZ asked for motion that stops someone scrolling. Nearly all of it is CSS
 * (see the MOTION SYSTEM block in globals.css); this exists because CSS alone
 * cannot yet tell, portably, that an element has entered the viewport.
 * `animation-timeline: view()` would do it with no JS at all, but it is still
 * missing from Safari, and Safari is most of this site's traffic — CLAUDE.md
 * § MOBILE-FIRST names the Instagram in-app browser as the primary runtime.
 *
 * So: one IntersectionObserver that sets one attribute and disconnects. No
 * scroll listener, no requestAnimationFrame loop, nothing running after the
 * element has been seen. A scroll library here would have been a real
 * dependency for the same effect — § PERFORMANCE says that needs an argument,
 * and there isn't one.
 *
 * It fails OPEN. No IntersectionObserver, JS broken, or the effect never fires
 * — the element is shown. Content that is invisible until a script runs is a
 * blank page, and this is a retail site.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
  delay = 0,
  variant = 'rise',
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Stagger, in ms. Keep under ~240 — longer reads as a page that is loading. */
  delay?: number;
  /** 'rise' for body and cards, 'lift' for section headlines (further, slower). */
  variant?: 'rise' | 'lift';
}) {
  const ref = useRef<HTMLElement>(null);
  const attr = variant === 'lift' ? 'data-reveal-lift' : 'data-reveal';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const show = () => el.setAttribute(attr, 'shown');

    // Fail open on anything unexpected, and skip the work entirely for someone
    // who has asked for less motion — the CSS already shows them the content.
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show();
            observer.disconnect();
          }
        }
      },
      // Fires a little before the element is fully in view, so the movement is
      // finishing as it arrives rather than starting.
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [attr]);

  const props = {
    ref,
    className,
    [attr]: '',
    style: delay ? { transitionDelay: `${delay}ms` } : undefined,
  };

  return <Tag {...props}>{children}</Tag>;
}
