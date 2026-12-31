'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * FIND BAR — the locator, one thumb away, on a phone.
 *
 * The homepage is led by the edition, which puts the locator a few screens down. On a
 * desktop the nav carries FIND SLAPPZ the whole way; on a phone the nav is behind a menu
 * button, so between the cover and the locator there was no visible route to the one thing
 * most visitors came for. This is that route: a single bar pinned to the bottom of the
 * screen, phones only.
 *
 * It is deliberately quiet about when it shows:
 *
 *   - NOT over the cover. The cover has its own ZIP box; two asks in one screen is noise.
 *   - NOT while the locator is on screen. It would be pointing at the thing you are using.
 *   - NOT over the footer, which it would otherwise sit on top of.
 *
 * While hidden it is `inert`, so it is out of the tab order and the accessibility tree as
 * well as off screen. It is a link, not a form: a pinned text field drags the keyboard up
 * over the page on every stray tap.
 *
 * IntersectionObserver rather than a scroll listener — nothing runs per frame.
 */
export function FindBar() {
  const [seen, setSeen] = useState({ cover: true, locator: false, footer: false });

  useEffect(() => {
    const targets: [keyof typeof seen, Element | null][] = [
      ['cover', document.querySelector('[data-cover]')],
      ['locator', document.getElementById('locator')],
      ['footer', document.querySelector('footer')],
    ];
    const io = new IntersectionObserver((entries) => {
      setSeen((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          const hit = targets.find(([, el]) => el === e.target);
          if (hit) next[hit[0]] = e.isIntersecting;
        }
        return next;
      });
    });
    for (const [, el] of targets) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  const show = !seen.cover && !seen.locator && !seen.footer;

  return (
    <div
      inert={!show}
      className={[
        'fixed inset-x-0 bottom-0 z-30 border-t border-hairline-strong bg-ink/95 px-4 pt-3 lg:hidden',
        'pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        'transition-transform duration-300 ease-slappz motion-reduce:transition-none',
        show ? 'translate-y-0' : 'translate-y-full',
      ].join(' ')}
    >
      <Link
        href="/#locator"
        className="group flex h-12 items-center justify-center gap-2 bg-acid text-sm font-extrabold uppercase tracking-[0.1em] text-ink transition-colors active:bg-edition"
      >
        Find a shop near you
        <span aria-hidden="true" className="arrow-step">
          →
        </span>
      </Link>
    </div>
  );
}
