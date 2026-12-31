import Link from 'next/link';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { HeroScene } from '@/components/locator/HeroScene';
import type { Scene } from '@/lib/scene';

import { PackOrbit } from './PackOrbit';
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
 * THE COMPOSITION
 * ---------------
 * Type on the left, the pack standing just off it, and the right of the frame left to the
 * live scene — the SSR under the elevated line (see HeroScene). The frame's own left third
 * is black, which is where the type sits.
 *
 * A column of cover lines naming the four flavours used to occupy the right. It was added
 * to fill what was then ~60% empty black, and it came out when the live scene went back in:
 * over the scene it printed straight across the truck. Do not put text in the right half
 * of this cover — that half is the subject. The Collection names all four one screen down.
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
export function Cover({
  edition,
  packs,
  scene,
}: {
  edition: Edition;
  packs: Product[];
  /** New York right now — the live scene the cover is printed over. See HeroScene. */
  scene: Scene;
}) {
  return (
    <section
      aria-labelledby="cover-title"
      data-cover
      // `isolate` is load-bearing: HeroScene sits at -z-10, and without a stacking
      // context here it would drop BEHIND this section's own black and never be seen.
      className="grain relative isolate overflow-hidden border-b border-hairline bg-ink"
    >
      {/* THE LIVE SCENE. The cover is printed over New York as it is right now — the SSR
          under the elevated line, a train passing overhead at night, the signage buzzing,
          today's weather. This is the hero SLAPPZ has chosen twice (CLAUDE.md § LIVE HERO),
          and a magazine cover is a photograph with type on it, so the two were never in
          conflict. They only looked it because the redesign had switched the scene off. */}
      <HeroScene scene={scene} />

      {/* SCRIM. Taken from the locator hero's desktop ramp, which was tuned against this
          exact frame for type in the left third — where the cover's type also sits. The
          left third of the source is already black, so this deepens rather than paints.
          Mobile stacks the pack over the type, so it needs a different shape: light across
          the top where the truck is, dark from the middle down where the words are. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 lg:hidden"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.42) 10%, rgba(0,0,0,0.42) 36%, rgba(0,0,0,0.84) 50%, rgba(0,0,0,0.92) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            'linear-gradient(to right, #000 0%, rgba(0,0,0,0.86) 24%, rgba(0,0,0,0.34) 50%, rgba(0,0,0,0.14) 100%), linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.06) 40%, #000 100%)',
        }}
      />
      {/* MASTHEAD RULE. Letterspaced mono, the one place the monospaced voice appears above
          the fold. It reads as issue metadata rather than navigation, which is the point. */}
      {/* A SOLID bar, not type over the photograph. Measured: on the day frame the muted
          folio number fell to 3.27:1 against the sky (needs 4.5), and live weather — fog,
          snow — only lifts the background further. 11px type cannot ride on a frame that
          changes with the clock, so the masthead carries its own ground. */}
      <div className="border-b border-hairline bg-ink">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.28em] text-muted sm:inline">
            SLAPPZ HQ · Queens, New York
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-edition">
            {edition.collection ?? edition.title}
            <span className="text-muted"> · {edition.number}</span>
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-x-6 gap-y-8 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[minmax(0,540px)_auto] lg:justify-start lg:gap-y-0 lg:pb-16 lg:pt-10">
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

          {edition.release === 'coming-soon' && (
            <p className="mt-5 inline-block border border-edition px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-edition lg:mt-6">
              Coming soon
            </p>
          )}

          {edition.standfirst && (
            <p className="mt-3 max-w-[40ch] text-balance text-[clamp(1rem,1.5vw,1.25rem)] leading-snug text-paper/90 lg:max-w-[30ch]">
              {edition.standfirst}
            </p>
          )}

          {/* THE FIVE-SECOND BAR. An audit on 2026-12-30 found the locator 5.2 screens down
              on a phone, reachable from here only through a 120x20 text link. Someone who
              tapped the Instagram bio link wants a shop, so the cover asks the question
              itself. It is a plain GET form: the server already resolves /?q= into results
              (page.tsx), so this works before hydration and without JavaScript, and lands
              on #locator with the answer rendered. No geolocation is requested here. */}
          <form action="/#locator" method="get" role="search" className="mt-6 flex max-w-[26rem] lg:mt-7">
            <label htmlFor="cover-zip" className="sr-only">
              ZIP code or neighborhood
            </label>
            <input
              id="cover-zip"
              name="q"
              type="search"
              required
              autoComplete="postal-code"
              enterKeyHint="search"
              placeholder="ZIP or neighborhood"
              className="h-14 min-w-0 flex-1 border border-r-0 border-hairline-strong bg-ink/80 px-4 text-base text-paper placeholder:text-muted focus:border-acid focus:outline-none"
            />
            <button
              type="submit"
              className="h-14 shrink-0 bg-acid px-5 text-sm font-extrabold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-paper"
            >
              Find a shop
            </button>
          </form>

          <Link
            href="#collection"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.1em] text-paper underline decoration-edition decoration-2 underline-offset-[6px] transition-colors hover:text-edition"
          >
            See the new lineup
            <span aria-hidden="true">↓</span>
          </Link>
        </div>

        {/* --------------------------------------------------------------- PACK */}
        <div className="relative order-1 lg:order-2 lg:-ml-10">
          {/* All four tubes, orbiting in real CSS 3D. See PackOrbit for why this is built
              from the real renders rather than generated. */}
          <PackOrbit packs={packs} />
        </div>

      </div>
    </section>
  );
}
