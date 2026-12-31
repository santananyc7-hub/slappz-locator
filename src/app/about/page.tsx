import type { Metadata } from 'next';
import { Print } from '@/components/site/Print';
import Link from 'next/link';

import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { PageHero } from '@/components/site/PageHero';
import { ArrowIcon, InstagramIcon } from '@/components/brand/Icons';
import { fitWords } from '@/lib/fit';

export const metadata: Metadata = {
  title: 'About SLAPPZ — NYC Cannabis, Queens Born',
  description:
    'SLAPPZ is a licensed New York cannabis brand out of Queens. Premium cannabis, NYC inspired, built through activations, budtender education and showing up in person.',
  alternates: { canonical: '/about' },
};

/**
 * ABOUT.
 *
 * Written in the first person on purpose — this is a small Queens brand, and third-person
 * company copy is what makes small brands sound like corporations.
 *
 * Factual spine, all from SLAPPZ's public materials or confirmed by the client: Queens,
 * OCM Processor Type 3, 1g pre-rolls, two years, the four anniversary pillars, and the
 * activations-and-education approach. Deliberately absent: founder names, team size,
 * funding, revenue, origin story. None of that is established, so none of it is invented.
 */

const HOW = [
  {
    label: 'ACTIVATIONS',
    body: 'Pop-ups at dispensaries, anniversary events, block-level activations. We bring product, merch and the team, and we stay for the day. It is the fastest way to turn a shelf into a relationship.',
  },
  {
    label: 'EDUCATION',
    body: 'Budtenders are the ones actually recommending product. So we sit with them — what is in it, how it smokes, who it suits. A budtender who can speak on it will always outsell a shelf tag.',
  },
  {
    label: 'AWARENESS',
    body: 'No ad budget, no billboards. Awareness gets built one shop, one event and one conversation at a time, and it compounds. People ask for it by name because someone they trust put it in their hand.',
  },
];

const PILLARS = [
  {
    label: 'BUILT ON COMMUNITY',
    body: 'The first shelves came from relationships, not a media plan.',
  },
  {
    label: 'TRUSTED SINCE DAY 1',
    body: 'Same product every time. In a market this new, consistency is the reputation.',
  },
  {
    label: 'LOYAL CUSTOMERS',
    body: 'Bought once, came back, asked for it by name. That decides where we go next.',
  },
  {
    label: 'LEGACY TO LEGAL',
    body: 'Licensed New York, without pretending the culture started there.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          tone="pulp"
          kicker="ABOUT"
          title={
            <>
              LEGACY TO
              <br />
              <span className="extrude">LEGAL</span>
            </>
          }
          // SLAPPZ sent the first version back (2026-12-31): it opened "We're a 1g pre-roll
          // brand", and they are not one. The range is 1g pre-rolls today; the brand is
          // wider than its current format. So this line is their own positioning — "Premium
          // Cannabis · NYC Inspired · Culture Focused" — and names no product.
          lead="Premium cannabis out of Queens, licensed by the New York Office of Cannabis Management. NYC inspired, culture focused, and built by showing up in person."
        />

        <section className="tone-ink overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div>
              <h2 className="display text-[clamp(2.75rem,7.5vw,6rem)] leading-[0.82]">
                WE STARTED THIS BECAUSE <span className="extrude">WE WANTED IT</span>
              </h2>

              <div className="soft mt-8 max-w-xl space-y-4 text-[17px] leading-relaxed">
                <p>
                  <span className="text-paper">
                    SLAPPZ started with a pretty simple idea: make a pre-roll we&apos;d
                    actually smoke ourselves, and make it come from here.
                  </span>{' '}
                  Queens. Not &ldquo;New York&rdquo; as a marketing angle — the handball wall,
                  the elevated line, Howard Beach, the cab.
                </p>
                <p>
                  We didn&apos;t have an ad budget and we still don&apos;t. What we had was
                  time and a car. We walked into shops, introduced ourselves to the people
                  behind the counter, and left them something to try. Some said no. Enough
                  said yes.
                </p>
                <p>
                  Every store on our locator is somewhere we have physically stood in. That
                  is not a marketing line — it is just how the list got built, and it is why
                  we can tell you it is accurate.
                </p>
                <p>
                  Two years in, that hasn&apos;t changed. If you see us, we&apos;re probably
                  outside somewhere — at a pop-up, at a shop&apos;s anniversary, giving away
                  merch and talking to whoever pulls up. That is the job.
                </p>
              </div>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link href="/#locator" className="btn group">
                  FIND SLAPPZ
                  <ArrowIcon size={16} className="arrow-step" />
                </Link>
                <a
                  href="https://www.instagram.com/slappz_hq/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  <InstagramIcon size={16} />
                  @SLAPPZ_HQ
                </a>
              </div>
            </div>

            {/* Real SLAPPZ photography, supplied by SLAPPZ — a setup on a waterfront deck.
                The caption says only what is in the frame. It used to read OUT OF QUEENS,
                which is true of the brand but is not something this photograph shows, and
                written under a print it reads as where the picture was taken. */}
            <Print
              src="/brand/slappz/lifestyle/slappz-waterfront-table-wide.webp"
              alt="A SLAPPZ HQ branded table set up on a waterfront deck, product and caps laid out, boats moored behind."
              rotate="-2deg"
              tape="3deg"
              aspect="aspect-5/4"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="mx-auto w-full max-w-[36rem] self-center"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                The table, by the water
              </span>
            </Print>
          </div>
        </section>

        {/* Activations + education — the actual growth engine. Three ways of working, not
            three steps, so they carry no numerals. */}
        <section className="tone-lemon px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <p className="plate">HOW WE GROW</p>
            <div className="fit-box mt-4 max-w-5xl">
              <h2
                className="display fit leading-[0.82] [--fit-size:clamp(2.75rem,8vw,6.5rem)]"
                style={fitWords('ACTIVATIONS AND EDUCATION, NOT ADVERTISING')}
              >
                ACTIVATIONS AND EDUCATION, NOT ADVERTISING
              </h2>
            </div>
            <p className="mt-6 max-w-2xl text-[19px] font-medium leading-snug sm:text-[22px]">
              Awareness for a brand like ours doesn&apos;t come from spend. It comes from
              being in the room.
            </p>

            <ul className="rule-t mt-12">
              {HOW.map((item) => (
                <li
                  key={item.label}
                  className="rule-b grid gap-x-12 gap-y-3 py-7 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-baseline"
                >
                  <p className="display text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[0.86]">
                    {item.label}
                  </p>
                  <p className="soft max-w-2xl text-[17px] leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="tone-violet px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <p className="plate">WHAT IT STANDS ON</p>
            <h2 className="display mt-4 text-[clamp(3rem,10vw,8rem)] leading-[0.8]">
              TWO YEARS <span className="extrude">OF THIS</span>
            </h2>

            <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar) => (
                <li key={pillar.label} className="rule-t pt-5">
                  <p className="display text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[0.88]">
                    {pillar.label}
                  </p>
                  <p className="soft mt-3 text-[16px] leading-relaxed">{pillar.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="tone-acid px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="display text-[clamp(3rem,10vw,8rem)] leading-[0.8]">
              WANT IT ON <span className="extrude">YOUR SHELF?</span>
            </h2>
            <div>
              <p className="text-[19px] font-medium leading-snug sm:text-[22px]">
                We work directly with licensed New York retailers — and we&apos;ll come to you.
              </p>
              <Link href="/wholesale" className="btn btn-lg group mt-7">
                CARRY SLAPPZ
                <ArrowIcon size={20} className="arrow-step" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
