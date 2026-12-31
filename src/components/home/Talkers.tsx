import type { Tone } from './Section';
import { fitWords } from '@/lib/fit';

/**
 * SHELF TALKERS — the cards a shop hangs off a shelf edge, used for SLAPPZ's four trade
 * pillars. `tones` picks each card's colour, so the set can stand on any field without one
 * of the cards disappearing into it.
 */
const TILT = ['-2.5deg', '1.5deg', '-1deg', '2.25deg'];

export function Talkers({
  items,
  tones,
  hole,
}: {
  items: readonly (readonly [string, string])[];
  tones: readonly Tone[];
  /** The colour showing through the hanging hole: the field the cards stand on. */
  hole: string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 lg:grid-cols-4">
      {items.map(([label, body], i) => (
        <li
          key={label}
          className={`talker tone-${tones[i % tones.length]} relative flex min-h-[10.5rem] flex-col justify-end p-4 pt-10 shadow-[5px_5px_0_0_rgb(0_0_0/0.45)] sm:min-h-[13rem] sm:p-6`}
          style={{ '--r': TILT[i % TILT.length] } as React.CSSProperties}
        >
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full ${hole}`}
          />
          <div className="fit-box">
            <p
              className="display fit leading-[0.88] [--fit-size:clamp(1.35rem,2.6vw,2.4rem)]"
              style={fitWords(label)}
            >
              {label}
            </p>
          </div>
          <p className="soft mt-2 text-[14px] leading-snug sm:text-[16px]">{body}</p>
        </li>
      ))}
    </ul>
  );
}
