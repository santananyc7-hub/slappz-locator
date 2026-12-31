import type { Metadata } from 'next';
import { Print } from '@/components/site/Print';
import { Talkers } from '@/components/home/Talkers';

import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { PageHero } from '@/components/site/PageHero';
import { InstagramIcon, MailIcon } from '@/components/brand/Icons';
import { fitWords } from '@/lib/fit';

export const metadata: Metadata = {
  title: 'Carry SLAPPZ — Wholesale for NY Dispensaries',
  description:
    'Get SLAPPZ 1g pre-rolls on your shelves. For licensed New York dispensary owners, buyers and budtenders.',
  alternates: { canonical: '/wholesale' },
  robots: { index: true, follow: true },
};

/**
 * CARRY SLAPPZ — the B2B page.
 *
 * The pillars, the pitch and the contact number are SLAPPZ's own trade copy, taken from
 * their public dispensary-outreach graphic ("ATTENTION DISPENSARY OWNERS, BUYERS &
 * BUDTENDERS" / "LET'S GROW TOGETHER. LET'S SLAPPZ.").
 *
 * The phone number was removed from this page on SLAPPZ's instruction — the trade routes are
 * email and Instagram DM. SLAPPZ's own cab-yellow trade graphic still prints the number, so
 * it is still a real line; it is just not the route this page offers. Do not re-add it from
 * the graphic or from CLAUDE.md's fact table.
 *
 * There is deliberately NO wholesale form here: this repo has no CRM, no inbox, and no
 * owner to route submissions to. A form that silently drops a retailer's enquiry would be
 * worse than sending them to the channels SLAPPZ actually monitors. Add one when there is a
 * real destination for it.
 */

/**
 * Real SLAPPZ activations in licensed New York shops, photographed by SLAPPZ.
 *
 * This is the one thing a buyer actually wants to see and the page had no imagery at all
 * before. Captions describe the SETUP, never the shop — none of these storefronts is named
 * in its own frame, and naming a retailer here would read as a claim about that retailer's
 * current stock, which this site does not make (CLAUDE.md § RETAILER RULES).
 */
const SHELF_SHOTS = [
  {
    src: '/brand/slappz/lifestyle/slappz-shelf-marble.webp',
    alt: 'A SLAPPZ HQ branded table set up on the sales floor of a licensed dispensary.',
    line: 'The full range on the sales floor.',
  },
  {
    src: '/brand/slappz/lifestyle/slappz-shelf-woodroom.webp',
    alt: 'A SLAPPZ HQ branded table laid out with pre-rolls in a wood-panelled dispensary.',
    line: 'Table, cloth and the whole range.',
  },
  {
    src: '/brand/slappz/lifestyle/slappz-shelf-blueroom.webp',
    alt: 'A SLAPPZ HQ branded table beside a stocked product wall in a licensed dispensary.',
    line: 'Front of house, beside the product wall.',
  },
];

const PILLARS = [
  ['PREMIUM FLOWER', 'Top quality.'],
  ['BOLD FLAVORS', 'Terps that hit.'],
  ['CONSISTENT QUALITY', 'Customers come back.'],
  ['SHELF APPEAL', 'Packaging that stands out.'],
] as const;

const STEPS = [
  ['01', 'REACH OUT', 'Email us or DM @slappz_hq. Tell us your shop and where you are.'],
  ['02', 'WE COME TO YOU', 'We visit the store, meet the team and leave samples.'],
  ['03', 'YOU STOCK IT', 'Get SLAPPZ 1g pre-rolls on the shelf and on your menu.'],
];

export default function WholesalePage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          tone="violet"
          kicker="FOR SHOP OWNERS, BUYERS & BUDTENDERS"
          title={
            <>
              PUT IT ON
              <br />
              <span className="extrude">YOUR SHELF</span>
            </>
          }
          lead="We'll visit your shop, meet the team, leave samples and talk about getting SLAPPZ 1g pre-rolls on your shelves."
        >
            <a href="mailto:wholesale@slappz.nyc" className="btn">
              <MailIcon size={16} />
              WHOLESALE@SLAPPZ.NYC
            </a>
            <a
              href="https://www.instagram.com/slappz_hq/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              <InstagramIcon size={16} />
              DM @SLAPPZ_HQ
            </a>
        </PageHero>

        <section className="tone-ink overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <p className="plate">WHY IT MOVES</p>
            <h2 className="display mt-4 max-w-5xl text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.82]">
              WHAT YOU&apos;RE PUTTING <span className="extrude">ON THE SHELF</span>
            </h2>

            <div className="mt-12">
              <Talkers items={PILLARS} tones={['lemon', 'acid', 'pulp', 'violet']} hole="bg-ink" />
            </div>
          </div>
        </section>

        {/* A real sequence, so it is numbered: reach out, we visit, you stock it. */}
        <section className="tone-lemon px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <p className="plate">HOW IT WORKS</p>
            <h2 className="display mt-4 text-[clamp(3rem,10vw,8rem)] leading-[0.8]">THREE STEPS</h2>

            <ol className="rule-t mt-12">
              {STEPS.map(([num, title, body]) => (
                <li
                  key={num}
                  className="rule-b grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 py-7 sm:gap-x-10 sm:py-9 lg:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1.1fr)]"
                >
                  <p className="display extrude text-[clamp(3.25rem,8vw,6rem)] leading-[0.8]">
                    {num}
                  </p>
                  <p className="display text-[clamp(2rem,5vw,4rem)] leading-[0.86]">{title}</p>
                  <p className="soft col-span-2 max-w-xl text-[17px] leading-relaxed lg:col-span-1">
                    {body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="tone-ink overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:items-end">
              <div>
                <p className="plate">WHAT IT LOOKS LIKE</p>
                <h2 className="display mt-4 text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.82]">
                  WE SET IT UP <span className="extrude">IN YOUR SHOP</span>
                </h2>
              </div>
              <p className="soft text-[17px] leading-relaxed lg:pb-2">
                This is what a SLAPPZ activation looks like in a licensed New York dispensary:
                our table, our cloth and the full 1g range laid out.
              </p>
            </div>

            {/* No shop is named beside these: a name next to a shelf reads as a claim about
                that shop's stock (CLAUDE.md § PHOTOGRAPHY). */}
            <ul className="mt-12 grid gap-x-8 gap-y-12 px-2 sm:grid-cols-3 lg:gap-x-12">
              {SHELF_SHOTS.map((shot, i) => (
                <li key={shot.src} className={i === 1 ? 'sm:mt-10' : ''}>
                  <Print
                    src={shot.src}
                    alt={shot.alt}
                    rotate={['-2deg', '1.5deg', '-1deg'][i]}
                    tape={['3deg', '-4deg', '2deg'][i]}
                    sizes="(min-width: 640px) 33vw, 100vw"
                  >
                    <span className="display block text-[clamp(1.2rem,1.9vw,1.6rem)] leading-[0.92]">
                      {shot.line}
                    </span>
                  </Print>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="tone-acid px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1400px]">
            <div className="fit-box">
              <h2
                className="display fit leading-[0.78] [--fit-size:clamp(3.25rem,11.5vw,10rem)]"
                style={fitWords("LET'S GROW TOGETHER. LET'S SLAPPZ.")}
              >
                LET&apos;S GROW TOGETHER.
                <br />
                <span className="extrude">LET&apos;S SLAPPZ.</span>
              </h2>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="mailto:wholesale@slappz.nyc"
              className="btn btn-lg max-[374px]:px-4! max-[374px]:text-[1rem]!"
            >
              <MailIcon size={20} />
              WHOLESALE@SLAPPZ.NYC
            </a>
            <a
              href="https://www.instagram.com/slappz_hq/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-lg"
            >
              <InstagramIcon size={20} />
              DM @SLAPPZ_HQ
            </a>
            </div>

            <p className="soft mt-10 max-w-2xl text-[15px] leading-relaxed">
              Wholesale enquiries are for licensed New York cannabis retailers only. SLAPPZ
              operates under a New York OCM Processor (Type 3) licence.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
