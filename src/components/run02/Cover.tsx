import Image from 'next/image';
import Link from 'next/link';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import type { Edition, Product } from '@/lib/types';

/**
 * THE COVER
 *
 * The homepage's first screen, treated as the cover of an issue. Three jobs: name the
 * edition, show the actual pack, and send the visitor into the collection.
 *
 * WHY IT IS TYPE-LED
 * ------------------
 * The brief asks for "an actual package on a brushed steel surface under hard side light".
 * No such photograph exists — the only package imagery SLAPPZ has supplied is the R9 deck's
 * studio renders on a pale seamless. The brief's own fallback covers this exactly: "If Run 02
 * photos are missing, build a deliberate type-led cover using the official mark and edition
 * number." So the monumental type carries the composition and the real pack stands in it.
 *
 * It IS a real pack — cut from the deck at native resolution and keyed off its backdrop by
 * scripts/build-run02-packs.mjs, never redrawn. A brushed-steel shot is on the shot list.
 *
 * THE COMPOSITION — THREE ZONES
 * -----------------------------
 * Type left, pack centre, cover lines right. The middle and right columns both exist because
 * of a measured problem rather than a preference:
 *
 *   - A two-column cover left ~60% of a 1440 viewport as empty black, because the numeral
 *     only fills ~354px however large it is set (it is capped by viewport HEIGHT, see below).
 *     Cover lines are what a magazine actually puts in that space, and they give the four
 *     flavours presence on the first screen without needing a second image.
 *   - The pack gets its own column so it can sit tight against the numeral without landing
 *     on the standfirst, which is what happened when it was pulled across with a margin.
 *
 * SIZED TO THE FOLD. Both type sizes clamp against `vh` as well as `vw`. Sized on width
 * alone the numeral reached 384px at 1440x900 and pushed "Explore Run 02" — the one element
 * the brief says must have priority — below the fold.
 *
 * The numeral is `aria-hidden` and the accessible name lives on the sr-only h1, so a screen
 * reader hears "Run 02" once rather than "Run 0 2 0 2".
 *
 * `.cover-numeral` carries the signature transition — see globals.css § EDITION TRANSITION.
 * It is CSS scroll-driven, so it costs no JavaScript and simply does not run where
 * `animation-timeline` is unsupported.
 *
 * NO SEARCH, NO MAP, by instruction. FIND A STORE is here and FIND SLAPPZ is still first in
 * the nav, so Locations stays one tap away (CLAUDE.md § NORTH STAR).
 */
export function Cover({ edition, packs }: { edition: Edition; packs: Product[] }) {
  const hero = packs[0];

  return (
    <section
      aria-labelledby="cover-title"
      className="relative overflow-hidden border-b border-hairline bg-ink"
    >
      {/* MASTHEAD RULE. Letterspaced mono, the one place the monospaced voice appears above
          the fold. It reads as issue metadata rather than navigation, which is the point. */}
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 border-b border-hairline px-5 py-3 sm:px-8">
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.28em] text-muted sm:inline sm:text-[11px]">
          SLAPPZ HQ · Queens, New York
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-edition sm:text-[11px]">
          {edition.collection ?? edition.title}
          <span className="text-muted"> · {edition.number}</span>
        </span>
      </div>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-x-6 gap-y-8 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[minmax(0,540px)_auto_minmax(0,1fr)] lg:gap-y-0 lg:pb-16 lg:pt-10">
        {/* ---------------------------------------------------------------- TYPE */}
        <div className="relative z-10 order-2 lg:order-1">
          <h1 id="cover-title" className="sr-only">
            SLAPPZ {edition.title}
          </h1>

          {/* `hero` is the only size that sets next/image priority, and this mark is above
              the fold. `decorative` because the sr-only h1 already spells the name — without
              it a screen reader hears "SLAPPZ HQ" twice before reaching the edition. */}
          <SlappzWordmark size="hero" decorative className="mb-4 lg:mb-5" />

          <div aria-hidden="true" className="select-none">
            <span className="display block text-[clamp(2.75rem,min(9vw,11vh),7rem)] leading-[0.82] text-paper">
              Run
            </span>
            {/* The numeral. Oversized past the point of comfort — this is the element the
                whole cover is built around, and the one the next spread catches. */}
            <span className="cover-numeral display block text-[clamp(6rem,min(25vw,33vh),18rem)] leading-[0.76] text-edition">
              {edition.number}
            </span>
          </div>

          {edition.standfirst && (
            <p className="mt-5 max-w-[40ch] text-balance text-[clamp(1rem,1.5vw,1.25rem)] leading-snug text-paper/90 lg:mt-6">
              {edition.standfirst}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 lg:mt-7">
            <Link
              href="#collection"
              className="chip-cut inline-flex items-center gap-2 bg-acid px-7 py-4 text-sm font-extrabold uppercase tracking-[0.1em] text-ink transition-transform duration-200 ease-slappz hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
            >
              Explore {edition.title}
              <span aria-hidden="true">→</span>
            </Link>
            {/* Locations stays one tap from the cover, as the brief requires, but visually
                subordinate so "Explore Run 02" keeps the priority it was given. */}
            <Link
              href="#locator"
              className="text-sm font-semibold uppercase tracking-[0.1em] text-paper underline decoration-edition decoration-2 underline-offset-[6px] transition-colors hover:text-edition"
            >
              Find a store
            </Link>
          </div>
        </div>

        {/* --------------------------------------------------------------- PACK */}
        <div className="relative order-1 lg:order-2 lg:-ml-10">
          {hero && (
            /* SIZED BY HEIGHT, NOT WIDTH. The tube is 350x1320 — a 0.27 aspect. Constrained
               by width at any size that reads as "large" it becomes a thousand pixels tall
               and pushes the entire cover off screen. Height-first with `w-auto` is the only
               sizing that behaves for an object this slender. */
            <div className="relative mx-auto flex h-[clamp(220px,34vh,340px)] justify-center lg:h-[clamp(380px,58vh,560px)]">
              <Image
                src={`/brand/slappz/product/run02/${hero.slug}-pack.webp`}
                alt={`SLAPPZ ${hero.name}, ${hero.format} pre-roll`}
                width={350}
                height={1320}
                priority
                sizes="(min-width: 1024px) 200px, 110px"
                className="h-full w-auto"
              />
              {/* The pool of light the deck render does not have, thrown under the tube as
                  the brief's hard side light implies. Pure CSS, no asset. */}
              <div
                aria-hidden="true"
                className="absolute inset-x-[-80%] bottom-[-2%] -z-10 h-[6%] rounded-[50%] blur-xl"
                style={{
                  background:
                    'radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,0.14), transparent 70%)',
                }}
              />
            </div>
          )}
        </div>

        {/* -------------------------------------------------------- COVER LINES */}
        {/* What a magazine prints down the side of a cover. Here they are the edition's four
            flavours, so the first screen names everything in the run without a second
            photograph. Hidden below lg: on a phone the cover is the masthead, the pack and
            the action, and a list of four would push the CTA off the fold. */}
        <ul className="order-3 hidden self-center border-l border-hairline pl-6 lg:block">
          {packs.map((p, i) => (
            <li key={p.slug} className="border-b border-hairline py-3 last:border-b-0">
              <Link href="#collection" className="group block">
                <span className="font-mono text-[10px] tabular-nums text-edition">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="display mt-1 block text-[clamp(1rem,1.5vw,1.5rem)] text-paper transition-colors group-hover:text-edition">
                  {p.name}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                  {p.strainType} · {p.format}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
