import Image from 'next/image';

import type { Product } from '@/lib/types';

/**
 * HERO PACK — the shelf band across the bottom of the hero
 *
 * The hero's signature motion. It steps through the four SKUs SLAPPZ actually
 * ships, and the pack shot, the chrome strain plate and the category chip all
 * change on the same beat.
 *
 * WHY THIS AND NOT A CAROUSEL
 * ---------------------------
 * A carousel is a control: arrows, dots, swipe, state, a library. This is a
 * declarative stack — all four cells are in the HTML, and CSS decides which is
 * visible. Nothing to hydrate, nothing to wait for, and the full range is in
 * the markup for a crawler and for anyone whose animation never runs. The
 * three stacks stay in sync because they share one set of keyframes and one
 * per-cell delay, not because any code coordinates them (globals.css
 * § PACK SYSTEM).
 *
 * THE BAND IS FULL WIDTH ON PURPOSE
 * ---------------------------------
 * The pack shot is 881 × 168 — a 5.2:1 strip. Any layout that boxes it into a
 * column crushes the label the whole shot exists to show. Run across the
 * bottom of the hero it reads as what it is: product on a shelf, which is the
 * exact moment the page is asking someone to go find.
 *
 * EVERY WORD HERE IS DATA
 * -----------------------
 * Names, strain types and shots come from `src/data/products.ts`. Nothing is
 * typed into this component, so the band cannot claim a SKU the range does not
 * have — CLAUDE.md § RETAILER RULES applies to products as much as to shops.
 *
 * FOUR IS LOAD-BEARING. The keyframes hold each cell for a quarter of the
 * cycle, so the slice below is what keeps a fifth SKU from overlapping two
 * cells on screen instead of breaking the page. If the range changes, the
 * percentages in globals.css § PACK CYCLE have to be regenerated with it.
 */

/** Cycle length. Four SKUs at ~3.2s each — long enough to read a strain name. */
const CYCLE = '13s';

/**
 * The chip colour is the pack's own. Indica is cab yellow on the tube, the
 * other two are acid; this is read off the artwork, not assigned by taste.
 * Both are dark-text-on-fill, which is the only direction acid is allowed to
 * run (SLAPPZ_DIGITAL_SYSTEM.md § 3).
 */
const CHIP_FILL: Record<string, string> = {
  INDICA: 'bg-cab',
  SATIVA: 'bg-acid',
  HYBRID: 'bg-acid',
};

export function HeroPack({ products }: { products: Product[] }) {
  /**
   * `image` and `strainType` are both optional on Product, and a cell with no
   * pack shot would be a blank beat in the cycle rather than a missing card —
   * worse than not being in the band at all. Shots are what this band is, so
   * anything without one is filtered out before the slice.
   */
  const range = products.filter((p): p is Product & { image: string } => Boolean(p.image)).slice(0, 4);

  if (range.length === 0) return null;

  const cell = (i: number) =>
    ({
      '--pack-i': i,
      '--pack-cycle': CYCLE,
    }) as React.CSSProperties;

  const cls = (i: number) => `pack-cell${i === 0 ? ' pack-cell-first' : ''}`;

  return (
    /* CAPPED, AND THIS IS A RESOLUTION LIMIT, NOT A TASTE ONE. The pack shots
       are 881px wide — the width the deck's mockups cut to. Run edge to edge on
       a 1440px monitor the band upscales them past 1.5× and the graffiti on the
       label goes to mush, which is the one thing a product shot cannot afford.
       Below lg the band is full width and DOWNSCALING, which is sharp. */
    <div className="relative mx-auto max-w-[980px]">
      {/* THE TUBE. Fixed aspect so the band reserves its own height before the
          shots decode — a 5:1 strip appearing late would shove the whole hero
          (CLAUDE.md § PERFORMANCE: low layout shift). */}
      <div className="pack-stack w-full" style={{ aspectRatio: '881 / 168' }}>
        {range.map((product, i) => (
          <div key={product.id} className={cls(i)} style={cell(i)}>
            <div className="pack-float relative h-full w-full">
              <Image
                src={product.image}
                alt={`${product.name} — SLAPPZ 1g pre-roll`}
                width={881}
                height={168}
                sizes="(min-width: 1024px) 1200px, 100vw"
                priority={i === 0}
                loading={i === 0 ? undefined : 'lazy'}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        ))}
      </div>

      {/* THE PLATE ROW — the pack's own bottom edge, rebuilt at page scale:
          chrome strain name on the left, category chip and format on the
          right, exactly the order printed on the tube. */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-hairline pt-4">
        <div className="pack-stack">
          {range.map((product, i) => (
            <span key={product.id} className={cls(i)} style={cell(i)}>
              <span className="chrome display block text-[28px] italic leading-none sm:text-[40px] lg:text-[48px]">
                {product.name.toUpperCase()}
              </span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="pack-stack">
            {range.map((product, i) => (
              <span key={product.id} className={cls(i)} style={cell(i)}>
                <span
                  className={`meta block px-2.5 py-1.5 text-[11px] text-ink sm:text-[12px] ${
                    (product.strainType && CHIP_FILL[product.strainType]) || 'bg-acid'
                  }`}
                >
                  {product.strainType ?? 'PRE-ROLL'}
                </span>
              </span>
            ))}
          </div>

          <span className="meta text-[11px] text-muted sm:text-[12px]">PRE-ROLL</span>

          {/* The 1G badge sits top-right on the pack. Here it closes the row,
              because on a page the format is the last thing read, not the
              first. */}
          <span className="meta ml-2 border border-hairline-strong px-2.5 py-1.5 text-[11px] text-paper sm:text-[12px]">
            1G
          </span>
        </div>
      </div>
    </div>
  );
}
