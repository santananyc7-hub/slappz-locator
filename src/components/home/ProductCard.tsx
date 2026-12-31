import Image from 'next/image';
import Link from 'next/link';

import { ArrowIcon } from '@/components/brand/Icons';
import type { Product } from '@/lib/types';
import { fitWords } from '@/lib/fit';

/**
 * Product card.
 *
 * Renders a real pack shot when `product.image` is set, and falls back to a TYPOGRAPHIC
 * treatment when it isn't — the format number blown up and given the wordmark's violet
 * block-shadow.
 *
 * The fallback stays for future SKUs that arrive before their photography does — inventing a
 * render of the packaging is off the table (CLAUDE.md § NEVER). Dropping a file into
 * /public/brand/slappz/product/ and setting `image` on the product switches a card over with
 * no layout changes. See /brand/ASSET_MANIFEST.md § 2.
 *
 * The image frame is 5:2. It was 4:3 when the cards ran on square menu cut-outs; SLAPPZ's own
 * pack shots are a wide band of roughly 4:1, and `object-contain` left them floating in a
 * third of the frame with dead space above and below.
 *
 * A sold-out SKU keeps its card, because the range should still read correctly, but loses its
 * link to the locator. Sending someone to search 25 shops for something SLAPPZ is not
 * currently producing wastes their trip and is exactly the false impression CLAUDE.md
 * § RETAILER RULES is there to prevent.
 */
export function ProductCard({
  product,
  flip = false,
  comingSoon = false,
}: {
  product: Product;
  /** Puts the pack on the right, so consecutive rows alternate. */
  flip?: boolean;
  /**
   * True while the product's edition has not reached a shelf. The row then says so and does
   * not offer to "find" it — see `release` in src/data/editions.ts.
   */
  comingSoon?: boolean;
}) {
  const label = [product.strainType, product.format, product.category?.replace('-', ' ')]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="rule-b grid items-center gap-x-14 gap-y-7 py-12 sm:py-16 lg:grid-cols-2">
      {product.image ? (
        <div className={`relative aspect-5/2 w-full ${flip ? 'lg:order-2' : ''}`}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-contain ${
              // Desaturated rather than dimmed: the pack shot stays legible, but it reads as
              // shelved next to the ones that are in production.
              product.soldOut ? 'opacity-60 saturate-[0.45]' : ''
            }`}
          />
        </div>
      ) : (
        <p
          className={`display extrude text-[clamp(5rem,16vw,11rem)] leading-[0.8] ${flip ? 'lg:order-2' : ''}`}
          aria-hidden="true"
        >
          {product.format}
        </p>
      )}

      <div>
        <div className="flex flex-wrap items-center gap-3">
          {label && <span className="plate">{label}</span>}
          {product.soldOut ? (
            <span className="border-2 border-magenta px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.2em] text-magenta">
              Sold out
            </span>
          ) : (
            comingSoon && (
              <span className="border-2 border-edition px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.2em] text-edition">
                Coming soon
              </span>
            )
          )}
        </div>

        <div className="fit-box mt-5">
          <h2
            className="display fit leading-[0.8] [--fit-size:clamp(3.25rem,9.5vw,7.5rem)]"
            style={fitWords(product.name)}
          >
            {product.name}
          </h2>
        </div>

        {product.tagline && (
          <p className="soft mt-5 max-w-md text-[18px] leading-relaxed">{product.tagline}</p>
        )}

        {product.soldOut ? (
          <p className="mt-7 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-muted">
            Back soon
          </p>
        ) : comingSoon ? (
          <Link href="/#locator" className="btn btn-ghost group mt-7">
            SHOPS THAT CARRY SLAPPZ
            <ArrowIcon size={16} className="arrow-step" />
          </Link>
        ) : (
          <Link href="/#locator" className="btn group mt-7">
            FIND A SHOP
            <ArrowIcon size={16} className="arrow-step" />
          </Link>
        )}
      </div>
    </article>
  );
}
