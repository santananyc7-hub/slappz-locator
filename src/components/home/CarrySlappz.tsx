import Link from 'next/link';

import { ArrowIcon } from '@/components/brand/Icons';
import { Talkers } from './Talkers';

/**
 * PUT IT ON YOUR SHELF — the B2B close.
 *
 * Last thing on the page, and the only section addressed to shop owners rather than
 * customers. The four pillars and the "LET'S GROW TOGETHER. LET'S SLAPPZ." line are SLAPPZ's
 * own trade copy, lifted from their dispensary-outreach graphic.
 *
 * The pillars are set as SHELF TALKERS — the cards a shop hangs off a shelf edge — because
 * that is literally what this section is asking for: a place on the shelf. The trade line
 * runs on two bands of tape crossing the top of the field. Both are decoration for a
 * sighted visitor; the line is also said once, in text, for everyone else.
 */

const PILLARS = [
  ['PREMIUM FLOWER', 'Top quality.'],
  ['BOLD FLAVORS', 'Terps that hit.'],
  ['CONSISTENT QUALITY', 'Customers come back.'],
  ['SHELF APPEAL', 'Packaging that stands out.'],
] as const;

const LINE = ['LET’S GROW TOGETHER', 'LET’S SLAPPZ'];

function Tape({ className, tilt, speed }: { className: string; tilt: string; speed: string }) {
  return (
    <div
      className={`tape ${className}`}
      style={{ '--tilt': tilt, '--tape-speed': speed } as React.CSSProperties}
    >
      <div className="marquee-track">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {Array.from({ length: 6 }, (_, i) => (
              <span
                key={i}
                className="display flex items-center whitespace-nowrap px-5 py-2.5 text-[22px] sm:py-3 sm:text-[30px]"
              >
                {LINE[i % 2]}
                <span className="ml-10 text-[0.7em]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CarrySlappz() {
  return (
    <section className="tone-violet relative overflow-hidden px-5 pb-16 pt-44 sm:px-8 sm:pb-24 sm:pt-56">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 sm:h-56">
        <Tape className="tone-ink tape-back top-16 sm:top-20" tilt="2.5deg" speed="46s" />
        <Tape className="tone-acid top-10 sm:top-14" tilt="-2deg" speed="38s" />
      </div>

      <div className="mx-auto max-w-[1400px]">
        <p className="plate">FOR SHOP OWNERS, BUYERS &amp; BUDTENDERS</p>

        <h2 className="display mt-4 text-[clamp(3.5rem,13vw,11rem)] leading-[0.78]">
          PUT IT ON
          <br />
          <span className="extrude">YOUR SHELF</span>
        </h2>

        <p className="soft mt-8 max-w-xl text-[18px] font-medium leading-relaxed sm:text-[20px]">
          We&apos;ll come to the shop, meet your budtenders, leave samples and work out what
          the 1g pre-rolls look like on your shelf.
        </p>

        <div className="mt-12">
          <Talkers items={PILLARS} tones={['lemon', 'acid', 'pulp', 'ink']} hole="bg-violet" />
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href="/wholesale" className="btn btn-lg group">
            CARRY SLAPPZ
            <ArrowIcon size={20} className="arrow-step" />
          </Link>
          <p className="sr-only">Let&apos;s grow together. Let&apos;s SLAPPZ.</p>
        </div>
      </div>
    </section>
  );
}
