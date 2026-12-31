import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { currentEdition } from '@/data/editions';
import { productBySlug } from '@/data/products';

/**
 * THE SHARE CARD — the picture a link to this site unfurls into.
 *
 * This page is not part of the site. It is the artboard `scripts/build-social-card.mjs`
 * photographs to make `src/app/opengraph-image.jpg`, and it 404s in production.
 *
 * It is a page rather than a `next/og` image for one reason: the card has to be made of the
 * real things. `next/og` cannot use the site's fonts without shipping a second copy of
 * them, and the card it produced before this set the word SLAPPZ in a system sans — a font
 * standing in for the logo, which CLAUDE.md § NEVER rules out. Built here, the card is the
 * supplied wordmark, the real pack renders and the site's own type, by construction.
 *
 * It reads the edition, so the count, the collection name and COMING SOON cannot drift from
 * the homepage. The JPEG does not rebuild itself: re-run the script when the edition or
 * `release` changes.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Card() {
  if (process.env.NODE_ENV === 'production') notFound();

  const edition = currentEdition;
  const packs = edition.productSlugs
    .map((s) => productBySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const words = (edition.collection ?? edition.title).toUpperCase().split(' ');
  // "THE 2027" / "COLLECTION": the last word takes the second line.
  const lines = words.length > 1 ? [words.slice(0, -1), words.slice(-1)] : [words];

  return (
    <>
      {/* The artboard is alone on the page: no age gate over it, no dev badge on it. */}
      <style>{`#age-gate, nextjs-portal { display: none !important; } body { overflow: hidden; }`}</style>

      <main
        id="share-card"
        className="tone-ink relative h-[630px] w-[1200px] overflow-hidden"
        aria-label="SLAPPZ share card artboard"
      >
        {/* The shelf: a lemon field the four tubes stand in front of. */}
        <div className="tone-lemon absolute inset-y-0 right-0 w-[500px]">
          <p className="plate absolute right-[40px] top-[44px] text-[15px]!">{edition.title}</p>
        </div>

        <div className="absolute left-[64px] top-[60px] w-[620px]">
          <SlappzWordmark size="hero" className="h-[124px]!" />

          <h1 className="display mt-[30px] text-[98px] leading-[0.82]">
            {lines.map((line) => (
              <span key={line.join(' ')} className="block whitespace-nowrap">
                {line.map((w, j) => (
                  <span key={w} className={/^\d+$/.test(w) ? 'text-edition' : undefined}>
                    {j > 0 ? ' ' : ''}
                    {w}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="mt-[26px] flex items-center gap-3">
            <span className="plate text-[15px]!">
              {packs.length} new {packs[0]?.format ?? ''} pre-rolls
            </span>
            {edition.release === 'coming-soon' && (
              <span className="border-2 border-edition px-3 py-[7px] font-mono text-[15px] font-bold uppercase leading-none tracking-[0.2em] text-edition">
                Coming soon
              </span>
            )}
          </p>
        </div>

        {/* Fanned from the foot, so they read as four tubes stood together rather than a row. */}
        <ul className="absolute bottom-[104px] right-[38px] flex w-[424px] items-end justify-between">
          {packs.map((p, i) => (
            <li key={p.slug} className="pack-stand relative">
              <Image
                src={`/brand/slappz/product/run02/${p.slug}-pack.webp`}
                alt={`${p.name} ${p.format} pre-roll`}
                width={350}
                height={1320}
                unoptimized
                className="h-[410px] w-auto origin-bottom"
                style={{ transform: `rotate(${[-5, -1.7, 1.7, 5][i % 4]}deg)` }}
              />
            </li>
          ))}
        </ul>

        {/* The bar the tubes stand on, as on the cover — there it is the ZIP box. */}
        <div className="tone-acid absolute inset-x-0 bottom-0 flex h-[104px] items-center justify-between px-[64px]">
          <p className="display text-[46px] leading-none">FIND A SHOP NEAR YOU →</p>
          <p className="font-mono text-[22px] font-bold uppercase tracking-[0.2em]">slappz.nyc</p>
        </div>
      </main>
    </>
  );
}
