import type { Metadata } from 'next';
import Link from 'next/link';

import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { PageHero } from '@/components/site/PageHero';
import { ArrowIcon } from '@/components/brand/Icons';
import { listActive } from '@/lib/repository/retailers';
import { buildMarkets } from '@/lib/markets';
import { formatPhone } from '@/lib/geo';
import { JsonLd } from '@/components/site/JsonLd';
import { storeListLd, breadcrumbLd } from '@/lib/seo';
import { fitWords } from '@/lib/fit';

export const metadata: Metadata = {
  title: 'Where to Buy SLAPPZ — Licensed NYC Dispensaries',
  description:
    'Every licensed New York dispensary verified to carry SLAPPZ, grouped by borough and neighborhood. Get directions or search by ZIP.',
  alternates: { canonical: '/where-to-buy-slappz' },
};

export const dynamic = 'force-dynamic';

/**
 * LOCATIONS — the full directory.
 *
 * Nav calls this "LOCATIONS"; the page leads with the brand's own language. Grouped by
 * market with anchors matching the homepage's WHERE SLAPPZ HITS cards, so a click there
 * lands on the right group.
 */
export default async function WhereToBuyPage() {
  const retailers = await listActive();
  const markets = buildMarkets(retailers);

  return (
    <>
      {/* The payload for this page: every listed shop, addressed and geocoded, as one list.
          Without it a crawler sees a wall of names; with it, a directory of N real places. */}
      <JsonLd
        data={storeListLd(
          retailers,
          'Licensed New York dispensaries carrying SLAPPZ',
          '/where-to-buy-slappz',
        )}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Locations', path: '/where-to-buy-slappz' }])} />
      <Header />
      <main>
        <PageHero
          tone="acid"
          kicker="LOCATIONS"
          title={
            <>
              BOROUGH BY
              <br />
              <span className="extrude">BOROUGH</span>
            </>
          }
          lead={`${retailers.length} verified licensed dispensaries across ${markets.length} New York ${
            markets.length === 1 ? 'market' : 'markets'
          }. Every one confirmed — nothing on this page is a guess.`}
        >
          <Link href="/#locator" className="btn btn-lg group">
            SEARCH BY ZIP
            <ArrowIcon size={20} className="arrow-step" />
          </Link>
        </PageHero>

        {/* Jump list. Six markets and twenty-odd shops is a long page; this is the way to
            the one you came for. */}
        <nav aria-label="Markets" className="tone-ink border-b-2 border-hairline-strong px-5 sm:px-8">
          <ul className="mx-auto flex max-w-[1400px] flex-wrap gap-x-7 gap-y-1 py-4">
            {markets.map((market) => (
              <li key={market.slug}>
                <a
                  href={`#${market.slug}`}
                  className="display flex min-h-11 items-center text-[19px] transition-colors hover:text-acid sm:text-[22px]"
                >
                  {market.name}
                  <span className="tabular ml-2 font-mono text-[12px] font-bold text-edition">
                    {market.retailerCount}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {markets.map((market) => {
          const inMarket = retailers.filter(
            (r) => (r.borough ?? r.address.city) === market.name,
          );

          return (
            <section
              key={market.slug}
              id={market.slug}
              className="tone-ink scroll-mt-20 px-5 pt-14 sm:px-8 sm:pt-20"
            >
              <div className="mx-auto max-w-[1400px]">
                {/* A grid, not a wrapping flex row: the name's column has to have a width of
                    its own for the name to be fitted to it. On a phone the count sits under
                    the name instead of beside it. */}
                <div className="grid items-end gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="fit-box">
                    <h2
                      className="display fit leading-[0.8] [--fit-size:clamp(3.25rem,11vw,8.5rem)]"
                      style={fitWords(market.name)}
                    >
                      {market.name}
                    </h2>
                  </div>
                  <p className="plate tabular mb-2 justify-self-start sm:justify-self-end">
                    {market.retailerCount} {market.retailerCount === 1 ? 'SHOP' : 'SHOPS'}
                  </p>
                </div>

                <p className="soft mt-4 max-w-4xl text-[15px] leading-relaxed">
                  {market.neighborhoods.join(' · ')}
                </p>

                {/* An index, not a wall of boxes: each shop is a cell under a rule, and the
                    whole cell is the link. */}
                <ul className="mt-9 grid gap-x-10 border-b-2 border-hairline-strong pb-14 sm:grid-cols-2 sm:pb-20 lg:grid-cols-3">
                  {inMarket.map((retailer) => (
                    <li key={retailer.id} className="rule-t">
                      <Link href={`/stores/${retailer.slug}`} className="group block py-6">
                        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-edition">
                          {retailer.neighborhood}
                        </p>
                        <div className="fit-box mt-2">
                          <h3
                            className="display fit leading-[0.88] transition-colors group-hover:text-acid [--fit-size:clamp(1.9rem,3vw,2.6rem)]"
                            style={fitWords(retailer.name)}
                          >
                            {retailer.name}
                          </h3>
                        </div>
                        <p className="soft mt-3 text-[15px] leading-snug">
                          {retailer.address.street}
                          <br />
                          {retailer.address.city}, {retailer.address.state}{' '}
                          {retailer.address.zip}
                        </p>
                        {retailer.phone && (
                          <p className="soft tabular mt-1.5 text-[15px]">
                            {formatPhone(retailer.phone)}
                          </p>
                        )}
                        <p className="meta mt-4 flex items-center gap-2 text-acid">
                          VIEW STORE
                          <ArrowIcon size={13} className="arrow-step" />
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}

        <section className="tone-lemon px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="display text-[clamp(3rem,10vw,8rem)] leading-[0.8]">
              NOT SEEING <span className="extrude">YOUR AREA?</span>
            </h2>
            <div>
              <p className="text-[18px] font-medium leading-snug sm:text-[20px]">
                This list only includes shops we have actually verified. If SLAPPZ hasn&apos;t
                reached you yet, tell us where you want it — naming a specific shop is the
                most useful thing you can do.
              </p>
              <Link href="/#pull-up" className="btn btn-lg group mt-7">
                BRING SLAPPZ HERE
                <ArrowIcon size={20} className="arrow-step" />
              </Link>
            </div>
          </div>

          <p className="soft rule-t mx-auto mt-14 max-w-[1400px] pt-6 text-[15px] leading-relaxed">
            Listings are verified periodically and do not reflect real-time inventory. Stock
            and hours are set by each retailer — confirm before you travel. 21+ only.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
