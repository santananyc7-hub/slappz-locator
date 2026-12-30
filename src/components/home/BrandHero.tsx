import Image from 'next/image';
import Link from 'next/link';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { ArrowIcon } from '@/components/brand/Icons';
import { HeroVideo } from '@/components/locator/HeroVideo';
import { HeroWeather } from '@/components/locator/HeroWeather';
import { CountUp } from '@/components/motion/CountUp';
import { PackTraces } from '@/components/home/PackTraces';
import { HeroPack } from '@/components/home/HeroPack';
import { SCENE_FRAMES, type Scene } from '@/lib/scene';
import type { Product } from '@/lib/types';

/**
 * BRAND HERO — rebuilt 2026-12-30 (second pass) around the R9 packaging.
 *
 * WHAT WAS WRONG WITH THE FIRST ONE
 * ---------------------------------
 * It was a photograph with type on it. Good type, one nice piece of motion in
 * the headline, and nothing about it that could only be SLAPPZ — which is
 * exactly the failure CLAUDE.md § DESIGN REVIEW TEST question 1 is written to
 * catch. SLAPPZ called it plain, and they were right.
 *
 * THE FIX IS THE PRODUCT'S OWN ARTWORK
 * ------------------------------------
 * The R9 tube is built as: a torn-edge window of NYC art, then a black panel
 * routed with circuit traces carrying the strain name in chrome and a category
 * chip. That is the composition this hero now uses, at page scale:
 *
 *   ART WINDOW   the live New York scene, torn edge, weather over it
 *   BLACK PANEL  circuit traces, the wordmark, the headline, the actions
 *   SHELF BAND   the four packs cycling, each with its chrome plate and chip
 *
 * Nothing was generated for it. The scene is the same approved frame set, the
 * pack shots are the ones already cut from the deck, and the trace field is
 * markup. See CLAUDE.md § PACKAGING LANGUAGE.
 *
 * THE LIVE SCENE SURVIVES, IT IS JUST FRAMED NOW
 * ----------------------------------------------
 * § LIVE HERO is unchanged and still lives in lib/scene: server-resolved, New
 * York's clock not the visitor's, three phases, night-only loop, fails to
 * night silently. The only difference is that it now sits inside the torn
 * window instead of behind everything — which is what the pack does with its
 * own art, and what stops the hero reading as stock photography with a logo.
 *
 * FIND A STORE IS THE PRIMARY ACTION NOW
 * --------------------------------------
 * It used to be the outlined second button behind SEE THE RANGE. Moving the
 * locator to the bottom of the page cost something against § NORTH STAR's
 * five-second bar; making the route back to it the loudest thing in the first
 * screen pays part of that back for free. Do not demote it again.
 */
export function BrandHero({
  scene,
  shopCount,
  markets,
  products,
}: {
  scene: Scene;
  shopCount: number;
  /** Market names, already derived from the retailer data by the page. */
  markets: string[];
  /** The live range. The shelf band cycles the first four. */
  products: Product[];
}) {
  /**
   * The roulette takes the six best-stocked markets and repeats the first at
   * the end, so the loop closes on an identical word. Six is what the
   * keyframes in globals.css step through; fewer markets and the track simply
   * repeats sooner, which still reads correctly.
   *
   * It moved out of the h1 in this rebuild. In the headline it was carrying
   * the whole hero; down here it is a live ticker under the actions, which is
   * what it always actually was — a running statement of where the product is,
   * taken from the retailer data, never typed (§ RETAILER RULES).
   */
  const roll = markets.slice(0, 6);
  const rollTrack = roll.length > 0 ? [...roll, roll[0]] : [];
  const rollDuration = `${Math.max(rollTrack.length, 1) * 1.9}s`;

  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-hairline bg-ink">
      {/* THE BLACK PANEL'S CIRCUIT FIELD. Masked away from the top-left corner,
          where the wordmark and headline sit — the traces are atmosphere, and
          atmosphere behind display type is just noise. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-90"
        style={{
          maskImage:
            'radial-gradient(135% 120% at 4% 26%, transparent 0%, transparent 26%, #000 86%)',
          WebkitMaskImage:
            'radial-gradient(135% 120% at 4% 26%, transparent 0%, transparent 26%, #000 86%)',
        }}
      >
        <PackTraces />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6 sm:pb-14">
        <div className="grid items-stretch gap-7 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[minmax(0,580px)_minmax(0,1fr)]">
          {/* ---------------------------------------------------- ART WINDOW
              Full-bleed strip above the type on a phone, a standing panel
              beside it on a desktop — the two orientations the pack itself is
              photographed in. The torn edge is on whichever side the black
              panel meets it. */}
          <div className="relative max-lg:torn-bottom lg:torn-left -mx-4 h-[18dvh] min-h-[132px] overflow-hidden sm:h-[22dvh] sm:-mx-6 lg:order-last lg:mx-0 lg:h-auto lg:min-h-[440px]">
            {/* ONE FRAME, THROUGH next/image. Both of this window's shapes are
                landscape — a full-width strip on a phone, a standing panel on a
                desktop — so the tall frame, which exists for a PORTRAIT hero, was
                the wrong crop at every size here and was being fetched for
                nothing. With the pair down to one source there is no reason to
                hand-roll a <picture>: next/image cuts the sizes, so a 390px phone
                stops downloading a frame built for a 1440px monitor.
                LocatorRoot's own hero still uses the pair and still has its
                reasons — see the note there before changing that one. */}
            <Image
              src={SCENE_FRAMES[scene.phase].wide}
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1024px) 62vw, 100vw"
              priority
              className="object-cover object-top lg:object-center"
            />

            {/* Every phase has its own loop now, so the window moves whatever the clock
                in New York says. HeroVideo is still desktop-only, still mounts after
                hydration and still refuses to render under reduced motion — the rules in
                that file are unchanged; only the night-only restriction is gone. */}
            <HeroVideo
              poster={SCENE_FRAMES[scene.phase].wide}
              src={SCENE_FRAMES[scene.phase].loop}
            />
            <HeroWeather weather={scene.weather} />

            {/* The holographic strip on the pack, running the window. */}
            <div
              aria-hidden="true"
              className="scan-band pointer-events-none absolute inset-0"
            />

            {/* Just enough to seat the window into the black panel. The art is
                meant to be SEEN here — it is not a backdrop for type any more,
                so this is a fraction of the scrim the old full-bleed hero
                needed. Re-measure it on any frame swap all the same. */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 34%, rgba(0,0,0,0.3) 100%)',
              }}
            />
          </div>

          {/* ---------------------------------------------------- BLACK PANEL
              min-h in dvh, not vh — 100vh lies inside the Instagram in-app
              browser, this site's primary runtime (§ MOBILE-FIRST). */}
          <div className="flex flex-col justify-center pt-5 lg:min-h-[440px] lg:pt-20">
            <Link
              href="/#second-run"
              className="meta rise mb-5 inline-flex min-h-11 w-fit items-center gap-2.5 border border-acid/45 px-3.5 text-[12px] text-acid transition-colors hover:bg-acid hover:text-ink sm:text-[13px]"
            >
              <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-acid" />
              THE SECOND RUN — IN SHOPS NOW
            </Link>

            <h1 className="rise rise-1">
              <SlappzWordmark size="hero" alt="SLAPPZ" />

              <span className="display mt-3 block text-[32px] leading-[0.9] text-paper sm:text-[50px] lg:text-[60px]">
                <span className="block">FOUR STRAINS.</span>
                <span className="block text-acid">ONE FULL GRAM.</span>
              </span>
            </h1>

            <p className="rise rise-2 mt-5 max-w-lg text-[16px] leading-relaxed text-paper sm:text-[18px]">
              Out of Queens, on the shelf in licensed New York dispensaries right now.
            </p>

            <div className="rise rise-3 mt-7 flex flex-wrap items-center gap-3">
              {/* The route out of the first screen. See the note at the top of
                  this file — this button is why the locator sitting at the
                  bottom of the page is survivable. */}
              <Link
                href="/#locator"
                className="chip-cut sheen meta flex min-h-12 items-center gap-2 bg-acid px-5 text-ink sm:px-7 transition-transform hover:-translate-y-px"
              >
                FIND A STORE
                <ArrowIcon size={13} />
              </Link>
              <Link
                href="/#second-run"
                className="chip-cut group bg-hairline-strong p-px transition-colors hover:bg-acid"
              >
                <span className="chip-cut meta flex min-h-[46px] items-center gap-2 bg-ink px-5 text-paper sm:px-7 transition-colors group-hover:text-acid">
                  SEE THE RANGE
                  <ArrowIcon size={13} />
                </span>
              </Link>
            </div>

            {/* THE TICKER. A live statement of where the product is, assembled
                from the retailer data — the market names roll, the shop count
                counts up, and neither can claim somewhere SLAPPZ is not. */}
            <div className="rise rise-3 mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-hairline pt-5">
              <span className="meta text-[11px] text-muted sm:text-[12px]">STOCKED IN</span>

              {rollTrack.length > 0 ? (
                <span
                  className="roll relative block text-[15px] font-semibold tracking-[0.12em] text-acid uppercase sm:text-[17px]"
                  style={
                    {
                      '--roll-step': `${100 / rollTrack.length}%`,
                      '--roll-duration': rollDuration,
                    } as React.CSSProperties
                  }
                >
                  <span className="roll-track">
                    {rollTrack.map((market, i) => (
                      // The duplicate closing the loop is hidden from the
                      // accessibility tree — it is the same word twice.
                      <span key={`${market}-${i}`} aria-hidden={i === rollTrack.length - 1}>
                        {market}
                      </span>
                    ))}
                  </span>
                </span>
              ) : (
                <span className="text-[15px] font-semibold tracking-[0.12em] text-acid uppercase sm:text-[17px]">
                  New York
                </span>
              )}

              <span aria-hidden="true" className="hidden h-4 w-px bg-hairline-strong sm:block" />

              <span className="meta text-[11px] text-muted sm:text-[12px]">
                <CountUp to={shopCount} className="text-paper" /> LICENSED SHOPS
              </span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------- SHELF BAND
            The four packs, cycling. Full width under both columns, because the
            shot is a 5:1 strip and any column crushes it. */}
        <div className="rise rise-3 mt-8">
          <HeroPack products={products} />
        </div>
      </div>
    </section>
  );
}
