'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';

import type { Edition, Product } from '@/lib/types';

/**
 * THE COLLECTION
 *
 * One pack at a time, large, with the edition's other packs switchable by name, arrow,
 * keyboard or swipe. The feature well of the issue.
 *
 * ARIA: this is a TABLIST, not a carousel widget. "Switch by name" is literally what tabs
 * are, and the pattern gives correct semantics and expected keyboard behaviour without
 * inventing anything — Left/Right/Home/End move between packs, and the panel is labelled by
 * the active tab. A bespoke carousel role would have to re-announce all of that badly.
 *
 * URL: the active pack is written to `?pack=<slug>` with `replaceState`, so a pack is
 * linkable and the back button is not filled with one entry per arrow press. It is read back
 * on mount, which makes a shared link land on the right pack. `replaceState` rather than the
 * Next router because this changes nothing on the server and a router push would re-render
 * the whole page to move a photograph.
 *
 * IMAGERY: the four deck renders put the tube at identical coordinates in every frame, so a
 * cross-fade between them holds the pack perfectly still and only the label changes. That is
 * why this is a fade and not a slide — a slide would throw away the one property the source
 * assets happen to have.
 *
 * SPECIFICATIONS are whatever is printed on the pack and nothing else — format and strain
 * type. No potency, no effects, no terpenes. See products.ts for why that is a compliance
 * boundary and not an oversight.
 */
export function Collection({
  edition,
  packs,
  initialSlug,
}: {
  edition: Edition;
  packs: Product[];
  /**
   * `?pack=` as the SERVER saw it. Resolved there rather than read from `window` in an
   * effect, for two reasons: a shared link renders the right pack in the first HTML instead
   * of flashing the first one, and setting state from an effect is what
   * `react-hooks/set-state-in-effect` exists to stop.
   */
  initialSlug?: string;
}) {
  const [active, setActive] = useState(() => {
    const i = packs.findIndex((p) => p.slug === initialSlug);
    return i >= 0 ? i : 0;
  });
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Set once the user has actually chosen a pack, so the first paint does not rewrite the URL
  // of someone who merely scrolled past the section.
  const touched = useRef(false);

  /* Deep link out. */
  useEffect(() => {
    if (!touched.current) return;
    const url = new URL(window.location.href);
    url.searchParams.set('pack', packs[active].slug);
    window.history.replaceState(null, '', url);
  }, [active, packs]);

  const go = useCallback(
    (next: number, focus = false) => {
      touched.current = true;
      const i = (next + packs.length) % packs.length;
      setActive(i);
      if (focus) tabRefs.current[i]?.focus();
    },
    [packs.length],
  );

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number | undefined> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: packs.length - 1,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    go(next, true);
  };

  /* Swipe. Pointer events cover touch and pen; a 40px threshold is past the accidental-drag
     range but well inside a deliberate flick. Horizontal intent only, so a vertical scroll
     that wanders sideways never changes the pack. */
  const down = useRef<{ x: number; y: number } | null>(null);
  const swipedAt = useRef(0);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!down.current) return;
    const dx = e.clientX - down.current.x;
    const dy = e.clientY - down.current.y;
    down.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
    swipedAt.current = Date.now();
    go(dx < 0 ? active + 1 : active - 1);
  };

  const current = packs[active];

  return (
    <section id="collection" aria-labelledby={`${baseId}-h`} className="border-b border-hairline bg-ink">
      <div className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 lg:py-24">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5 lg:mb-14">
          <h2 id={`${baseId}-h`} className="display text-[clamp(2rem,5vw,3.75rem)] text-paper">
            The new lineup
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-edition">
            {edition.collection ?? edition.title} · {String(packs.length).padStart(2, '0')} flavors
          </span>
        </header>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-12">
          {/* ------------------------------------------------------------ PACK */}
          {/* Height-first, same reason as the cover: a 0.31-aspect tube constrained by width
              is taller than the viewport. The fixed height also means the four packs occupy
              exactly the same box, which is what lets them cross-fade without a reflow. */}
          <div
            className="pack-flow relative mx-auto h-[clamp(300px,46vh,420px)] w-full touch-pan-y lg:h-[clamp(440px,64vh,640px)]"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          >
            {/* COVERFLOW. The four tubes stand in one 3D row: the chosen one square to the
                camera, its neighbours turned away and set back, the far one waiting behind.
                This replaced a cross-fade that only ever showed one pack, which meant the
                range was never seen as a range. `--o` is each tube's signed distance from
                the active one, wrapped to the short way round; all of the geometry hangs
                off it in globals.css § PACK FLOW. Tapping a side tube selects it — a
                pointer convenience only, since the tablist below is the real control and
                these are hidden from assistive tech unless active. */}
            {packs.map((p, i) => {
              const n = packs.length;
              let o = i - active;
              if (o > n / 2) o -= n;
              if (o <= -n / 2) o += n;
              const behind = Math.abs(o) > 1;
              return (
                <div
                  key={p.slug}
                  className="pack-flow-item"
                  data-behind={behind || undefined}
                  style={{ '--o': o, '--ao': Math.abs(o) } as CSSProperties}
                  onClick={() => {
                    if (i === active || Date.now() - swipedAt.current < 350) return;
                    go(i);
                  }}
                >
                  <Image
                    src={`/brand/slappz/product/run02/${p.slug}-pack.webp`}
                    alt={i === active ? `SLAPPZ ${p.name}, ${p.format} pre-roll` : ''}
                    width={350}
                    height={1320}
                    sizes="(min-width: 1024px) 190px, 110px"
                    aria-hidden={i !== active}
                    className="h-full w-auto"
                  />
                </div>
              );
            })}
          </div>

          {/* ------------------------------------------------------------ DETAIL */}
          <div>
            {/* Counter. Tabular figures so 01/04 and 04/04 occupy the same width and the
                counter does not twitch as you move through the range. */}
            <p className="mb-5 font-mono text-sm tracking-[0.2em] text-muted tabular-nums">
              <span className="text-edition">{String(active + 1).padStart(2, '0')}</span>
              <span className="mx-1.5 text-hairline-strong">/</span>
              {String(packs.length).padStart(2, '0')}
            </p>

            <h3 className="display text-[clamp(2.25rem,6vw,4.5rem)] text-paper">{current.name}</h3>

            {/* THE STRAIN PLATE — lifted from SLAPPZ's own Z-Bomb key art on @slappz_hq,
                where the strain name sits over a violet-to-magenta bar and a lemon plate
                reading "HYBRID PREROLL". It is the brand's existing lockup for exactly this
                pair of facts, so the site uses it rather than inventing a third treatment.
                The lemon is the same token the pack's own strain tab was sampled to. */}
            {current.strainType && (
              <div className="mt-4 inline-flex flex-col items-start">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-full min-w-[8rem] bg-linear-to-r from-violet to-magenta"
                />
                <span className="bg-edition px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink">
                  {current.strainType} · {current.format} Pre-roll
                </span>
              </div>
            )}

            {current.tagline && (
              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-paper/85">{current.tagline}</p>
            )}

            <div className="mt-8">
              {current.soldOut ? (
                // Sold out is a BRAND statement, so it does not send anyone to the locator to
                // hunt for something SLAPPZ has said is not in distribution.
                <p className="inline-flex items-center gap-2 border border-hairline-strong px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-muted">
                  <span aria-hidden="true">●</span> Sold out
                </p>
              ) : edition.release === 'coming-soon' ? (
                // Not yet on a shelf by SLAPPZ's own account (see editions.ts), so this does
                // not say "Find Z-Bomb". It says the true thing and still sends people to the
                // shops that carry the brand.
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <p className="inline-flex items-center border border-edition px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-edition">
                    Coming soon
                  </p>
                  <Link
                    href="#locator"
                    className="group block-shadow block-press block-lift inline-flex min-h-12 items-center gap-2 bg-acid px-6 text-sm font-extrabold uppercase tracking-[0.1em] text-ink"
                  >
                    Shops that carry SLAPPZ
                    <span aria-hidden="true" className="arrow-step">
                      →
                    </span>
                  </Link>
                </div>
              ) : (
                <Link
                  href="#locator"
                  className="chip-cut inline-flex items-center gap-2 bg-acid px-7 py-4 text-sm font-extrabold uppercase tracking-[0.1em] text-ink transition-transform duration-200 ease-slappz hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
                >
                  Find {current.name}
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>

            {/* ------------------------------------------------------- SWITCHER */}
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous flavor"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-hairline-strong text-paper transition-[color,border-color,transform] duration-100 hover:border-edition hover:text-edition active:translate-y-0.5 active:bg-edition active:text-ink"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next flavor"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-hairline-strong text-paper transition-[color,border-color,transform] duration-100 hover:border-edition hover:text-edition active:translate-y-0.5 active:bg-edition active:text-ink"
              >
                <span aria-hidden="true">→</span>
              </button>

              <div
                role="tablist"
                aria-label={`${edition.title} flavors`}
                onKeyDown={onTabKeyDown}
                className="order-first grid w-full grid-cols-2 sm:order-none sm:ml-2 sm:inline-flex sm:w-auto"
              >
                {packs.map((p, i) => (
                  <button
                    key={p.slug}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    type="button"
                    id={`${baseId}-tab-${i}`}
                    aria-selected={i === active}
                    aria-controls={`${baseId}-panel`}
                    // Roving tabindex: one stop for the whole list, then arrows inside it.
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => go(i)}
                    className={[
                      // Segmented control: one bordered strip, the chosen segment filled. A
                      // filled segment is a state you can see at arm's length; the underline
                      // it replaced was not.
                      '-ml-px -mt-px inline-flex min-h-11 items-center justify-center border px-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors',
                      i === active
                        ? 'relative z-10 border-edition bg-edition text-ink'
                        : 'border-hairline-strong text-muted hover:text-paper active:bg-surface',
                    ].join(' ')}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* The panel the tabs control. The pack image and detail above are its content;
                this wrapper exists so `aria-controls` points at something real and changes
                are announced once rather than per element. */}
            <div
              id={`${baseId}-panel`}
              role="tabpanel"
              aria-live="polite"
              aria-labelledby={`${baseId}-tab-${active}`}
              className="sr-only"
            >
              {current.name}, {current.format}
              {current.strainType ? `, ${current.strainType}` : ''}. {active + 1} of {packs.length}.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
