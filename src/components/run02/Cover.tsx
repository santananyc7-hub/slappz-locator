import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { HeroScene } from '@/components/locator/HeroScene';
import type { Scene } from '@/lib/scene';
import type { Edition, Product } from '@/lib/types';

/**
 * THE COVER — the homepage's first screen. Recreated 2026-12-30.
 *
 * WHAT WAS WRONG WITH THE LAST ONE, so it is not rebuilt by accident:
 *
 *   - Four tubes spun in mid-air over a photograph of a street. Nothing connected them to
 *     the ground, so they read as stickers on the picture, and on a phone they sat at the
 *     very top, above the brand's own name.
 *   - The biggest thing on the screen was "RUN 02", which is the internal name. The public
 *     name, the one on SLAPPZ's own key art, is THE 2027 COLLECTION.
 *   - The backdrop slid around under the mouse. SLAPPZ asked for that to stop.
 *
 * THE IDEA NOW: ONE LOCKUP. The four tubes stand on the search bar as if it were a shelf.
 * The product and the action are a single object: what it is, sitting on where to get it.
 * That is also the trade pitch in one picture (PUT IT ON YOUR SHELF), and it means the
 * tubes are grounded by a real edge in the layout rather than by guesswork over whatever
 * the photograph happens to show at that crop — the hero runs from 0.62 to 3.9 in aspect.
 *
 * MOTION: the tubes ARRIVE and then hold still. Each one drops onto the bar in turn, lands
 * with a small squash, and that is the end of it. SLAPPZ asked for the tubes to come in
 * with motion and for the spinning to go; nothing on this lockup moves again after the
 * first second, apart from a tube lifting under the cursor to show its name.
 *
 * The street behind keeps its train and its flickering signs. Do not put text in the right
 * half on desktop: that is where the truck is.
 */
export function Cover({
  edition,
  packs,
  scene,
}: {
  edition: Edition;
  packs: Product[];
  scene: Scene;
}) {
  // "The 2027 Collection" -> ["The 2027", "Collection"]. Last word on its own line; any
  // number is set in the edition lemon. Works unchanged for an edition with no public
  // name, where it falls back to "Run" / "02".
  const words = (edition.collection ?? edition.title).split(' ');
  const lines = words.length > 1 ? [words.slice(0, -1), words.slice(-1)] : [words];
  const comingSoon = edition.release === 'coming-soon';

  return (
    <section
      aria-labelledby="cover-title"
      data-cover
      // --band is the strip of clear picture across the top on a phone. 43vw is where the
      // truck's wheels are in a frame set full width; the 30vh cap only bites on a phone
      // held sideways, where 43vw would be the whole screen.
      className="grain relative isolate overflow-hidden border-b border-hairline bg-ink [--band:min(43vw,30vh)]"
    >
      <HeroScene scene={scene} phone="band" />

      {/* SCRIMS, measured against all three frames (night, golden, day) on both cuts.
          Phone: the picture is a band across the top — train upper right, truck right — and
          the band is left almost clear, darkened only on the left where the logo sits. It
          closes fast at the foot of the band for the headline, eases where the opaque tubes
          stand so the street shows between them, and closes again for the note.
          Desktop: everything readable lives in the left half; the right half is left
          almost clear for the truck. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 lg:hidden"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.16) 0, rgba(0,0,0,0.06) calc(var(--band) * 0.5), rgba(0,0,0,0.1) calc(var(--band) - 12px), rgba(0,0,0,0.84) calc(var(--band) + 9px), rgba(0,0,0,0.8) calc(var(--band) + 150px), rgba(0,0,0,0.52) calc(var(--band) + 230px), rgba(0,0,0,0.6) calc(100% - 190px), rgba(0,0,0,0.95) calc(100% - 110px), rgba(0,0,0,0.95) 100%), linear-gradient(to right, rgba(0,0,0,0.72) 0, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0) 48%) top / 100% calc(var(--band) * 0.9) no-repeat',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            'linear-gradient(to right, #000 0%, rgba(0,0,0,0.9) 28%, rgba(0,0,0,0.62) 46%, rgba(0,0,0,0.16) 66%, rgba(0,0,0,0.1) 100%), linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.06) 40%, #000 100%)',
        }}
      />

      {/* MASTHEAD. A solid bar, not type over the photograph: on the day frame the muted
          folio number measured 3.27:1 against the sky. 11px type cannot ride on a frame
          that changes with the clock, so the masthead carries its own ground.
          Desktop only. On a phone it was a third bar under the nav and the marquee, it
          cost 41px above the fold, and it would sit over the train. The folio moves into
          the picture band there, on a plate of its own. */}
      <div className="hidden border-b border-hairline bg-ink lg:block">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.28em] text-muted sm:inline">
            SLAPPZ HQ · Queens, New York
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-edition">
            {edition.title}
            <span className="text-muted"> · 1g pre-rolls</span>
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-5 pb-10 sm:px-8 lg:pb-10 lg:pt-8">
        <div className="max-w-[46rem]">
          {/* `decorative`: the h1 below already says SLAPPZ, so a screen reader is not
              read the name twice. `hero` is the size that sets next/image priority.
              On a phone the logo stands IN the band, upper left, against the dark side of
              the frame — the desktop arrangement, turned to fit. The box is the band's
              height, so the headline starts where the picture hands over to the street. */}
          <div className="flex h-(--band) flex-col items-start justify-between pb-3 pt-[4vw] lg:block lg:h-auto lg:p-0">
            <SlappzWordmark
              size="hero"
              decorative
              className="max-lg:h-[min(17vw,104px,calc(var(--band)*0.42))]! lg:mb-4 lg:h-[min(112px,12vh)]!"
            />
            <span className="border border-edition/60 bg-ink px-2 py-1 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.24em] text-edition lg:hidden">
              {edition.title}
            </span>
          </div>

          <h1
            id="cover-title"
            className="display mt-2 text-[clamp(2.6rem,min(14vw,11vh),8.75rem)] leading-[0.86] text-paper lg:mt-0 lg:text-[clamp(2.75rem,min(7.4vw,10vh),8.75rem)]"
          >
            <span className="sr-only">SLAPPZ. </span>
            {lines.map((line, i) => (
              // The outer span is the mask each line rises out of.
              <span key={line.join(' ')} className="block overflow-hidden pb-[0.06em]">
                <span className="cover-line block" style={{ '--d': `${i * 110}ms` } as CSSProperties}>
                  {line.map((w, j) => (
                    <span key={w} className={/^\d+$/.test(w) ? 'text-edition' : undefined}>
                      {j > 0 ? ' ' : ''}
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          {/* SLAPPZ's own strain lockup from the 2027 key art: a violet-to-magenta bar over
              a lemon plate. The plates carry their own ground, so they hold on any frame. */}
          <div className="mt-3 flex flex-wrap items-stretch gap-2 lg:mt-5">
            <div className="inline-flex flex-col">
              <span aria-hidden="true" className="h-1.5 w-full bg-linear-to-r from-violet to-magenta" />
              <span className="bg-edition px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
                {packs.length} new {packs[0]?.format ?? ''} pre-rolls
              </span>
            </div>
            {comingSoon && (
              <span className="inline-flex items-center self-end border border-edition bg-ink/85 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-edition">
                Coming soon
              </span>
            )}
          </div>

          {/* ------------------------------------------------------------ THE SHELF
              Tube height is whatever is LEFT after the fixed furniture, not a flat share
              of the viewport: the bar they stand on has to stay above the fold, and the
              Instagram browser's visible height is far shorter than the phone's. On a
              phone the picture band is part of that furniture, and the masthead is not,
              which is where the phone calc's numbers come from. Checked at 390x844, 390x664, 1440x900
              and 1366x657 (a 768 laptop minus its chrome). Change the calc and re-check
              all four. */}
          <div className="mt-4 max-w-[32rem] lg:mt-6 lg:max-w-[27rem]">
            <ul className="flex items-end justify-between px-[5%]">
              {packs.map((p, i) => (
                <li key={p.slug} className="pack-stand relative">
                  <Link
                    href={{ pathname: '/', query: { pack: p.slug }, hash: 'collection' }}
                    aria-label={`${p.name}, ${p.format} pre-roll. See it in the lineup.`}
                    className="pack-stand-link relative block"
                  >
                    <span aria-hidden="true" className="pack-tag">
                      {p.name}
                    </span>
                    <Image
                      src={`/brand/slappz/product/run02/${p.slug}-pack.webp`}
                      alt=""
                      width={350}
                      height={1320}
                      priority
                      sizes="(min-width: 1024px) 82px, 62px"
                      className="pack-land h-[clamp(120px,calc(74vh-325px),300px)] w-auto lg:h-[clamp(130px,calc(45vh-175px),330px)]"
                      style={{ '--i': i, '--tilt': `${i % 2 ? 9 : -11}deg` } as CSSProperties}
                    />
                  </Link>
                </li>
              ))}
            </ul>

            {/* The bar the tubes stand on IS the search. A plain GET form: page.tsx already
                resolves /?q= on the server, so it answers before hydration and without
                JavaScript, and lands on #locator. Nothing here asks for location. */}
            <form
              action="/#locator"
              method="get"
              role="search"
              className="block-shadow relative flex border-t-2 border-edition bg-ink"
            >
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
                className="h-14 min-w-0 flex-1 bg-transparent px-4 text-base text-paper placeholder:text-muted focus:outline-2 focus:-outline-offset-2 focus:outline-acid"
              />
              <button
                type="submit"
                className="group h-14 shrink-0 bg-acid px-5 text-sm font-extrabold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-paper active:bg-edition"
              >
                Find a shop{' '}
                <span aria-hidden="true" className="arrow-step">
                  →
                </span>
              </button>
            </form>

            <p className="mt-3 text-sm leading-snug text-paper/85">
              {comingSoon
                ? 'The new lineup is on its way. Search for the licensed shops that carry SLAPPZ now.'
                : 'Search for the licensed New York shops that carry it, closest first.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
