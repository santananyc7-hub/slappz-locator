'use client';

import { useEffect } from 'react';

/**
 * THE POINTER — a small pre-roll that trails smoke. SLAPPZ asked for it on 2026-12-30.
 *
 * Read before changing it:
 *
 *   - IT IS A CLIENT-REQUESTED EXCEPTION to CLAUDE.md § BRAND RULE, which bans smoke as a
 *     generic cannabis look. It is a pointer, not a backdrop, and it stays that small.
 *   - OPEN COMPLIANCE QUESTION. New York's adult-use advertising rules restrict depicting
 *     consumption. A lit pre-roll trailing smoke is the nearest thing on this site to that.
 *     SLAPPZ should have it checked before launch; turning it off is one line (ENABLED).
 *   - MOUSE ONLY. It attaches on `(pointer: fine)` and never on reduced motion, so phones,
 *     which is most of the traffic, load this file and do nothing with it.
 *   - THE CURSOR ITSELF IS NATIVE (`cursor: url()` in globals.css), so it tracks the hand
 *     with zero lag and links, buttons and text fields keep their normal cursors. Only the
 *     smoke is script: a few short-lived puffs, capped, no canvas and no library.
 *   - NOT IN /admin. Staff are doing data entry there.
 */
const ENABLED = true;
const MAX_PUFFS = 22;

export function SmokeCursor() {
  useEffect(() => {
    if (!ENABLED || window.location.pathname.startsWith('/admin')) return;

    const fine = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;

    let live = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let attached = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      const moved = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (now - lastT < 42 || moved < 7 || live >= MAX_PUFFS) return;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      const puff = document.createElement('span');
      puff.className = 'smoke-puff';
      puff.style.left = `${e.clientX}px`;
      puff.style.top = `${e.clientY}px`;
      document.body.appendChild(puff);
      live += 1;

      const drift = (Math.random() - 0.5) * 34;
      const rise = 46 + Math.random() * 34;
      const anim = puff.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.5)', opacity: 0.55 },
          {
            transform: `translate(calc(-50% + ${drift}px), calc(-50% - ${rise}px)) scale(${2.6 + Math.random()})`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)' },
      );
      const done = () => {
        puff.remove();
        live -= 1;
      };
      anim.onfinish = done;
      anim.oncancel = done;
    };

    const sync = () => {
      const want = fine.matches && !reduced.matches;
      if (want && !attached) {
        window.addEventListener('pointermove', onMove, { passive: true });
        root.dataset.prerollCursor = '';
        attached = true;
      } else if (!want && attached) {
        window.removeEventListener('pointermove', onMove);
        delete root.dataset.prerollCursor;
        attached = false;
      }
    };

    sync();
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
      window.removeEventListener('pointermove', onMove);
      delete root.dataset.prerollCursor;
      fine.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return null;
}
