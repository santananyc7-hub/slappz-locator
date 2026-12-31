import type { Metadata } from 'next';

import { Header } from '@/components/site/Header';
import { Marquee } from '@/components/site/Marquee';
import { Footer } from '@/components/site/Footer';
import { LocatorRoot } from '@/components/locator/LocatorRoot';
import { Cover } from '@/components/run02/Cover';
import { Evolution } from '@/components/run02/Evolution';
import { Collection } from '@/components/run02/Collection';
import { WhereSlappzHits } from '@/components/home/WhereSlappzHits';
import { SlappzNearYou } from '@/components/home/SlappzNearYou';
import { ThisIsSlappz } from '@/components/home/ThisIsSlappz';
import { InTheWild } from '@/components/home/InTheWild';
import { record } from '@/data/record';
import { FindBar } from '@/components/run02/FindBar';
import { PullUpNext } from '@/components/home/PullUpNext';
import { Faq, FAQS } from '@/components/home/Faq';
import { CarrySlappz } from '@/components/home/CarrySlappz';
import { geocode } from '@/lib/geocode';
import { devSceneOverride, getScene } from '@/lib/scene';
import { listActive, nearest } from '@/lib/repository/retailers';
import { productBySlug } from '@/data/products';
import { currentEdition } from '@/data/editions';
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
 *   FIND IT  →  SEE IT  →  SEE WHERE IT'S AVAILABLE  →  SEE WHO CARRIES IT
 *            →  UNDERSTAND THE BRAND  →  SEE THE CULTURE  →  ASK FOR IT HERE  →  STOCK IT
 *
 * Mirroring the nav order would put ABOUT before the retailers, which is backwards for
 * someone who arrived from Instagram wanting to buy something today. See CLAUDE.md.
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

  // The current edition's packs, resolved through the catalog so the collection can never
  // show a SKU the range does not have. Order follows editions.ts, not products.ts.
  const editionPacks = currentEdition.productSlugs
    .map((s) => productBySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  // Deep link into a specific pack. Read on the SERVER so a shared ?pack= link renders that
  // pack in the first HTML rather than flashing the first one and correcting after hydration.
  const rawPack = params.pack;
  const activePack = (Array.isArray(rawPack) ? rawPack[0] : rawPack)?.trim();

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
        {/* THE ISSUE — cover, spread, feature well.

            The homepage is the cover of the current edition. Section order follows the
            brief's reading order: recognise the brand, see what Run 02 is, explore it.
            Locations stays one tap away via the cover's FIND A STORE and the nav, and the
            locator itself sits below with every behaviour intact. */}
        <Cover edition={currentEdition} packs={editionPacks} scene={scene} />

        <Evolution
          edition={currentEdition}
          packs={editionPacks}
          shopCount={allRetailers.length}
          marketCount={new Set(allRetailers.map((r) => r.borough)).size}
          upstate={allRetailers.some((r) => r.borough === 'Capital Region' || r.borough === 'Western New York')}
          entries={record}
        />

        {/* `key`: the cover's tubes link here with ?pack=. That is a soft navigation, so
            without a key the component would keep its old state and ignore the new slug. */}
        <Collection
          key={activePack ?? 'default'}
          edition={currentEdition}
          packs={editionPacks}
          initialSlug={activePack}
        />

        {/* LOCATIONS. Same component as the old hero and therefore the same behaviour —
            SSR'd results, opt-in geolocation, distance sort, directions, live region,
            analytics. Only the chrome differs; see LocatorRoot's `variant`. */}
        <LocatorRoot
          variant="section"
          scene={scene}
          allRetailers={allRetailers}
          initialQuery={query}
          initialResults={initialResults}
          initialOrigin={initialOrigin}
          initialClosest={initialClosest}
          initialStatus={initialStatus}
        />

        {/* 3 — SEE WHERE IT'S AVAILABLE */}
        <WhereSlappzHits retailers={allRetailers} />

        {/* 4 — SEE WHO CARRIES IT */}
        <SlappzNearYou retailers={allRetailers} />

        {/* 5 — UNDERSTAND THE BRAND */}
        <ThisIsSlappz />

        {/* 6 — SEE THE CULTURE. Real photographs, nothing generated. Moved here from above
            the locator on 2026-12-30: at two phone screens tall it was the single biggest
            thing standing between an Instagram visitor and a shop. This is also where
            CLAUDE.md § Homepage order puts it. */}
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

      <FindBar />

      <Footer />
    </>
  );
}
