'use client';

import { Print } from '@/components/site/Print';

import { Section } from './Section';
import { InstagramIcon } from '@/components/brand/Icons';
import { track } from '@/lib/analytics';

/**
 * SLAPPZ IN THE WILD — the culture strip.
 *
 * These are REAL SLAPPZ photographs, supplied by SLAPPZ. They replaced the generated
 * atmosphere tiles that stood here while the repo had no photography (see
 * /brand/ASSET_MANIFEST.md § 3 for what they were and why).
 *
 * Because they are real, two rules changed:
 *
 *   - They are CONTENT now, not decoration, so they carry real alt text instead of
 *     aria-hidden. A screen-reader user gets the same proof a sighted one does.
 *   - Every caption describes only what is VISIBLE IN THE FRAME — a readable storefront
 *     sign, a subway entrance that names itself, the crowd around the shot. Nothing is
 *     inferred about where a photo was taken or when. If a detail cannot be read off the
 *     photograph, it does not go in the caption.
 *   - The LINE is SLAPPZ's, written by them on 2026-09-27, and it is brand voice rather
 *     than a description of the frame: origin, a value, and what the brand actually does.
 *     That is a deliberate change of register — earlier versions described the photograph
 *     ("A street fair, after dark.") and read as captions on someone else's pictures.
 *
 *     It does not loosen the evidence rule. None of the three makes a claim about a
 *     retailer, a shelf or stock; they are statements about SLAPPZ, and each is already
 *     documented — Queens origin and the pop-up/activation model are both in CLAUDE.md's
 *     fact table. The `place` label above still comes strictly off the frame, and that is
 *     the part doing the evidentiary work.
 *
 * TWO OF THE THREE ARE RETOUCHED (2026-12-31). The Midtown and Penn Station frames were
 * taken with a Run 01 tube in the hand, a SKU that is delisted. SLAPPZ asked for the
 * current pack in them, so the tube in each is now the Run 02 render, set in at its true
 * proportions and blended (scripts/build-street-swaps.mjs). The street, the hand and the
 * light are still the photograph; under 8% of either frame was touched. Do not describe
 * these two as untouched photography anywhere, and do not treat them as evidence that a
 * Run 02 tube was at either place. `place` and the lines below still hold.
 *
 * Sources and crops: scripts/prepare-lifestyle-photos.mjs.
 */

const TILES = [
  {
    src: '/brand/slappz/lifestyle/slappz-midtown-night-run02-square.webp',
    square: true,
    // The strain is named now because it is the current pack and it is legible on the tube.
    // It was left out while these frames showed a delisted Run 01 SKU.
    alt: 'A SLAPPZ Chocolate Thai 1g pre-roll tube held up at night, a tower floodlit blue and orange behind it.',
    place: 'MIDTOWN',
    line: 'Born and raised in New York City',
  },
  {
    src: '/brand/slappz/lifestyle/slappz-penn-station-run02-square.webp',
    square: true,
    alt: 'A SLAPPZ Z-Bomb 1g pre-roll tube held up in front of the 34 Street–Penn Station A, C, E subway entrance.',
    place: '34 ST · PENN STATION',
    line: 'Support local',
  },
  {
    src: '/brand/slappz/lifestyle/slappz-cannafamily-cab.webp',
    square: false,
    alt: 'A SLAPPZ t-shirt and tin laid out on the hood of a yellow cab outside the CannaFamily Dispensary storefront.',
    place: 'CANNAFAMILY',
    line: 'Live pop-ups and activations',
  },
];

// TWO SHAPES, ONE HEIGHT. The two tube photographs are square: SLAPPZ asked for the crowd
// out of the Midtown frame and said the pictures were mostly empty space, and a square cut
// does both — the tube is about a fifth larger than it was in a 4:5 print. The cab frame is
// full top to bottom (shop sign, cab, tee, tin) and stays 4:5. A square print is given 1.25
// times the width of the tall one, here and in the phone row, so all three photographs
// come out the same height and the row has no ragged edge.
const SHAPE = {
  square: { aspect: 'aspect-square', w: 'w-[74vw]', sizes: '(min-width: 640px) 36vw, 74vw' },
  tall: { aspect: 'aspect-4/5', w: 'w-[59.2vw]', sizes: '(min-width: 640px) 29vw, 60vw' },
};

// How each print is set down: rotation, tape angle and how far it drops.
const LAY = [
  { r: '-2.5deg', tape: '3deg', drop: 'sm:mt-0' },
  { r: '1.75deg', tape: '-4deg', drop: 'sm:mt-12' },
  { r: '-1deg', tape: '2deg', drop: 'sm:mt-4' },
];

export function InTheWild() {
  return (
    <Section
      tone="ink"
      // SLAPPZ's own line: it closes their captions and is lettered on their December art.
      kicker="FUELED BY CULTURE"
      // SLAPPZ asked for WE'RE OUTSIDE to come off, so it is gone. This says the same thing
      // about how the brand actually operates without the slang, and it is already the
      // site's own language — /about's growth section reads "We show up in person, with
      // product in hand", and CLAUDE.md describes the brand as one that "shows up in
      // person". Concrete about behaviour, which is what the three prints below evidence.
      title={
        <>
          WE <span className="extrude">SHOW UP</span>
        </>
      }
      lead="The city it comes out of. There's more of it on Instagram."
    >
      {/* PRINTS. The photographs are set down as prints — white border, the caption written
          on the border, a strip of tape — rather than as three equal tiles with a gradient
          over each. A caption on the border never covers the photograph, so the scrim is
          gone and the pictures are seen whole.

          On a phone it is one row you swipe, not three stacked: stacked, this section ran
          two screens tall. The row is a labelled, focusable region so a keyboard can scroll
          it. */}
      <div
        role="group"
        aria-label="Photographs from SLAPPZ"
        tabIndex={0}
        className="print-strip -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-7 pb-8 pt-6 sm:mx-0 sm:grid sm:grid-cols-[1.25fr_1.25fr_1fr] sm:items-start sm:gap-8 sm:overflow-visible sm:px-2 lg:gap-12"
      >
        {TILES.map((tile, i) => {
          const shape = tile.square ? SHAPE.square : SHAPE.tall;
          return (
            <Print
              key={tile.src}
              src={tile.src}
              alt={tile.alt}
              rotate={LAY[i].r}
              tape={LAY[i].tape}
              aspect={shape.aspect}
              sizes={shape.sizes}
              className={`${shape.w} shrink-0 snap-center sm:w-auto ${LAY[i].drop}`}
            >
              <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-violet">
                {tile.place}
              </span>
              <span className="display mt-1.5 block text-[22px] leading-[0.92] sm:text-[clamp(1.25rem,2vw,1.75rem)]">
                {tile.line}
              </span>
            </Print>
          );
        })}
      </div>

      <a
        href="https://www.instagram.com/slappz_hq/"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('instagram_click', { placement: 'in-the-wild' })}
        className="btn btn-ghost mt-8 sm:mt-14"
      >
        <InstagramIcon size={16} />
        SEE IT ALL ON @SLAPPZ_HQ
      </a>
    </Section>
  );
}
