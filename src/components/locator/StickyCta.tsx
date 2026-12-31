'use client';

import { useEffect, useState } from 'react';

import { CrosshairIcon, NavIcon } from '@/components/brand/Icons';
import { directionsUrl } from '@/lib/geo';
import { track } from '@/lib/analytics';
import { directionsBar } from '@/lib/pinnedBar';
import { useFieldFocus } from '@/lib/useFieldFocus';
import type { Retailer, RetailerResult } from '@/lib/types';

/**
 * Mobile sticky CTA.
 *
 * Appears only once the hero search has scrolled away, so it never competes with the real
 * search box. Its label follows intent: before a shop is chosen it takes you back to search;
 * after, it becomes the single action that matters — directions.
 *
 * Mobile only; on desktop the split layout keeps both permanently in view.
 */
export function StickyCta({
  target,
  findRoute = true,
}: {
  target: Retailer | RetailerResult | null;
  /** Offer "find SLAPPZ near me" before a shop is chosen. Off on the homepage, where
      FindBar already does that job for the whole page. */
  findRoute?: boolean;
}) {
  const [past, setPast] = useState(false);
  const [quiet, setQuiet] = useState(false);
  // Out of the way while the customer is typing — see useFieldFocus.
  const typing = useFieldFocus();
  const visible = past && !quiet && !typing && (Boolean(target) || findRoute);

  // Tell FindBar when this bar is up with a shop in it, so the two never stack.
  const withShop = visible && Boolean(target);
  useEffect(() => {
    directionsBar.set(withShop);
    return () => directionsBar.set(false);
  }, [withShop]);

  useEffect(() => {
    // Watch the HERO, not the locator wrapper — the wrapper spans the whole page and only
    // leaves the viewport at the very bottom, which would keep this bar hidden forever.
    const hero = document.getElementById('locator-hero');
    if (!hero) return;

    // The hero's distance from the top of the document. Measured once and on resize rather
    // than on every scroll tick, so scrolling never forces a layout.
    let threshold = 0;
    const measure = () => {
      threshold = hero.getBoundingClientRect().bottom + window.scrollY;
      update();
    };
    const update = () => setPast(window.scrollY > threshold);

    measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);

    // The hero changes height when results arrive (the "showing spots near…" line appears),
    // so re-measure when it does.
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(hero);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
      resizeObserver.disconnect();
    };
  }, []);

  // Two places this bar must not sit, both below the locator on the homepage: the request
  // form (it would cover the submit button) and the footer (a pinned bar over the last
  // screen of a page hides the legal lines for good — there is nowhere left to scroll to).
  useEffect(() => {
    const zones = [document.getElementById('pull-up'), document.querySelector('footer')].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );
    if (zones.length === 0) return;

    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target);
        else inView.delete(e.target);
      }
      setQuiet(inView.size > 0);
    });
    zones.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`tone-ink fixed inset-x-0 bottom-0 z-50 border-t-2 border-acid p-3 pr-4 transition-[translate,visibility] duration-200 motion-reduce:transition-none lg:hidden ${
        visible ? 'visible translate-y-0' : 'invisible translate-y-full'
      }`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      aria-hidden={!visible}
      inert={!visible ? true : undefined}
    >
      {target ? (
        <a
          href={directionsUrl(target)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('directions_click', { retailer: target.slug, placement: 'sticky' })}
          className="btn w-full"
        >
          <NavIcon size={17} className="shrink-0" />
          <span className="min-w-0 truncate">GET DIRECTIONS — {target.name}</span>
        </a>
      ) : (
        <a
          href="#locator"
          className="btn w-full"
        >
          <CrosshairIcon size={17} />
          FIND SLAPPZ NEAR ME
        </a>
      )}
    </div>
  );
}
