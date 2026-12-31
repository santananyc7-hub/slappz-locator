'use client';

import { useEffect } from 'react';

import { BagIcon, NavIcon, PhoneIcon } from '@/components/brand/Icons';
import { directionsUrl } from '@/lib/geo';
import { track } from '@/lib/analytics';
import { useAttributedHref } from '@/lib/useAttributedHref';
import type { Retailer } from '@/lib/types';

/**
 * Client island for the store page — the page itself stays a server component so it renders
 * instantly from a QR code or packaging scan. This handles only the tracked actions.
 */
export function StoreActions({ retailer }: { retailer: Retailer }) {
  const menuHref = useAttributedHref(retailer.menuUrl);

  useEffect(() => {
    track('retailer_view', { retailer: retailer.slug, placement: 'store-page' });
  }, [retailer.slug]);

  return (
    <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
      <a
        href={directionsUrl(retailer)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('directions_click', { retailer: retailer.slug, placement: 'store-page' })}
        className="btn"
      >
        <NavIcon size={16} />
        GET DIRECTIONS
      </a>

      {menuHref && (
        <a
          href={menuHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('menu_click', { retailer: retailer.slug, placement: 'store-page' })}
          className="btn btn-ghost"
        >
          <BagIcon size={16} />
          SHOP STORE
        </a>
      )}

      {retailer.phone && (
        <a
          href={`tel:${retailer.phone}`}
          className="btn btn-ghost"
        >
          <PhoneIcon size={16} />
          CALL
        </a>
      )}
    </div>
  );
}
