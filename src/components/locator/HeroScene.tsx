import { SCENE_FRAMES, type Scene } from '@/lib/scene';

import { HeroNeon } from './HeroNeon';
import { HeroVideo } from './HeroVideo';
import { HeroWeather } from './HeroWeather';

/**
 * THE LIVE SCENE — the whole moving hero, in one place.
 *
 * Extracted from LocatorRoot so it can sit behind the RUN 02 cover as well. It had been
 * gated on LocatorRoot's `variant === 'hero'`, and once the homepage started rendering the
 * locator as a mid-page section the scene stopped rendering ANYWHERE: no frame, no train,
 * no flicker, no weather. That is the thing SLAPPZ has chosen twice over two rebuilds
 * (CLAUDE.md § LIVE HERO), so losing it to a layout change was a regression, not a trade.
 *
 * Everything here is the existing, approved machinery — nothing new is generated:
 *
 *   - the frame follows New York's time of day, resolved on the SERVER and cached
 *   - a train passes overhead on the night frame, and the loop is that train moving
 *   - the signage buzzes, in CSS, once the signs are lit: dusk and night, phones included
 *   - live weather is drawn over the frame
 *
 * `phone="band"` (the Run 02 cover) changes what a narrow screen gets. Instead of a portrait
 * frame filling the box, the WIDE frame runs full width across the top and the street carries
 * on below it. The cover's own furniture — four tubes in the middle of the screen — sat
 * exactly where a portrait frame put the truck, so the truck was hidden and the train was
 * behind the headline. In the band both are in the clear. It applies below 1024px, the same
 * breakpoint the cover's scrim and the video loop already switch on. Nothing opaque may sit
 * over the top of the scene in that layout: the train is in the top rows of the frame.
 *
 * It renders the ART ONLY. The scrim stays with the caller, deliberately: each surface sets
 * type at a different size in a different place, and the scrim is tuned per-surface against
 * measured contrast. A shared scrim would be tuned for neither.
 */
export function HeroScene({ scene, phone = 'tall' }: { scene: Scene; phone?: 'tall' | 'band' }) {
  const band = phone === 'band';
  const frames = SCENE_FRAMES[scene.phase];
  // The day frame has no lit signage in it. See the note on the neon layer below.
  const signsLit = scene.phase !== 'day';

  return (
    <div className="absolute inset-0 -z-10">
      {/* ART DIRECTION, not just a resize. The hero box runs from 0.62 on a phone to 3.9
          on a wide monitor. A single landscape frame cover-cropped into a portrait box
          can only ever slide SIDEWAYS — the vertical framing is fixed once the height
          fits — so the truck sat stranded behind the search box on a phone and no
          object-position could lift it out. The phone gets its own portrait cut.

          Plain <picture> rather than two next/image elements, because two <Image>s
          toggled with `hidden`/`block` both download — and this is the LCP element on
          a page that has to clear a five-second bar over cell data. A <picture>
          fetches exactly one. That costs next/image's automatic srcset, which is a fair
          trade when there are only two hand-cut sources to begin with.

          The frame does NOT follow the pointer. It did for a while (HeroParallax);
          SLAPPZ asked for it to stop on 2026-12-30. Do not add it back. */}
      <div className="absolute inset-0">
        <picture>
          <source media={band ? '(min-width: 1024px)' : '(min-width: 640px)'} srcSet={frames.wide} />
          <img
            src={band ? frames.phone : frames.tall}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            // The phone cut is placed by WIDTH from the top and allowed to end: it fades to
            // black by its own bottom edge and the cover behind it is black. Cover-fitting
            // it would scale the band with the height of the page.
            className={
              band
                ? 'absolute inset-x-0 top-0 h-auto w-full lg:inset-0 lg:h-full lg:object-cover lg:object-center'
                : 'absolute inset-0 h-full w-full object-cover object-center'
            }
          />
        </picture>

        {/* Ambient loop over the still — desktop only, never on reduced motion, and it
            mounts after hydration so it cannot delay LCP. The poster is the still already
            painted underneath, so a stall shows no seam. Night only: the loop was generated
            from the night still, and playing it over a day frame would cross-fade one time
            of day into another. */}
        {scene.phase === 'night' && <HeroVideo poster={SCENE_FRAMES.night.wide} />}

        {/* The signage buzzing. Pure CSS, phones included — it is the only motion the mobile
            hero has, since the loop is desktop-only. Sits over the loop so the night frame
            flickers too.

            NOT BY DAY. It used to run on every phase, and SLAPPZ asked why the daytime hero
            flickers (2026-12-31). The layer is coloured light added over where the signs
            are. At dusk and at night there is a lit sign under each glow. In the day frame
            the signs are off, so it was violet and green patches pulsing on a grey street
            with nothing to cause them, and the stuttering one read as the page glitching. */}
        {!signsLit ? null : band ? (
          // The hotspots are placed in percentages of the WIDE frame, so on the phone cut the
          // layer is sized to that frame (16:9 of the width) rather than to the whole cover,
          // and faded out at its foot so a glow is never cut off in a straight line.
          <div className="absolute inset-x-0 top-0 h-[56.25vw] [mask-image:linear-gradient(to_bottom,#000_68%,transparent)] lg:inset-0 lg:h-auto lg:[mask-image:none]">
            <HeroNeon />
          </div>
        ) : (
          <HeroNeon />
        )}
      </div>

      {/* Live weather, over the frame and under the caller's scrim, so the scrim keeps the
          type legible whatever the sky is doing. */}
      <HeroWeather weather={scene.weather} />
    </div>
  );
}
