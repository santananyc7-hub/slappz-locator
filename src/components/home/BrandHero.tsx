import Link from 'next/link';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { ArrowIcon } from '@/components/brand/Icons';
import { HeroVideo } from '@/components/locator/HeroVideo';
import { HeroWeather } from '@/components/locator/HeroWeather';
import { SCENE_FRAMES, type Scene } from '@/lib/scene';

/**
 * BRAND HERO — the top of the page since 2026-12-30, when SLAPPZ asked for a brand page
 * with the store locator at the bottom.
 *
 * WHAT THIS REPLACED, AND THE RULE IT BENDS
 * -----------------------------------------
 * The locator's own photographic hero used to open the page with the ZIP search in it.
 * CLAUDE.md § NAVIGATION VS HOMEPAGE says the locator IS the homepage and stays first, and
 * § NORTH STAR wants someone off an Instagram link to know where to buy within seconds.
 * Moving the search below the fold is a real cost against both, and it is SLAPPZ's call —
 * they asked for it three times, escalating each time.
 *
 * The cost is paid down rather than ignored: FIND A STORE is one of the two buttons in the
 * first screen and jumps straight to the locator, FIND SLAPPZ is the first item in the nav
 * on every breakpoint, and the skip link still targets it. The locator is one tap away from
 * the first screen on a phone — lower, not buried. If the five-second bar is ever measured
 * and missed, this is the first thing to put back.
 *
 * THE IMAGE IS THE SAME ONE
 * -------------------------
 * Same live scene the locator hero used: New York's actual time of day, the weather layer
 * over it, the night loop on desktop. Nothing was regenerated for this — SLAPPZ asked for
 * the same images with a new layout. See CLAUDE.md § LIVE HERO; the rules there (server
 * resolved, fails to night, loop is night-only) are unchanged and still live in lib/scene.
 *
 * The h1 is the real wordmark plus a line that still carries the location language the page
 * title ranks on. It is NOT a second copy of the mark's alt text — see the note in
 * SlappzWordmark about the h1 reading twice.
 */
export function BrandHero({ scene, shopCount }: { scene: Scene; shopCount: number }) {
  const stats = [
    { value: '4', label: 'STRAINS' },
    { value: '1G', label: 'EACH' },
    { value: String(shopCount), label: 'LICENSED SHOPS' },
  ];

  return (
    <section
      id="top"
      className="grain isolate relative overflow-hidden border-b border-hairline"
    >
      <div className="absolute inset-0 -z-10">
        <picture>
          <source media="(min-width: 640px)" srcSet={SCENE_FRAMES[scene.phase].wide} />
          <img
            src={SCENE_FRAMES[scene.phase].tall}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>

        {scene.phase === 'night' && <HeroVideo poster={SCENE_FRAMES.night.wide} />}
        <HeroWeather weather={scene.weather} />

        {/* Scrim. Heavier at the bottom than the locator hero's was, because the type now
            sits low in the frame rather than up in the dark left third — the subject is
            allowed to own the middle of the image. Re-measure on any frame swap; there is a
            worked example of that going wrong in LocatorRoot's scrim comment. */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.42) 26%, rgba(0,0,0,0.5) 46%, rgba(0,0,0,0.88) 74%, #000 100%)',
          }}
        />
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.16) 34%, rgba(0,0,0,0.62) 72%, #000 100%)',
          }}
        />
      </div>

      {/* min-h in dvh, not vh — 100vh lies inside the Instagram in-app browser, which is
          this site's primary runtime (CLAUDE.md § MOBILE-FIRST). */}
      <div className="mx-auto flex min-h-[86dvh] max-w-[1400px] flex-col justify-end px-4 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-14">
        <Link
          href="/#second-run"
          className="meta rise mb-5 inline-flex min-h-11 w-fit items-center gap-2.5 bg-acid px-3.5 text-[12px] text-ink transition-transform hover:-translate-y-px sm:text-[13px]"
        >
          <span aria-hidden="true" className="inline-block h-2 w-2 bg-ink" />
          SECOND RUN — OUT NOW
        </Link>

        <h1 className="rise rise-1">
          <SlappzWordmark size="hero" alt="SLAPPZ" />
          {/* The mark says the name; this says what it is and where. Between them the h1
              still reads as the page title does, without repeating the word. */}
          {/* Three explicit lines, not a wrap. Left to itself the phone broke this across
              the hyphen in PRE-ROLLS, which reads as a typo in 34px display type. Explicit
              breaks also give the same stacked poster shape at every width. */}
          <span className="display mt-3 block text-[34px] leading-[0.92] text-paper sm:mt-4 sm:text-[56px] lg:text-[66px]">
            PREMIUM
            <br />
            1G PRE-ROLLS
            <br />
            OUT OF QUEENS
          </span>
        </h1>

        <p className="rise rise-2 mt-5 max-w-xl text-[16px] leading-relaxed text-paper sm:text-[18px]">
          Rolled in New York and stocked in licensed shops across the state.
        </p>

        <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/#second-run"
            className="meta flex min-h-12 items-center gap-2 bg-acid px-6 text-ink transition-transform hover:-translate-y-px"
          >
            SEE THE RANGE
            <ArrowIcon size={13} />
          </Link>
          {/* The locator's route out of the first screen. See the note at the top of this
              file — this button is why moving the search down is survivable. */}
          <Link
            href="/#locator"
            className="meta flex min-h-12 items-center gap-2 border border-paper/40 px-6 text-paper backdrop-blur-sm transition-colors hover:border-acid hover:text-acid"
          >
            FIND A STORE
            <ArrowIcon size={13} />
          </Link>
        </div>

        {/* Stat row. Every number is derived or fixed — the shop count comes from the
            retailer data and cannot drift, and the other two are properties of the range.
            § RETAILER RULES: nothing here is a claim the data cannot back. */}
        <dl className="rise rise-3 mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-paper/15 pt-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="display text-[30px] leading-none text-acid sm:text-[38px]">
                {s.value}
              </dd>
              <p className="meta mt-1.5 text-[11px] text-paper/70">{s.label}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
