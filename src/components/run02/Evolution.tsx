import Image from 'next/image';
import Link from 'next/link';

import type { Edition, Product, RecordEntry } from '@/lib/types';

/**
 * THE EVOLUTION SPREAD
 *
 * The page turns from the cover's black to a warm stock. That inversion is the one structural
 * move that makes the magazine metaphor real rather than stated — a cover and an interior
 * page are not printed on the same paper, and the site should not pretend otherwise.
 *
 * It is also where the signature transition lands: the cover's monumental numeral shrinks
 * into the small edition marker at the top of this spread, so one numeral carries across the
 * fold instead of two competing.
 *
 * THE PHOTOGRAPH
 * --------------
 * SLAPPZ's own frame of the official SSR, shot under the elevated line — deliberately the
 * same world as the hero, so the spread reads as the same brand rather than a new section.
 * It replaced a macro crop of the pack's label plate, which was the wrong picture twice over:
 * the Collection already shows the tube two screens later, and a blown-up label is a detail
 * of the thing rather than evidence of the brand being anywhere.
 *
 * The source frame carries a third-party publication's watermark in the bottom-right. The
 * asset is cut ABOVE it (y=214..720 of the original) rather than cloned or painted out, so
 * the published file contains no part of that mark. Re-crop from the original if this is
 * ever regenerated; do not scale the watermark out of view and call it removed.
 *
 * The cut and the grade are both in scripts/prepare-lifestyle-photos.mjs now. The first
 * version was the bare crop at twice its size, and SLAPPZ said the colours looked muted.
 *
 * WHY THERE IS NO RUN 01 / RUN 02 PAIRING HERE YET
 * ------------------------------------------------
 * The brief asks to "pair a detail from Run 01 with its Run 02 counterpart at the same
 * scale", captioned only with changes visible in the assets. That cannot be built honestly
 * today, for two separate reasons, and faking either would be worse than the omission:
 *
 *   1. There is no approved Run 01 pack imagery. The three retired strain sheets in
 *      /public/brand/slappz/product belong to SKUs SLAPPZ delisted on 2026-12-29 and asked
 *      not to be reinstated (see products.ts and editions.ts). Putting them on a public
 *      spread is exactly the thing the asset rules forbid — it implies an old pack is current.
 *   2. Even with imagery, a caption would have to name a change. Nothing visible in the
 *      assets establishes what changed between runs, and inferring a formula, potency or
 *      process from packaging is explicitly out of bounds.
 *
 * So the spread renders its Run 02 side only, and reads as a statement rather than a broken
 * comparison. `before` is wired through: when SLAPPZ approves a Run 01 detail and a caption,
 * filling that prop turns this into the comparison with no layout change. Nothing about the
 * missing half is visible to a visitor — no empty frame, no "coming soon" (brief: keep
 * placeholder instructions out of the public UI).
 */

const NUMBER_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * "two hybrids, an indica and a sativa", counted off the catalog rather than written down.
 *
 * Worth the dozen lines: this sentence is a factual claim about what is in the run, and the
 * range has already changed once this month. Hardcoded, it goes stale silently the next time
 * a SKU moves and nobody thinks to edit the prose.
 */
function strainMix(packs: Product[]): string {
  const counts = new Map<string, number>();
  for (const p of packs) {
    if (!p.strainType) continue;
    const key = p.strainType.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const parts = [...counts].map(([kind, n]) =>
    n === 1
      ? `${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`
      : `${NUMBER_WORDS[n] ?? n} ${kind}s`,
  );
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export function Evolution({
  edition,
  packs,
  before,
  shopCount,
  marketCount,
  entries,
}: {
  edition: Edition;
  /** The edition's packs — used to count the strain mix, never rendered here. */
  packs: Product[];
  /** The Run 01 counterpart. Absent until SLAPPZ approves one — see above. */
  before?: { src: string; alt: string; caption: string };
  /** Active verified retailers and the markets they sit in. Counted by the caller from
   *  the repository, so the sentence that uses them cannot drift from the locator. */
  shopCount: number;
  marketCount: number;
  /** The dated record of what happened between runs. See `src/data/record.ts`. */
  entries: RecordEntry[];
}) {
  const mix = strainMix(packs);

  return (
    <section aria-labelledby="evolution-h" className="spread-pulp border-b border-black/10">
      <div className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 lg:py-24">
        {/* The landing point for the cover numeral. Small, set in mono, sitting on the rule
            like a folio — the typographic opposite of the cover's numeral, which is the
            contrast the transition is built to show. */}
        <div className="mb-10 flex items-center gap-4 border-b border-black/15 pb-4 lg:mb-16">
          <span className="edition-tag px-2.5 py-1 font-mono text-sm font-bold tabular-nums">
            {edition.number}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/60">
            {edition.collection ?? edition.title} · {edition.title}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2
              id="evolution-h"
              className="display text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[0.95] text-pulp-ink"
            >
              Same name.
              <br />
              New chapter.
            </h2>
            {/* Written to the photograph beside it, and deliberately NOT the cover's
                standfirst — which is what used to sit here, and read as the same sentence
                twice within two screens. */}
            {/* Rewritten 2026-12-30 around two things that can be checked: where the first
                run got to (counted from the repository, so it matches the locator) and what
                is in the second (counted from the catalog). The old copy described the
                packaging; this says what happened. */}
            {/* Rewritten again 2026-12-31: SLAPPZ asked for it to sound more natural. The
                facts are the same ones, still counted rather than typed. What changed is the
                voice — first person, like /about, short sentences, and none of the site's
                own vocabulary ("verified shops", "art panel") that nobody says out loud. */}
            <p className="mt-7 max-w-[42ch] text-lg leading-relaxed text-black/75">
              Our first run came out in the summer of 2026, and we carried it into shops
              ourselves. Today you&apos;ll find SLAPPZ in {shopCount} licensed shops across{' '}
              {NUMBER_WORDS[marketCount] ?? marketCount} New York markets.
            </p>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-black/75">
              {edition.collection ?? edition.title} is what&apos;s next.{' '}
              {sentenceCase(String(NUMBER_WORDS[packs.length] ?? packs.length))} new strains
              {mix ? `: ${mix}.` : '.'} Every tube has its own artwork. Same name on the
              truck.
            </p>
          </div>

          {/* Details, at matching scale. One figure today, two the moment a Run 01 detail is
              approved — the aspect is shared so the comparison is like-for-like. */}
          <div className={before ? 'grid grid-cols-2 gap-5' : ''}>
            {before && (
              <figure>
                <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
                  <Image
                    src={before.src}
                    alt={before.alt}
                    fill
                    sizes="(min-width:1024px) 380px, 46vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-black/60">
                  {before.caption}
                </figcaption>
              </figure>
            )}
            <figure>
              <div className="reveal-wipe relative aspect-[16/10] overflow-hidden bg-black/5">
                <Image
                  src="/brand/slappz/lifestyle/slappz-ssr-windshield.webp"
                  alt="The SLAPPZ SSR, its windshield lettered with the SLAPPZ wordmark, on a street beneath an elevated train line."
                  fill
                  sizes="(min-width:1024px) 760px, 92vw"
                  className="object-cover"
                />
              </div>
              {/* Caption states only what is legible in the frame: the vehicle and the
                  elevated structure above it. No neighbourhood is claimed — CLAUDE.md
                  § PHOTOGRAPHY, captions come off the frame. */}
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-black/60">
                The SLAPPZ SSR, under the el
              </figcaption>
            </figure>
          </div>
        </div>

        {/* BETWEEN RUNS — the record. A filmstrip you drag, not a marquee that moves on its
            own: these are dated facts, and text that slides past cannot be read or
            trusted. Native horizontal scroll with snap points, so it costs no JavaScript,
            works with a trackpad, a finger and the arrow keys, and is a plain ordered list
            to a screen reader. */}
        {entries.length > 0 && (
          <div className="mt-16 lg:mt-24">
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-black/15 pb-4">
              <h3 className="display text-[clamp(1.5rem,3vw,2.25rem)] leading-none text-pulp-ink">
                Between runs
              </h3>
              <span aria-hidden="true" className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/60">
                {String(entries.length).padStart(2, '0')} entries · drag →
              </span>
            </div>

            <ol
              tabIndex={0}
              aria-label="What SLAPPZ did between the first run and the 2027 Collection, oldest first"
              className="filmstrip -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-5 sm:-mx-8 sm:px-8"
            >
              {entries.map((e, i) => (
                <li
                  key={e.title}
                  className="reveal-rise w-[15.5rem] shrink-0 snap-start border-t-2 border-pulp-ink pt-4 sm:w-[17rem]"
                >
                  <p className="flex items-baseline justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-black/60">
                    <span>{e.when}</span>
                    <span aria-hidden="true" className="tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </p>
                  <p className="display mt-3 text-2xl leading-[0.95] text-pulp-ink">{e.title}</p>
                  <p className="mt-2 text-[15px] leading-snug text-black/75">{e.body}</p>
                  {e.retailerSlug && (
                    <Link
                      href={`/stores/${e.retailerSlug}`}
                      className="mt-3 inline-flex min-h-11 items-center font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-pulp-ink underline decoration-2 underline-offset-4"
                    >
                      The shop →
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
