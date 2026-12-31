import type { RecordEntry } from '@/lib/types';

/**
 * BETWEEN RUNS — what SLAPPZ did between its first run and the 2027 Collection.
 *
 * Every line here was read off SLAPPZ's own Instagram (@slappz_hq) on 2026-12-30, and each
 * entry keeps the shortcode of the post it came from (instagram.com/p/<shortcode>). The
 * rules this file is held to:
 *
 *   - NO SOURCE, NO ENTRY. If it cannot be pointed at a post, it is not history, it is copy.
 *   - MONTHS, NOT DAYS. Several of these are recap posts; the post date is not reliably the
 *     event date. The one exception is Halloween Eve, where the caption states the date.
 *   - A SHOP IS NAMED ONLY IF IT IS ALREADY A VERIFIED RETAILER in `retailers.ts`, and the
 *     entry is about something that happened there, never about what it stocks.
 *   - NO PEOPLE. The feed is full of named guests and friends. None of them are here.
 *   - NEWEST LAST. It reads left to right as a run-up to the collection.
 *
 * To add to it: find the post, write one plain sentence, record the shortcode.
 */
export const record: RecordEntry[] = [
  {
    when: 'Summer 2026',
    title: 'The debut',
    body: 'SLAPPZ arrives in licensed New York shops.',
    sources: ['Dcs5nDYkXHS', 'DfvoKy9u7TK'],
  },
  {
    when: 'Aug 2026',
    title: 'Outside every week',
    body: 'Four pop-ups in three weeks: Woodside, Whitestone, Arverne and Rockaway Beach.',
    sources: ['Db_QkgGOEr0', 'DcE5GXFzO1o', 'DcW0D2uTa7Y', 'Dc1rcCUNpur'],
  },
  {
    when: 'Sep 2026',
    title: 'Revelry Buyers Club',
    body: 'On the floor with growers, buyers and retailers.',
    sources: ['DdkmMVtOyws', 'DdeFrEPx7lB'],
  },
  {
    when: 'Sep 2026',
    title: 'The locator goes live',
    body: 'slappz.nyc starts answering one question: where can I buy it.',
    sources: ['Dd2ZwpWOvsf'],
  },
  {
    when: 'Oct 2026',
    title: 'Hall of Flowers NYC',
    body: 'Second trade floor of the fall, with the shops that carry it in the building.',
    sources: ['DezVgxqROmk', 'DexOBimtZVP'],
  },
  {
    when: 'Oct 2026',
    title: 'Behind the counter',
    body: 'Budtender training at GreenCup, so the person selling it can speak on it.',
    sources: ['De2QoRJBbfE'],
    retailerSlug: 'greencup',
  },
  {
    when: 'Oct 30, 2026',
    title: 'Halloween Eve',
    body: 'Costumes-encouraged pop-up in Brooklyn Heights.',
    sources: ['DfHuWHax_0M'],
  },
  {
    when: 'Nov 2026',
    title: 'Turkey drive',
    body: 'Out supporting Herbarium’s Thanksgiving turkey drive.',
    sources: ['Df-kpnthc-2'],
    retailerSlug: 'herbarium',
  },
  {
    when: 'Dec 2026',
    title: 'The 2027 Collection',
    body: 'Z-Bomb announced first. Sour Power next.',
    sources: ['Dhf37oYxAiq', 'Dhk4PzSBD_k'],
  },
];
