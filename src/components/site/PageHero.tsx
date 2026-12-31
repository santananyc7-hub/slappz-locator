import type { Tone } from '@/components/home/Section';
import { fitWords } from '@/lib/fit';

/**
 * The opening field of every inner page: the page's name at the largest size the screen
 * allows, on one flat colour off the pack. `tone` picks the colour, and the lead and any
 * actions read theirs from it (FIELDS, globals.css) — pass `btn` / `btn btn-ghost` buttons
 * as children rather than hard-coding acid ones.
 *
 * One word of the title usually carries the wordmark's extrude: wrap it in
 * `<span className="extrude">`.
 */
export function PageHero({
  kicker,
  title,
  lead,
  children,
  tone = 'ink',
}: {
  kicker: string;
  title: React.ReactNode;
  lead?: string;
  children?: React.ReactNode;
  tone?: Tone;
}) {
  return (
    <section
      className={`tone-${tone} relative overflow-hidden px-5 pb-12 pt-12 sm:px-8 sm:pb-20 sm:pt-20`}
    >
      <div className="mx-auto max-w-[1400px]">
        <p className="plate">{kicker}</p>
        <div className="fit-box">
          <h1
            className="display fit mt-4 leading-[0.78] [--fit-size:clamp(3.75rem,13.5vw,12rem)]"
            style={fitWords(title)}
          >
            {title}
          </h1>
        </div>

        <div className="mt-9 grid gap-x-16 gap-y-6 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          {lead && (
            <p className="max-w-xl text-[19px] font-medium leading-snug sm:text-[23px]">{lead}</p>
          )}
          {children && <div className="flex flex-wrap gap-4 lg:justify-end">{children}</div>}
        </div>
      </div>
    </section>
  );
}
