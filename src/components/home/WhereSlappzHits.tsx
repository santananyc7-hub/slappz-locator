import Link from 'next/link';

import { Section } from './Section';
import { ArrowIcon } from '@/components/brand/Icons';
import { buildMarkets } from '@/lib/markets';
import type { Retailer } from '@/lib/types';
import { fitWords } from '@/lib/fit';

/**
 * BOROUGH BY BOROUGH — geographic discovery, set as an index.
 *
 * It was a grid of six identical boxes. A list of places is a LIST: one full-width row per
 * market, the name as large as the row allows, the shop count beside it. Each row is a link
 * and fills from the left on hover (`market-row` in globals.css).
 *
 * Markets are derived from verified retailers, so this can never claim a borough SLAPPZ
 * hasn't reached, and the counts cannot drift from the data.
 */
export function WhereSlappzHits({ retailers }: { retailers: Retailer[] }) {
  const markets = buildMarkets(retailers);

  return (
    <Section
      id="where-slappz-hits"
      tone="lemon"
      kicker="LOCATIONS"
      title={
        <>
          BOROUGH
          <br />
          BY BOROUGH
        </>
      }
      lead="Every market it has reached so far. New York only — when that changes, so does this."
      cta={{ label: 'VIEW ALL LOCATIONS', href: '/where-to-buy-slappz' }}
    >
      <ul className="rule-t">
        {markets.map((market) => (
          <li key={market.slug}>
            <Link href={`/where-to-buy-slappz#${market.slug}`} className="market-row group">
              {/* The grid cell is the box and the name is fitted to it: WESTCHESTER is half
                  as long again as QUEENS and used to run under its own neighbourhoods. */}
              <span className="market-name fit-box">
                <span
                  className="display fit block leading-[0.82] [--fit-size:clamp(2.6rem,7.4vw,5.75rem)]"
                  style={fitWords(market.name)}
                >
                  {market.name}
                </span>
              </span>
              <span className="market-count market-num tabular font-mono text-[13px] font-bold uppercase tracking-[0.16em]">
                {market.retailerCount} {market.retailerCount === 1 ? 'SHOP' : 'SHOPS'}
              </span>
              <span className="market-hoods soft mt-2 text-[14px] leading-relaxed lg:mt-0">
                {market.neighborhoods.join(' · ')}
              </span>
              <span className="market-arrow" aria-hidden="true">
                <ArrowIcon size={30} className="arrow-step" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
