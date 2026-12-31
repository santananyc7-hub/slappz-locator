import type { Edition } from '@/lib/types';

/**
 * SLAPPZ EDITIONS
 * ===============
 *
 * Each production run is an edition. This file is the whole index, and it exists so a RUN 03
 * can be added by appending one object here — no component, layout or route changes. The
 * cover and the collection read from it.
 *
 * THERE IS NO RUN 01 RECORD, AND THAT IS DELIBERATE
 * -------------------------------------------------
 * One existed, with an empty product list, feeding an archive section. SLAPPZ asked on
 * 2026-12-30 for Run 01 to come off the site, so the record and the section went with it.
 *
 * Do not re-add it from the three retired strain sheets still sitting in
 * /public/brand/slappz/product (SlappzPerm, Slappzbubba, SlappzSour). Those are Perm Marker,
 * Bubba Kush and Sour Diesel, which SLAPPZ delisted on 2026-12-29 — see the header of
 * `products.ts` and its line "do not reinstate them from the old strain sheets". Publishing
 * them implies an old pack is current, which the asset rules forbid.
 *
 * `status` and `pastEditions` are kept: they are how a RUN 03 demotes Run 02 without a
 * component change. An archive section returns when there is an edition SLAPPZ wants shown.
 *
 * COPY RULE
 * ---------
 * `standfirst` is approved copy or it is absent. Nothing in here may assert a formula,
 * potency, process change or release date that is not evidenced. "Second run" is SLAPPZ's own
 * framing, given on 2026-12-30.
 */
export const editions: Edition[] = [
  {
    id: 'run-02',
    number: '02',
    title: 'Run 02',
    // SLAPPZ's own wording, read off the Z-Bomb key art on @slappz_hq, which foots the
    // frame 'THE SLAPPZ HQ 2027 COLLECTION'. Confirmed by SLAPPZ as running alongside
    // 'Run 02' rather than replacing it.
    collection: 'The 2027 Collection',
    status: 'current',
    standfirst:
      'Four flavors, one full gram each, rolled in Queens and stocked in licensed New York shops.',
    productSlugs: ['z-bomb-1g', 'champagne-kush-1g', 'chocolate-thai-1g', 'sour-power-1g'],
    keyVisual: {
      src: '/brand/slappz/campaign/run02-key-visual.webp',
      alt: 'A SLAPPZ pre-roll tube standing on a subway platform in front of a painted train.',
      // Caption states only what is in the frame. It does NOT name a station or a line: the
      // artwork is illustrated, not a photograph of a real platform (ASSET_MANIFEST § 4).
      caption: 'Run 02 campaign artwork',
    },
  },
];

export const currentEdition = editions.find((e) => e.status === 'current') ?? editions[0];

export const editionById = new Map(editions.map((e) => [e.id, e]));

/** Editions that are not the current one, newest number first. */
export const pastEditions = editions
  .filter((e) => e.status === 'archive')
  .sort((a, b) => b.number.localeCompare(a.number));
