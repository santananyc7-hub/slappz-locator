'use client';

import { BagIcon, NavIcon, PhoneIcon } from '@/components/brand/Icons';
import { directionsUrl, formatDistance, formatPhone } from '@/lib/geo';
import { track } from '@/lib/analytics';
import { useAttributedHref } from '@/lib/useAttributedHref';
import type { RetailerResult } from '@/lib/types';
import { fitWords } from '@/lib/fit';

/**
 * THE ANSWER.
 *
 * This card is the whole product: a customer arriving from Instagram should be able to read
 * the shop name, how far it is, and tap DIRECTIONS without scrolling or thinking. Everything
 * else on the page is secondary to it, and it is styled accordingly: the one lemon field in
 * the results, standing on the violet extrude, with the distance set as large as the name.
 *
 * It reads its colours from the field (FIELDS, globals.css). The mark that used to sit in
 * the corner is gone — the wordmark is already in the header above it.
 */
export function NearestCard({ retailer }: { retailer: RetailerResult }) {
  const phone = formatPhone(retailer.phone);
  const menuHref = useAttributedHref(retailer.menuUrl);

  return (
    <section
      className="tone-lemon relative p-5 shadow-[8px_8px_0_0_var(--color-violet)] sm:p-8"
      aria-labelledby="nearest-name"
    >
      <p className="plate">NEAREST SLAPPZ</p>

      <div className="fit-box mt-4">
        <h2
          id="nearest-name"
          className="display fit leading-[0.82] text-balance [--fit-size:clamp(2.75rem,11.5vw,4.5rem)]"
          style={fitWords(retailer.name)}
        >
          {retailer.name}
        </h2>
      </div>

      <p className="meta soft mt-3">
        {[retailer.neighborhood, retailer.borough ?? retailer.address.city]
          .filter(Boolean)
          .join(' · ')}
      </p>

      <p className="display tabular mt-5 text-[clamp(2.5rem,10vw,3.75rem)] leading-[0.85]">
        <span className="extrude">{formatDistance(retailer.distanceMiles)}</span> AWAY
      </p>

      <p className="mt-4 text-[16px] leading-snug">
        {retailer.address.street}, {retailer.address.city}, {retailer.address.state}{' '}
        {retailer.address.zip}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={directionsUrl(retailer)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('directions_click', { retailer: retailer.slug, placement: 'nearest' })}
          className="btn btn-lg"
        >
          <NavIcon size={18} />
          GET DIRECTIONS
        </a>

        {menuHref && (
          <a
            href={menuHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('menu_click', { retailer: retailer.slug, placement: 'nearest' })}
            className="btn btn-ghost sm:min-h-[4.25rem]!"
          >
            <BagIcon size={16} />
            SHOP STORE
          </a>
        )}

        {phone && (
          <a href={`tel:${retailer.phone}`} className="btn btn-ghost sm:hidden!">
            <PhoneIcon size={16} />
            CALL
          </a>
        )}
      </div>

      <p className="soft mt-5 text-[14px] leading-relaxed">
        Stock changes. Call ahead or check the store menu to confirm SLAPPZ is on the shelf
        today.
      </p>
    </section>
  );
}
