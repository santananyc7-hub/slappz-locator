/**
 * Core domain model for the SLAPPZ locator.
 *
 * These types are the contract between data sources (seed file today; Dutchie / Jane /
 * distributor feeds / Supabase later) and the UI. Components import types from here and
 * read data through `src/lib/repository` — never from a data file directly.
 */

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Address = {
  street: string;
  city: string;
  state: string;
  zip: string;
};

/**
 * How a retailer's SLAPPZ availability was confirmed. Required — a retailer without an
 * evidence trail does not belong in the app. See CLAUDE.md § RETAILER RULES.
 */
export type Verification = {
  /** Where confirmation came from, e.g. "Retailer website — dedicated SLAPPZ brand page". */
  source: string;
  /** How much we trust that SLAPPZ is actually on the shelf. */
  confidence: 'high' | 'medium' | 'low';
  /** Public URL backing the claim, when one exists. */
  url?: string;
};

export type Retailer = {
  id: string;
  slug: string;
  name: string;

  address: Address;
  coordinates: Coordinates;
  neighborhood?: string;
  /** Borough / region grouping, used for SEO landing copy. */
  borough?: string;

  website?: string;
  /** Only set when a real, verified online menu exists. Drives the SHOP STORE button. */
  menuUrl?: string;
  phone?: string;
  instagram?: string;

  /**
   * Product slugs confirmed available at this retailer. Empty means "not verified",
   * NOT "not stocked" — the UI must never render an absence as a claim.
   */
  availableProducts?: string[];

  featured?: boolean;
  active: boolean;

  /** ISO date (YYYY-MM-DD) the listing was last confirmed. */
  lastVerified?: string;
  verification?: Verification;

  /** Internal-only. Never rendered on the consumer site. */
  notes?: string;

  hours?: string;
  licenseNumber?: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category?: 'pre-roll' | 'flower' | 'multi-pack';
  /** Pack format, e.g. "1g" or "10 × 1g". */
  format?: string;
  /** Strain classification as printed on the pack. Never a potency or effect claim. */
  strainType?: 'HYBRID' | 'INDICA' | 'SATIVA';
  image?: string;
  /**
   * Short descriptive line. Must describe only what the format IS — never invent potency,
   * terpenes, effects or awards. See CLAUDE.md § RETAILER RULES.
   */
  tagline?: string;
  /**
   * Set when SLAPPZ says the SKU is not currently in production or distribution.
   *
   * This is a BRAND-level statement, not a shelf-level one, and only SLAPPZ can make it —
   * per-retailer stock is not something this site knows or claims (see CLAUDE.md § RETAILER
   * RULES). A sold-out SKU stays listed so the range still reads correctly; what changes is
   * that the card stops sending anyone to the locator to look for it.
   */
  soldOut?: boolean;
  /** Only true for SKUs evidenced publicly. */
  verified: boolean;
};

/** A retailer plus derived, request-specific fields. */
export type RetailerResult = Retailer & {
  /** Straight-line distance in miles from the searched origin. */
  distanceMiles: number;
};

export type GeocodeResult = {
  latitude: number;
  longitude: number;
  /** Human-readable echo of what we matched, e.g. "Astoria, Queens, NY". */
  label: string;
  zip?: string;
  /** Where the match came from — local table is instant, remote is a network call. */
  source: 'zip-table' | 'place-table' | 'nominatim' | 'device';
};

/**
 * An anonymous record that someone looked for SLAPPZ somewhere it isn't.
 * Coordinates are rounded before persistence — see repository/demand.ts.
 */
export type DemandSignal = {
  id: string;
  zip?: string;
  /** Rounded to ~1km. Never store precise device location. */
  approxLatitude?: number;
  approxLongitude?: number;
  label?: string;
  createdAt: string;
  /** Set when the customer explicitly asked us to bring SLAPPZ there. */
  requested?: boolean;
  /** Optional, self-submitted, only via the BRING SLAPPZ HERE form. */
  contact?: string;
  /** Optional shop the customer wants SLAPPZ stocked in. Self-submitted, free text. */
  note?: string;
  /** Campaign attribution, when present. */
  utm?: Record<string, string>;
};

export type DemandAggregate = {
  zip: string;
  label?: string;
  count: number;
  requests: number;
  lastSeen: string;
};

/**
 * A production run, presented as an issue of a magazine.
 *
 * The archive is built from these rather than from a product filter, so a new run is one
 * object in `src/data/editions.ts` and nothing else. See that file for why `productSlugs`
 * may legitimately be empty — an edition whose SKUs are not cleared for display is still a
 * real edition, and must not be back-filled from retired artwork.
 */
/**
 * One dated line in the record of what SLAPPZ has done between runs. Every entry carries
 * the @slappz_hq post it was read from: an entry with no source does not go in.
 */
export type RecordEntry = {
  /** Month the thing happened, as printed. Month-level on purpose: a post date is not always the event date. */
  when: string;
  title: string;
  body: string;
  /** Instagram shortcodes of the posts this was read from. Provenance, never rendered. */
  sources: string[];
  /** Slug of a verified retailer this entry names, if any. Links to its page. */
  retailerSlug?: string;
};

export type Edition = {
  id: string;
  /** Zero-padded, as it is set on the page: '01', '02'. */
  number: string;
  /** The sequence name: 'Run 02'. The folio voice — archive, counters, edition tag. */
  title: string;
  /**
   * SLAPPZ's own public name for the drop, as it appears on their key art:
   * 'THE SLAPPZ HQ 2027 COLLECTION'. The cover voice.
   *
   * Two names, deliberately, because SLAPPZ uses two. The sequence name is how a run is
   * identified against the others; the collection name is how it is sold. A magazine does
   * the same thing — the name is on the cover, the issue number is in the folio — so the
   * site puts the collection name on the mastheads and keeps the run number for ordering.
   * Optional: no collection name has been approved for Run 01, and one must not be invented.
   */
  collection?: string;
  status: 'current' | 'archive';
  /**
   * Whether the run is on shelves. This drives every availability phrase on the homepage,
   * so it is evidence-led: set it from what SLAPPZ has said publicly, not from a deck.
   * `coming-soon` means the site must not say or imply a shop has it today.
   */
  release: 'coming-soon' | 'out';
  /** Approved copy only. Absent when nothing has been approved. */
  standfirst?: string;
  /** Slugs into `products`. Empty means "not cleared for display", never "none existed". */
  productSlugs: string[];
  /** Internal note for the team. NEVER rendered — see the brief's rule on placeholders. */
  note?: string;
  keyVisual?: { src: string; alt: string; caption?: string };
};
