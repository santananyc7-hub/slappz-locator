import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { StoreActions } from '@/components/locator/StoreActions';
import { listActive, findBySlug } from '@/lib/repository/retailers';
import { productBySlug } from '@/data/products';
import { formatPhone } from '@/lib/geo';
import { JsonLd } from '@/components/site/JsonLd';
import { storePageLd, breadcrumbLd } from '@/lib/seo';
import { fitWords } from '@/lib/fit';

/**
 * Shareable retailer page.
 *
 * These exist so campaigns can point straight at a shop —
 * "SLAPPZ JUST LANDED IN MIDTOWN" → /stores/torches-nyc?utm_source=packaging — and so each
 * location is independently indexable for "SLAPPZ <neighborhood>" searches.
 */

export async function generateStaticParams() {
  const retailers = await listActive();
  return retailers.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const retailer = await findBySlug(slug);
  if (!retailer) return { title: 'Store not found' };

  const where = [retailer.neighborhood, retailer.borough ?? retailer.address.city]
    .filter(Boolean)
    .join(', ');

  return {
    title: `SLAPPZ at ${retailer.name} — ${where}`,
    description: `${retailer.name} in ${where} carries SLAPPZ. ${retailer.address.street}, ${retailer.address.city}, ${retailer.address.state} ${retailer.address.zip}. Get directions and shop the menu.`,
    alternates: { canonical: `/stores/${retailer.slug}` },
    openGraph: {
      title: `SLAPPZ at ${retailer.name}`,
      description: `Buy SLAPPZ in ${where}.`,
      url: `/stores/${retailer.slug}`,
      // Declaring `openGraph` at all replaces the card inherited from the root
      // `opengraph-image.tsx`, so these pages were shipping with no preview image — on the
      // most-shared pages on the site, the ones campaigns and DMs point straight at. Naming
      // the route explicitly puts it back.
      images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
    },
  };
}

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const retailer = await findBySlug(slug);

  if (!retailer || !retailer.active) notFound();

  const phone = formatPhone(retailer.phone);
  const where = [retailer.neighborhood, retailer.borough ?? retailer.address.city]
    .filter(Boolean)
    .join(' · ');

  const verifiedProducts = (retailer.availableProducts ?? [])
    .map((s) => productBySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <JsonLd data={storePageLd(retailer)} />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Locations', path: '/where-to-buy-slappz' },
          { name: retailer.name, path: `/stores/${retailer.slug}` },
        ])}
      />
      <Header />

      <main>
        <section className="tone-lemon overflow-hidden px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-[1400px]">
            <Link
              href="/where-to-buy-slappz"
              className="inline-flex min-h-11 items-center font-mono text-[12px] font-bold uppercase tracking-[0.18em] underline decoration-2 underline-offset-4"
            >
              ← All locations
            </Link>

            <div className="mt-6">
              <p className="plate">SLAPPZ HERE</p>
            </div>

            <div className="fit-box mt-4">
              <h1
                className="display fit leading-[0.78] [--fit-size:clamp(3.5rem,13vw,11rem)]"
                style={fitWords(retailer.name)}
              >
                {retailer.name}
              </h1>
            </div>

            <p className="mt-6 font-mono text-[13px] font-bold uppercase tracking-[0.18em]">
              {where}
            </p>
          </div>
        </section>

        <section className="tone-ink px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="tone-pulp shop-tag self-start p-6 sm:p-9">
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em]">Address</p>
              <address className="display mt-3 text-[clamp(2rem,4.6vw,3.5rem)] leading-[0.9] not-italic">
                {retailer.address.street}
                <br />
                {retailer.address.city}, {retailer.address.state} {retailer.address.zip}
              </address>

              <StoreActions retailer={retailer} />
            </div>

            <div>
              <dl className="rule-t">
                {phone && (
                  <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                    <dt className="meta soft">PHONE</dt>
                    <dd className="tabular text-[18px]">
                      <a href={`tel:${retailer.phone}`} className="hover:text-acid">
                        {phone}
                      </a>
                    </dd>
                  </div>
                )}

                {retailer.website && (
                  <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                    <dt className="meta soft">WEBSITE</dt>
                    <dd className="text-[18px] break-all">
                      <a
                        href={retailer.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-acid"
                      >
                        {retailer.website.replace(/^https?:\/\//, '')}
                      </a>
                    </dd>
                  </div>
                )}

                {retailer.licenseNumber && (
                  <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                    <dt className="meta soft">NY OCM LICENSE</dt>
                    <dd className="tabular text-[18px]">{retailer.licenseNumber}</dd>
                  </div>
                )}

                {retailer.lastVerified && (
                  <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                    <dt className="meta soft">LAST VERIFIED</dt>
                    <dd className="tabular text-[18px]">
                      {retailer.lastVerified.replaceAll('-', '.')}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Products render only when availability was actually confirmed for this store. */}
              {verifiedProducts.length > 0 && (
                <section className="mt-10">
                  <h2 className="display text-[clamp(2rem,4vw,3rem)] leading-[0.86]">
                    CONFIRMED HERE
                  </h2>
                  <ul className="mt-4 flex flex-wrap gap-2.5">
                    {verifiedProducts.map((p) => (
                      <li key={p.slug} className="plate">
                        {p.name}
                        {p.format && <span className="ml-2 opacity-70">{p.format}</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <p className="soft mt-10 text-[15px] leading-relaxed">
                SLAPPZ availability at {retailer.name} is verified periodically and does not
                reflect real-time inventory. Call ahead or check the store menu before you
                travel. 21+ only.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
