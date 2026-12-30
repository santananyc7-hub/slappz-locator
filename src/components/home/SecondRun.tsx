import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";

import { ArrowIcon } from "@/components/brand/Icons";
import type { Product } from "@/lib/types";

/**
 * SECOND RUN — the homepage's product headline.
 *
 * This sits directly under the hero, ABOVE the map, and it is the largest block on the
 * page. That is deliberate and it is a departure: CLAUDE.md § NAVIGATION VS HOMEPAGE says
 * never to bury the locator under a marketing homepage, and SLAPPZ asked on 2026-12-30 for
 * the products to be the highlight and for the second run to be announced.
 *
 * The rule is honoured rather than overridden: the ZIP search is still in the first screen,
 * inside the hero, so the five-second bar in § MOBILE-FIRST is unaffected. What moved is
 * what comes NEXT — the range, rather than the map. Someone who already knows they want
 * SLAPPZ searches in the hero; someone who arrived from a drop post sees the drop.
 *
 * It renders only on the IDLE locator state. Once a customer has searched, they have asked
 * a question and the answer belongs directly under the hero — a product band between the
 * search and its results would be an ad interrupting a query.
 *
 * WHAT THIS CLAIMS, AND WHY IT IS ONLY THIS MUCH
 * ----------------------------------------------
 * It states that this is the second run and that the four SKUs are the range. Both come
 * from SLAPPZ directly, which § RETAILER RULES treats as authoritative for SLAPPZ's own
 * product.
 *
 * It does NOT claim a date, a batch size, a sell-out, a "back by demand", or that any
 * particular shop has it in stock right now — none of that is evidenced, and inventing it
 * on a cannabis brand's site is the same failure as inventing a retailer. If SLAPPZ supplies
 * a drop date or a run size, it goes in `src/data/products.ts`, not hardcoded here.
 */
export function SecondRun({ products }: { products: Product[] }) {
  return (
    <section
      id="second-run"
      aria-labelledby="second-run-title"
      className="border-t border-hairline"
    >
      {/* Announcement rail. Dark type on acid fill — the one acid treatment § ACCESSIBILITY
          allows besides acid-on-dark. Never acid text on white. */}
      <div className="bg-acid text-ink">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3.5 sm:px-6">
          <span className="display text-[18px] leading-none sm:text-[22px]">
            SECOND RUN · OUT NOW
          </span>
          {/* SLAPPZ's own tagline, from the Instagram bio — see CLAUDE.md § WHAT SLAPPZ
              ACTUALLY IS. On a marketing page it earns a place; it is not invented copy. */}
          <span className="meta text-[11px] opacity-75 sm:text-[12px]">
            THE BRAND THAT SLAPPZ
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 sm:pt-16">
        <Reveal variant="lift" className="max-w-3xl">
          <p className="meta text-acid">THE RANGE</p>
          {/* Larger than any other h2 on the page, because this is now the page's subject.
              The second line is dimmed — the reference sites SLAPPZ sent all set a
              statement in two weights like this, and it reads as one sentence falling
              away rather than two headings stacked. */}
          <h2
            id="second-run-title"
            className="display mt-2 text-[46px] leading-[0.88] sm:text-[76px] lg:text-[92px]"
          >
            <span className="block text-paper">THE SECOND RUN</span>
            <span className="block text-muted">IS OUT</span>
          </h2>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-muted sm:text-[17px]">
            Four strains, one gram each, rolled the same way as the first run. Pick the one
            you want and find the shop closest to you.
          </p>
        </Reveal>
      </div>

      {/* The packs. gap-px over a hairline background draws the dividers, so the grid reads
          as one object instead of four bordered boxes — the boxed treatment is what the rest
          of the page uses, and repeating it here would flatten this section back down to the
          weight of every other one. */}
      {/* FULL-BLEED. The packs run edge to edge rather than sitting inside the 1400px
          measure every other section uses — this is the page's subject now, and keeping it
          in the same column as the body copy read as just another content block. */}
      <div className="mt-10 border-y border-hairline">
        <div className="grid grid-cols-2 gap-px bg-hairline lg:grid-cols-4">
          {products.map((product, i) => (
            // Staggered in as the row arrives. The Reveal div IS the grid cell, so the
            // article inside has to fill it — the hairlines between cards are the grid's
            // own background showing through a 1px gap, and a cell that does not cover
            // its cell shows a grey block instead of a rule.
            <Reveal key={product.id} delay={i * 70} className="flex">
              <article className="lift grain group relative flex w-full flex-col justify-between bg-surface p-4 hover:bg-raised sm:min-h-[360px] sm:p-6">
                {/* Wipes in from the left on hover or keyboard focus. focus-within matters:
                    the card's only control is the FIND THIS link, and a keyboard user
                    should get the same signal a mouse gets. */}
                <span
                  aria-hidden="true"
                  className="lift-rule absolute inset-x-0 top-0 h-[3px] bg-acid"
                />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="meta text-[11px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {product.soldOut ? (
                      <span className="meta border border-magenta px-2 py-1 text-[11px] text-magenta">
                        SOLD OUT
                      </span>
                    ) : (
                      product.strainType && (
                        <span className="meta border border-hairline-strong px-2 py-1 text-[11px] text-acid">
                          {product.strainType}
                        </span>
                      )
                    )}
                  </div>

                  {/* 5:2 matches the pack shots' own proportion — see ProductCard. */}
                  <div className="relative mt-4 aspect-5/2 w-full sm:mt-6">
                    <Image
                      src={product.image!}
                      alt={product.name}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className={`lift-media object-contain ${
                        product.soldOut ? "opacity-60 saturate-[0.45]" : ""
                      }`}
                    />
                  </div>
                </div>

                <div className="mt-5 sm:mt-8">
                  <h3 className="display text-[19px] leading-none text-paper sm:text-[28px] lg:text-[34px]">
                    {product.name}
                  </h3>
                  <p className="meta mt-2 text-[10px] text-muted sm:text-[11px]">
                    {product.format} · {product.category?.replace("-", " ")}
                  </p>

                  {product.soldOut ? (
                    <p className="meta mt-5 flex min-h-11 w-full items-center justify-center border border-hairline-strong text-muted">
                      BACK SOON
                    </p>
                  ) : (
                    <Link
                      href="/#locator"
                      className="meta mt-5 flex min-h-11 w-full items-center justify-center gap-2 bg-acid text-ink transition-transform hover:-translate-y-px"
                    >
                      FIND THIS
                      <span className="hidden sm:inline-flex">
                        <ArrowIcon size={13} />
                      </span>
                    </Link>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="meta flex min-h-11 items-center gap-2 border border-hairline-strong px-5 text-paper transition-colors hover:border-acid hover:text-acid"
          >
            ALL FOUR, IN DETAIL
            <ArrowIcon size={13} />
          </Link>
          <Link
            href="/#locator"
            className="meta flex min-h-11 items-center gap-2 px-1 text-muted transition-colors hover:text-acid"
          >
            OR SEARCH YOUR ZIP
            <ArrowIcon size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
