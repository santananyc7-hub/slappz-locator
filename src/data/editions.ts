import type { Edition } from '@/lib/types';

/**
 * SLAPPZ EDITIONS
 * ===============
 *
 * Each production run is an edition. This file is the whole index, and it exists so a RUN 03
 * can be added by appending one object here — no component, layout or route changes. The
 * cover, the collection and the archive all read from it.
 *
 * WHY THE ARCHIVE DOES NOT LIST RUN 01's PRODUCTS
 * -----------------------------------------------
 * It would be easy to populate `run-01` from the three retired strain sheets still sitting in
 * /public/brand/slappz/product (SlappzPerm, Slappzbubba, SlappzSour). Do not.
 *
 * SLAPPZ removed Perm Marker, Bubba Kush and Sour Diesel from the range on 2026-12-29 and
 * said so explicitly — see the header of `products.ts`, which records the instruction and the
 * line "do not reinstate them from the old strain sheets". An archive spread that lists them
 * puts delisted SKUs back on a public page, and the brief's own asset rule forbids implying
 * an old pack is current.
 *
 * So `run-01` is a real edition record with an EMPTY product list. The archive renders it as
 * a dated entry rather than a grid of packs, which is accurate: the edition happened, and
 * what shipped in it is not ours to publish yet. Fill `productSlugs` only when SLAPPZ
 * confirms which SKUs may be shown as history — that is an approval, not a data-entry job.
 *
 * COPY RULE
 * ---------
 * `standfirst` is approved copy or it is absent. Nothing in here may assert a formula,
 * potency, process change or release date that is not evidenced. "Second run" is SLAPPZ's own
 * framing, given on 2026-12-30; the Run 01 date is deliberately NOT stated because nobody has
 * confirmed one.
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
  {
    id: 'run-01',
    number: '01',
    title: 'Run 01',
    status: 'archive',
    // No standfirst and no date. Both would be invented — see the copy rule above.
    productSlugs: [],
    note:
      'Run 01 SKUs (Perm Marker, Bubba Kush, Sour Diesel) were delisted by SLAPPZ on ' +
      '2026-12-29. Needs SLAPPZ approval before any of them appear as archive history.',
  },
];

export const currentEdition = editions.find((e) => e.status === 'current') ?? editions[0];

export const editionById = new Map(editions.map((e) => [e.id, e]));

/** Editions that are not the current one, newest number first. */
export const pastEditions = editions
  .filter((e) => e.status === 'archive')
  .sort((a, b) => b.number.localeCompare(a.number));
