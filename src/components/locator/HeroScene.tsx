import { SCENE_FRAMES, type Scene } from '@/lib/scene';

import { HeroNeon } from './HeroNeon';
import { HeroParallax } from './HeroParallax';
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
 *   - the signage buzzes, in CSS, on every phase including phones
 *   - live weather is drawn over the frame
 *   - on a fine pointer the art drifts against the cursor
 *
 * It renders the ART ONLY. The scrim stays with the caller, deliberately: each surface sets
 * type at a different size in a different place, and the scrim is tuned per-surface against
 * measured contrast. A shared scrim would be tuned for neither.
 */
export function HeroScene({ scene }: { scene: Scene }) {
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

          Pointer parallax wraps the ART ONLY — frame, loop, neon. Deliberately NOT the
          scrim or the type: drifting the scrim would slide the measured contrast ramp off
          the words it was tuned for. On touch it attaches nothing. */}
      <HeroParallax>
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

        {/* Ambient loop over the still — desktop only, never on reduced motion, and it
            mounts after hydration so it cannot delay LCP. The poster is the still already
            painted underneath, so a stall shows no seam. Night only: the loop was generated
            from the night still, and playing it over a day frame would cross-fade one time
            of day into another. */}
        {scene.phase === 'night' && <HeroVideo poster={SCENE_FRAMES.night.wide} />}

        {/* The signage buzzing. Pure CSS, every phase, phones included — it is the only
            motion the mobile hero has, since the loop is desktop-only. Sits over the loop
            so the night frame flickers too. */}
        <HeroNeon />
      </HeroParallax>

      {/* Live weather, over the frame and under the caller's scrim, so the scrim keeps the
          type legible whatever the sky is doing. */}
      <HeroWeather weather={scene.weather} />
    </div>
  );
}
