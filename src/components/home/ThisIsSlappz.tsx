import { Print } from '@/components/site/Print';
import Link from 'next/link';

import { ArrowIcon } from '@/components/brand/Icons';
import { fitWords } from '@/lib/fit';

/**
 * The homepage brand block.
 *
 * Written in the first person — "we", not "SLAPPZ is a brand that…". The brief asked for
 * personal, and a third-person company description is the thing that makes a small brand
 * read like a corporation.
 *
 * The factual spine is still only what SLAPPZ has said publicly: Queens, OCM Processor
 * Type 3, 1g pre-rolls, two years, the four pillars from the anniversary graphic, plus the
 * activations-and-education approach the client confirmed. No founder names, headcount,
 * funding or origin myth — none of that is established, so none of it is here.
 *
 * It stands on the pulp stock with one of SLAPPZ's own photographs set down as a print. The
 * photograph is theirs (the cut-out SLAPPZ sign on a table with three tubes and a tray); its
 * alt text states only what is in the frame, and it names no strain — see the note on the
 * Run 01 tubes in InTheWild.tsx.
 */

const HOW = [
  {
    label: 'ACTIVATIONS',
    body: 'Pop-ups, anniversaries, block events. We show up in person, with product in hand.',
  },
  {
    label: 'EDUCATION',
    body: 'We sit with budtenders and walk them through it, so the people selling it can actually speak on it.',
  },
  {
    label: 'AWARENESS',
    body: 'One shop and one conversation at a time. That is the whole growth strategy.',
  },
];

export function ThisIsSlappz() {
  return (
    <section className="tone-pulp relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <p className="plate">ABOUT</p>
            <div className="fit-box">
              <h2
                className="display fit mt-4 leading-[0.78] [--fit-size:clamp(3.5rem,12.5vw,10rem)]"
                style={fitWords("WE'RE FROM QUEENS")}
              >
                WE&apos;RE FROM
                <br />
                <span className="extrude">QUEENS</span>
              </h2>
            </div>

            <p className="mt-9 max-w-xl text-[20px] font-medium leading-snug sm:text-[24px]">
              We built SLAPPZ around a pre-roll we&apos;d smoke ourselves, rolled in the
              borough we&apos;re from. Everything since has been about getting it onto more
              shelves without changing what&apos;s in it.
            </p>

            <div className="soft mt-5 max-w-xl space-y-4 text-[16px] leading-relaxed">
              <p>
                No billboards, no ad budget. We got on shelves by walking into shops, meeting
                the people behind the counter and leaving them something to try. Every store
                on our locator is somewhere we&apos;ve stood in.
              </p>
              <p>
                That is still how it works. If you see us, we&apos;re probably outside
                somewhere — at a pop-up, at an anniversary, handing out merch and talking to
                whoever pulls up.
              </p>
            </div>

            <Link href="/about" className="btn group mt-8">
              MORE ABOUT SLAPPZ
              <ArrowIcon size={16} className="arrow-step" />
            </Link>
          </div>

          <Print
            src="/brand/slappz/lifestyle/slappz-stand.webp"
            alt="A cut-out SLAPPZ sign standing on a table, with three SLAPPZ pre-roll tubes on a stand and a SLAPPZ tray in front of it."
            rotate="2.5deg"
            tape="-4deg"
            aspect="aspect-3/4"
            sizes="(min-width: 1024px) 400px, 88vw"
            className="mx-auto w-full max-w-[25rem] self-center lg:mr-6"
          >
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
              On the table
            </span>
          </Print>
        </div>

        <div className="mt-16 sm:mt-20">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em]">How we grow</p>
          <ul className="rule-t mt-4">
            {HOW.map((item) => (
              <li
                key={item.label}
                className="rule-b grid gap-x-10 gap-y-2 py-6 sm:py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-baseline"
              >
                <p className="display text-[clamp(2rem,5vw,3.75rem)] leading-[0.86]">
                  {item.label}
                </p>
                <p className="soft max-w-2xl text-[17px] leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
