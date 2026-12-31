import type { Product } from '@/lib/types';

/**
 * SLAPPZ PRODUCTS
 * ===============
 *
 * The range SLAPPZ supplied on 2026-12-29 in their R9 pre-roll deck, which also carries the
 * pack art the shots are cut from — see /brand/ASSET_MANIFEST.md § 2. The previous three
 * SKUs (Perm Marker, Bubba Kush, Sour Diesel) were removed on SLAPPZ's instruction in the
 * same message; do not reinstate them from the old strain sheets.
 *
 * What is deliberately NOT here:
 *   - PRICE. Set by each retailer, varies by shop, and stale pricing on a brand site is
 *     worse than none.
 *   - THC PERCENTAGE. Batch-specific and measured by the retailer's supplier, not a fixed
 *     property of the SKU.
 *   - EFFECTS. Retailers list these; a brand asserting them is a compliance problem.
 *
 * Strain type is included because it is printed on the pack itself.
 *
 * The strain sheets carry an EFFECTS panel and a strain-info paragraph. Those are SLAPPZ's
 * own words on SLAPPZ's own artwork, and they are deliberately NOT lifted into this data:
 * the moment they are typed in here they become the SITE's structured assertion about how a
 * cannabis product makes you feel, which is the compliance problem the rule above describes.
 *
 * Do NOT add strains from generic cannabis databases — a strain existing in the world is
 * not evidence that SLAPPZ sells it. See CLAUDE.md § RETAILER RULES.
 *
 * There is NO 10-pack. One was listed here on the strength of a retailer's menu; SLAPPZ has
 * since confirmed they do not sell one, and SLAPPZ is the authoritative source for their own
 * range. A retailer listing is evidence a SKU might exist, not that it does — do not add it
 * back from a menu.
 */
export const products: Product[] = [
  {
    id: 'prd_z_bomb_1g',
    slug: 'z-bomb-1g',
    name: 'Z-Bomb',
    category: 'pre-roll',
    format: '1g',
    strainType: 'HYBRID',
    image: '/brand/slappz/product/slappz-z-bomb-1g.webp',
    // SLAPPZ announced it as 'the first of our 2027 strain spotlights' (p/Dhf37oYxAiq).
    tagline: 'First out of the 2027 Collection.',
    verified: true,
  },
  {
    id: 'prd_champagne_kush_1g',
    slug: 'champagne-kush-1g',
    name: 'Champagne Kush',
    category: 'pre-roll',
    format: '1g',
    strainType: 'INDICA',
    image: '/brand/slappz/product/slappz-champagne-kush-1g.webp',
    // No effect language: 'heavier lean' was a claim nobody had substantiated.
    tagline: 'The only indica in the run.',
    verified: true,
  },
  {
    id: 'prd_chocolate_thai_1g',
    slug: 'chocolate-thai-1g',
    name: 'Chocolate Thai',
    category: 'pre-roll',
    format: '1g',
    strainType: 'HYBRID',
    image: '/brand/slappz/product/slappz-chocolate-thai-1g.webp',
    tagline: 'A legacy name, brought legal.',
    verified: true,
  },
  {
    id: 'prd_sour_power_1g',
    slug: 'sour-power-1g',
    name: 'Sour Power',
    category: 'pre-roll',
    format: '1g',
    strainType: 'SATIVA',
    image: '/brand/slappz/product/slappz-sour-power-1g.webp',
    // SLAPPZ's own line for it (p/Dhk4PzSBD_k, 2026-12-30). It names the strain's lineage;
    // it does not put the delisted Sour Diesel SKU back on the site.
    tagline: 'The next chapter of the original Sour Diesel.',
    verified: true,
  },
];

export const productBySlug = new Map(products.map((p) => [p.slug, p]));
