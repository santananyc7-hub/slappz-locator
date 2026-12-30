import type { Metadata } from 'next';

import { Header } from '@/components/site/Header';
import { Marquee } from '@/components/site/Marquee';
import { Footer } from '@/components/site/Footer';
import { LocatorRoot } from '@/components/locator/LocatorRoot';
import { SecondRun } from '@/components/home/SecondRun';
import { WhereSlappzHits } from '@/components/home/WhereSlappzHits';
import { SlappzNearYou } from '@/components/home/SlappzNearYou';
import { ThisIsSlappz } from '@/components/home/ThisIsSlappz';
import { InTheWild } from '@/components/home/InTheWild';
import { PullUpNext } from '@/components/home/PullUpNext';
import { Faq, FAQS } from '@/components/home/Faq';
import { CarrySlappz } from '@/components/home/CarrySlappz';
import { geocode } from '@/lib/geocode';
import { devSceneOverride, getScene } from '@/lib/scene';
import { listActive, nearest } from '@/lib/repository/retailers';
import { products } from '@/data/products';
import { JsonLd } from '@/components/site/JsonLd';
import { brandLd, organizationLd, faqLd, storeListLd } from '@/lib/seo';
import type { GeocodeResult, RetailerResult } from '@/lib/types';

export const metadata: Metadata = {
  title: 'FIND SLAPPZ — Where to Buy SLAPPZ in NYC',
  alternates: { canonical: '/' },
};

const MAX_RESULT_MILES = 25;

/**
 * The homepage is ordered by CUSTOMER JOURNEY, not by the navigation.
 *
 *   FIND IT  →  SEE THE RUN  →  SEE WHO CARRIES IT  →  SEE WHERE IT'S AVAILABLE
 *            →  UNDERSTAND THE BRAND  →  SEE THE CULTURE  →  ASK FOR IT HERE  →  STOCK IT
 *
 * Mirroring the nav order would put ABOUT before the retailers, which is backwards for
 * someone who arrived from Instagram wanting to buy something today. See CLAUDE.md.
 *
 * REORDERED 2026-12-30 on SLAPPZ's instruction: the products are the highlight and the
 * second run is the announcement. THE RANGE moved out of the stacked sections and into
 * SecondRun, which renders between the hero and the map as the largest block on the page.
 *
 * The locator is NOT buried by this, which § NAVIGATION VS HOMEPAGE forbids — the ZIP
 * search is still in the hero, in the first screen. What changed is what follows it.
 *
 * SLAPPZ NEAR YOU now precedes WHERE SLAPPZ HITS: after seeing the range, the next question
 * is who has it near me, not which markets exist.
 *
 * A `?q=` param is resolved on the server so campaign links render real results in the
 * first response — no client round-trip, no spinner, still indexable.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  // New York's time of day and weather, for the hero. Resolved here rather than in the
  // browser so the right frame is in the first HTML — see lib/scene.ts. It never throws and
  // never blocks the page: a failure returns the clear-night scene the site shipped with.
  const scene = devSceneOverride(params) ?? (await getScene());
  const raw = params.q ?? params.zip;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? '';

  const allRetailers = await listActive();

  let initialOrigin: GeocodeResult | null = null;
  let initialResults: RetailerResult[] | null = null;
  let initialClosest: RetailerResult | null = null;
  let initialStatus: 'idle' | 'ok' | 'no-results' | 'unresolved' = 'idle';

  if (query) {
    initialOrigin = await geocode(query);

    if (!initialOrigin) {
      initialStatus = 'unresolved';
    } else {
      const ranked = await nearest({
        latitude: initialOrigin.latitude,
        longitude: initialOrigin.longitude,
      });
      const inRange = ranked.filter((r) => r.distanceMiles <= MAX_RESULT_MILES);

      if (inRange.length > 0) {
        initialResults = inRange.slice(0, 12);
        initialStatus = 'ok';
      } else {
        initialResults = [];
        initialClosest = ranked[0] ?? null;
        initialStatus = 'no-results';
      }
    }
  }

  return (
    <>
      {/* Four nodes rather than one: the company, the product mark, the FAQ (rich-result
          eligible) and the directory of shops this page actually lists. */}
      <JsonLd data={organizationLd()} />
      <JsonLd data={brandLd(allRetailers.length)} />
      <JsonLd data={faqLd(FAQS)} />
      <JsonLd data={storeListLd(allRetailers, 'Licensed New York dispensaries carrying SLAPPZ', '/')} />
      <Header />
      <Marquee />

      <main>
        {/* 1 — FIND IT, and 2 — SEE THE RUN (idle only; see LocatorRoot's afterHero) */}
        <LocatorRoot
          scene={scene}
          allRetailers={allRetailers}
          initialQuery={query}
          initialResults={initialResults}
          initialOrigin={initialOrigin}
          initialClosest={initialClosest}
          initialStatus={initialStatus}
          afterHero={<SecondRun products={products} />}
        />

        {/* 3 — SEE WHO CARRIES IT */}
        <SlappzNearYou retailers={allRetailers} />

        {/* 4 — SEE WHERE IT'S AVAILABLE */}
        <WhereSlappzHits retailers={allRetailers} />

        {/* 5 — UNDERSTAND THE BRAND */}
        <ThisIsSlappz />

        {/* 6 — SEE THE CULTURE */}
        <InTheWild />

        {/* 6b — WEAR IT. PULLED ON SLAPPZ'S INSTRUCTION, 2026-09-25, until there is real
            inventory to sell. The section rendered garments that are not currently stocked,
            which is the merch equivalent of listing a retailer we cannot evidence.

            Deliberately commented out rather than deleted: the component, the renderer and
            src/data/merch.ts are all intact and still build, so restoring it is uncommenting
            this line. Do not delete them — and do not put it back without SLAPPZ confirming
            there is stock. */}
        {/* <Merch /> */}

        {/* 7 — ASK FOR IT HERE */}
        <div id="pull-up">
          <PullUpNext />
        </div>

        {/* 8 — ANSWER THE OBJECTIONS */}
        <Faq />

        {/* 9 — STOCK IT */}
        <CarrySlappz />
      </main>

      <Footer />
    </>
  );
}
