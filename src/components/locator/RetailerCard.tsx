'use client';

import Link from 'next/link';

import { BagIcon, NavIcon, PhoneIcon } from '@/components/brand/Icons';
import { directionsUrl, formatDistance, formatPhone } from '@/lib/geo';
import { track } from '@/lib/analytics';
import { useAttributedHref } from '@/lib/useAttributedHref';
import type { Retailer, RetailerResult } from '@/lib/types';
import { fitWords } from '@/lib/fit';

function isResult(r: Retailer | RetailerResult): r is RetailerResult {
  return typeof (r as RetailerResult).distanceMiles === 'number';
}

/**
 * One shop in the results — a ROW, not a card.
 *
 * The list under a search is a ruled index like the markets list, closest first, and the
 * thing each row leads with is the distance, because that is what the list is sorted by and
 * the only thing that differs at a glance. It used to lead with a rank numeral, which told
 * the customer nothing the order had not already.
 *
 * Selection (a tap here, or a pin on the map) turns the row into a lemon field. That is a
 * tone, not a set of overrides: the type, the buttons and the focus ring all flip with it.
 *
 * SHOP STORE only renders when a verified `menuUrl` exists. CALL only when a phone exists.
 */
export function RetailerCard({
  retailer,
  selected,
  onSelect,
}: {
  retailer: Retailer | RetailerResult;
  selected?: boolean;
  onSelect?: (slug: string) => void;
}) {
  const distance = isResult(retailer) ? formatDistance(retailer.distanceMiles) : null;
  const phone = formatPhone(retailer.phone);
  const menuHref = useAttributedHref(retailer.menuUrl);

  return (
    <article
      onClick={() => onSelect?.(retailer.slug)}
      className={`result-row ${selected ? 'tone-lemon' : 'tone-ink'} grid gap-x-4 px-4 py-6 sm:gap-x-6 sm:px-6 ${
        distance ? 'grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[6rem_minmax(0,1fr)]' : ''
      } ${onSelect ? 'cursor-pointer' : ''}`}
      aria-current={selected ? 'true' : undefined}
    >
      {distance && (
        <p
          className="display tabular pt-0.5 text-[26px] leading-[0.9] text-(--hi) sm:text-[34px]"
          aria-label={`${distance} away`}
        >
          {distance}
        </p>
      )}

      <div className="min-w-0">
        <div className="fit-box">
          <h3
            className="display fit leading-[0.88] [--fit-size:clamp(1.75rem,7vw,2.375rem)]"
            style={fitWords(retailer.name)}
          >
            {retailer.name}
          </h3>
        </div>

        <p className="meta soft mt-2">
          {[retailer.neighborhood, retailer.borough ?? retailer.address.city]
            .filter(Boolean)
            .join(' · ')}
        </p>

        <p className="mt-3 text-[15px] leading-snug">
          {retailer.address.street}, {retailer.address.city}, {retailer.address.state}{' '}
          {retailer.address.zip}
        </p>

        {(retailer.featured || retailer.lastVerified) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            {retailer.featured && <span className="plate">FLAGSHIP</span>}
            {retailer.lastVerified && (
              <span className="meta soft">
                VERIFIED {retailer.lastVerified.replaceAll('-', '.')}
              </span>
            )}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={directionsUrl(retailer)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              track('directions_click', { retailer: retailer.slug, placement: 'card' });
            }}
            className="btn btn-sm"
          >
            <NavIcon size={13} />
            DIRECTIONS
          </a>

          {menuHref && (
            <a
              href={menuHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation();
                track('menu_click', { retailer: retailer.slug, placement: 'card' });
              }}
              className="btn btn-ghost btn-sm"
            >
              <BagIcon size={13} />
              SHOP STORE
            </a>
          )}

          {phone && (
            <a
              href={`tel:${retailer.phone}`}
              onClick={(e) => e.stopPropagation()}
              className="btn btn-ghost btn-sm"
            >
              <PhoneIcon size={13} />
              CALL
            </a>
          )}

          <Link
            href={`/stores/${retailer.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="meta soft flex min-h-11 items-center px-1 underline decoration-2 underline-offset-4"
          >
            DETAILS
          </Link>
        </div>
      </div>
    </article>
  );
}
