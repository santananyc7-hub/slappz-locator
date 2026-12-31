'use client';

import Link from 'next/link';

import { Section } from './Section';
import { BagIcon, NavIcon } from '@/components/brand/Icons';
import { directionsUrl } from '@/lib/geo';
import { track } from '@/lib/analytics';
import { useAttributedHref } from '@/lib/useAttributedHref';
import type { Retailer } from '@/lib/types';
import { fitWords } from '@/lib/fit';

/**
 * WHO'S GOT IT — a short, curated set of verified shops.
 *
 * Deliberately NOT another directory: it shows a handful, leads with the flagship
 * relationships, and every route out of it points back at the locator or at a specific
 * store. The full list lives at /where-to-buy-slappz.
 *
 * The shops are light cards on the black field — the lemon one is the first flagship — each
 * standing on the wordmark's violet extrude. They used to be three dark boxes on a dark
 * page, which is the least visible a list of places to buy something can be.
 */
export function SlappzNearYou({ retailers }: { retailers: Retailer[] }) {
  // Flagships first, then whatever else is verified. Capped — this is a taste of the list.
  const featured = [...retailers]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 3);

  return (
    <Section
      tone="ink"
      kicker="VERIFIED RETAILERS"
      title={
        <>
          WHO&apos;S <span className="extrude">GOT IT</span>
        </>
      }
      lead="A few of the shops carrying SLAPPZ. Search your ZIP for the ones closest to you."
      cta={{ label: 'SEARCH BY ZIP', href: '/#locator' }}
    >
      <div className="grid gap-x-7 gap-y-9 pr-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        {featured.map((retailer, i) => (
          <ShopCard key={retailer.id} retailer={retailer} lead={i === 0} />
        ))}
      </div>
    </Section>
  );
}

function ShopCard({ retailer, lead }: { retailer: Retailer; lead: boolean }) {
  const menuHref = useAttributedHref(retailer.menuUrl);

  return (
    <article
      className={`shop-tag flex flex-col justify-between p-6 sm:p-7 ${lead ? 'tone-lemon' : 'tone-pulp'}`}
    >
      <div>
        <div className="flex min-h-7 items-center justify-between gap-3">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em]">
            {[retailer.neighborhood, retailer.borough ?? retailer.address.city]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {retailer.featured && <span className="plate shrink-0">FLAGSHIP</span>}
        </div>

        <div className="fit-box mt-5">
          <h3
            className={`display fit leading-[0.84] ${lead ? '[--fit-size:clamp(2.6rem,5vw,4.25rem)]' : '[--fit-size:clamp(2.2rem,3.6vw,3.1rem)]'}`}
            style={fitWords(retailer.name)}
          >
            {retailer.name}
          </h3>
        </div>

        <p className="soft mt-4 text-[15px] leading-snug">
          {retailer.address.street}
          <br />
          {retailer.address.city}, {retailer.address.state} {retailer.address.zip}
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-3">
        <a
          href={directionsUrl(retailer)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('directions_click', { retailer: retailer.slug, placement: 'home-near-you' })}
          className="btn btn-sm"
        >
          <NavIcon size={14} />
          DIRECTIONS
        </a>

        {menuHref && (
          <a
            href={menuHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('menu_click', { retailer: retailer.slug, placement: 'home-near-you' })}
            className="btn btn-ghost btn-sm"
          >
            <BagIcon size={14} />
            SHOP
          </a>
        )}

        <Link
          href={`/stores/${retailer.slug}`}
          className="flex min-h-11 items-center px-1 font-mono text-[12px] font-bold uppercase tracking-[0.16em] underline decoration-2 underline-offset-4"
        >
          DETAILS
        </Link>
      </div>
    </article>
  );
}
