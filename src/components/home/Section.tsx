import Link from 'next/link';

import { ArrowIcon } from '@/components/brand/Icons';
import { fitWords } from '@/lib/fit';

/**
 * A FIELD — the shell every homepage section below the cover stands in.
 *
 * Each section is one flat colour off the Run 02 pack, and `tone` picks it. The pieces
 * inside — the plate, the heading, buttons, rules — read their colours from the field (see
 * FIELDS in globals.css), so the same markup is right on black, lemon, violet, acid or the
 * pulp stock. Do not hard-code `text-paper` / `text-acid` on anything placed in here; use
 * the field's own classes (`soft`, `pop`, `btn`, `plate`, `rule-t`).
 *
 * Homepage titles carry PERSONALITY ("BOROUGH BY BOROUGH"); the navigation carries CLARITY
 * ("LOCATIONS"). The `kicker` plate bridges the two, so someone who came in through the nav
 * still recognises where they landed.
 */
export type Tone = 'ink' | 'pulp' | 'violet' | 'lemon' | 'acid';

export function Section({
  id,
  tone = 'ink',
  kicker,
  title,
  lead,
  cta,
  children,
  className = '',
}: {
  id?: string;
  tone?: Tone;
  kicker?: string;
  title: React.ReactNode;
  lead?: string;
  cta?: { label: string; href: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`tone-${tone} relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24 ${className}`}
    >
      <div className="mx-auto max-w-[1400px]">
        <header className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:items-end">
          <div className="fit-box">
            {kicker && <p className="plate">{kicker}</p>}
            <h2
              className="display fit mt-4 leading-[0.8] [--fit-size:clamp(3.25rem,11vw,8.75rem)]"
              style={fitWords(title)}
            >
              {title}
            </h2>
          </div>

          {(lead || cta) && (
            <div className="lg:pb-2">
              {lead && <p className="soft text-[17px] leading-relaxed">{lead}</p>}
              {cta && (
                <Link href={cta.href} className="btn btn-ghost btn-sm group mt-5">
                  {cta.label}
                  <ArrowIcon size={14} className="arrow-step" />
                </Link>
              )}
            </div>
          )}
        </header>

        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}
