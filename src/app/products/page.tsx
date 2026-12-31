import type { Metadata } from 'next';
import Link from 'next/link';

import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/home/ProductCard';
import { ArrowIcon } from '@/components/brand/Icons';
import { products } from '@/data/products';
import { currentEdition } from '@/data/editions';
import { JsonLd } from '@/components/site/JsonLd';
import { productListLd, breadcrumbLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Products — SLAPPZ 1g Pre-Rolls',
  description:
    'SLAPPZ 1g pre-rolls, sold at licensed New York dispensaries. See the range and find the nearest shop carrying it.',
  alternates: { canonical: '/products' },
};

/**
 * PRODUCTS.
 *
 * Only SKUs with public evidence appear here. No potency figures, terpene profiles, effects
 * or award claims — none of that is verified, and inventing it on a cannabis brand's site is
 * both a compliance problem and a trust problem. See CLAUDE.md § RETAILER RULES.
 */
export default function ProductsPage() {
  return (
    <>
      <JsonLd data={productListLd(products, '/products')} />
      <JsonLd data={breadcrumbLd([{ name: 'Products', path: '/products' }])} />
      <Header />
      <main>
        <PageHero
          tone="lemon"
          kicker="PRODUCTS"
          title={
            <>
              THE <span className="extrude">LINEUP</span>
            </>
          }
          lead="Premium New York flower, rolled. Sold through licensed dispensaries across the city."
        >
          <Link href="/#locator" className="btn btn-lg group">
            FIND A SHOP
            <ArrowIcon size={20} className="arrow-step" />
          </Link>
        </PageHero>

        {/* One full-width row per product, the pack as large as the row allows, alternating
            sides. Four products do not need a grid of cards; they need room. */}
        <section className="tone-ink px-5 pb-6 sm:px-8">
          <div className="mx-auto max-w-[1400px]">
            {products.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                flip={i % 2 === 1}
                comingSoon={
                  currentEdition.release === 'coming-soon' &&
                  currentEdition.productSlugs.includes(product.slug)
                }
              />
            ))}
          </div>
        </section>

        <section className="tone-pulp px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <h2 className="display text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.82]">
              A NOTE ON
              <br />
              WHAT&apos;S LISTED
            </h2>
            <div className="soft space-y-4 text-[17px] leading-relaxed">
              <p>
                SLAPPZ products are made under a New York OCM Processor (Type 3) licence and
                tested under the state&apos;s regulated framework before they reach a shelf.
                Which SKUs a given shop has in stock is up to that shop and changes
                constantly — this page shows the range, not any single store&apos;s menu.
              </p>
              <p>
                Availability at a specific retailer is only shown on that retailer&apos;s page
                when it has actually been confirmed.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
