'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { directionsBar } from '@/lib/pinnedBar';
import { useFieldFocus } from '@/lib/useFieldFocus';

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
 *   - NOT over NAME THE AREA. That section is a form, and a bar pointing somewhere else
 *     has no business sitting on top of the submit button.
 *   - NOT while a field has focus. With a keyboard up a bottom-pinned bar stops being at
 *     the bottom — see useFieldFocus. SLAPPZ reported exactly that: the bar "detaches and
 *     comes to the middle of the page".
 *
 *   - NOT while the locator's own bar is up with directions to a shop (lib/pinnedBar).
 *
 * Hidden means hidden, not merely slid off the bottom edge: it is `invisible` as well as
 * translated. A phone's toolbar collapsing mid-scroll moves the bottom edge, and a bar
 * parked just below the old one shows up floating above the new one.
 *
 * While hidden it is `inert`, so it is out of the tab order and the accessibility tree as
 * well as off screen. It is a link, not a form: a pinned text field drags the keyboard up
 * over the page on every stray tap.
 *
 * IntersectionObserver rather than a scroll listener — nothing runs per frame.
 */
export function FindBar() {
  const [seen, setSeen] = useState({ cover: true, locator: false, request: false, footer: false });
  const typing = useFieldFocus();
  const directions = useSyncExternalStore(
    directionsBar.subscribe,
    directionsBar.get,
    directionsBar.getServer,
  );

  useEffect(() => {
    const targets: [keyof typeof seen, Element | null][] = [
      ['cover', document.querySelector('[data-cover]')],
      ['locator', document.getElementById('locator')],
      ['request', document.getElementById('pull-up')],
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

  const show = !seen.cover && !seen.locator && !seen.request && !seen.footer && !typing && !directions;

  return (
    <div
      inert={!show}
      className={[
        'tone-ink fixed inset-x-0 bottom-0 z-30 border-t-2 border-acid px-4 pt-3 lg:hidden',
        'pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        'transition-[translate,visibility] duration-300 ease-slappz motion-reduce:transition-none',
        show ? 'visible translate-y-0' : 'invisible translate-y-full',
      ].join(' ')}
    >
      <Link
        href="/#locator"
        className="btn group w-full"
      >
        Find a shop near you
        <span aria-hidden="true" className="arrow-step">
          →
        </span>
      </Link>
    </div>
  );
}
