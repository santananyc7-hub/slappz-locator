'use client';

import { useState } from 'react';

import { ArrowIcon, CheckIcon, NavIcon, SpinnerIcon } from '@/components/brand/Icons';
import { directionsUrl, formatDistance } from '@/lib/geo';
import { getUtm, track } from '@/lib/analytics';
import type { GeocodeResult, RetailerResult } from '@/lib/types';
import { fitWords } from '@/lib/fit';

/**
 * The most valuable screen in the product after the search itself.
 *
 * "SLAPPZ isn't there yet" is a real answer, so it gets a real design rather than an error
 * state — and it is where distribution demand gets captured. We still offer the closest shop
 * overall, because someone willing to travel is a customer we shouldn't turn away.
 */
export function ZeroResults({
  origin,
  closest,
}: {
  origin: GeocodeResult | null;
  closest: RetailerResult | null;
}) {
  const [zip, setZip] = useState(origin?.zip ?? '');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) {
      setError('Enter a valid 5-digit ZIP.');
      return;
    }

    setError(null);
    setState('sending');

    try {
      const res = await fetch('/api/demand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zip: zip.trim(),
          latitude: origin?.latitude,
          longitude: origin?.longitude,
          label: origin?.label,
          contact: contact.trim() || undefined,
          utm: getUtm(),
        }),
      });

      if (!res.ok) throw new Error('request failed');

      track('bring_slappz_here', { zip: zip.trim(), with_contact: Boolean(contact.trim()) });
      setState('done');
    } catch {
      setState('error');
      setError('Something went wrong. Try again in a sec.');
    }
  }

  const field =
    // 16px, not 15: under 16 an iPhone zooms the whole page when the field is tapped, and
    // stays zoomed afterwards.
    'meta mt-2 h-14 w-full border-2 border-hairline-strong bg-surface px-4 text-[16px] text-paper placeholder:text-muted focus:border-acid focus:outline-none';

  return (
    <section className="tone-pulp p-6 shadow-[8px_8px_0_0_var(--color-violet)] sm:p-10">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
        <div>
          <p className="plate">NO SLAPPZ NEARBY</p>

          <h2 className="display mt-4 text-[clamp(2.75rem,11.5vw,6rem)] leading-[0.8]">
            DAMN.
            <br />
            <span className="extrude">NOT THERE YET.</span>
          </h2>

          <p className="soft mt-6 max-w-lg text-[17px] leading-relaxed">
            SLAPPZ hasn&apos;t landed
            {origin?.label ? (
              <>
                {' '}
                near <strong className="font-bold text-(--fg)">{origin.label}</strong>
              </>
            ) : (
              ' near you'
            )}{' '}
            yet. Tell us where you want it and we&apos;ll work on it.
          </p>

          {closest && (
            <div className="rule-t mt-8 pt-6">
              <p className="meta soft">CLOSEST SLAPPZ ANYWHERE</p>
              <div className="fit-box mt-2">
                <h3
                  className="display fit leading-[0.88] [--fit-size:clamp(1.875rem,7vw,2.5rem)]"
                  style={fitWords(closest.name)}
                >
                  {closest.name}
                </h3>
              </div>
              <p className="mt-2 text-[15px]">
                <span className="tabular font-bold">
                  {formatDistance(closest.distanceMiles)} AWAY
                </span>
                <span className="soft">
                  {' · '}
                  {closest.address.street}, {closest.address.city}, {closest.address.state}
                </span>
              </p>
              <a
                href={directionsUrl(closest)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  track('directions_click', { retailer: closest.slug, placement: 'zero-results' })
                }
                className="btn btn-sm mt-4"
              >
                <NavIcon size={13} />
                GET DIRECTIONS
              </a>
            </div>
          )}
        </div>

        {/* The ask is a black ticket on the pulp, the same construction as NAME THE AREA. */}
        {state === 'done' ? (
          <div className="tone-ink flex items-start gap-3 p-6 sm:p-7">
            <CheckIcon size={22} className="mt-0.5 shrink-0 text-(--hi)" />
            <div>
              <p className="display text-[28px] leading-[0.9] text-(--hi)">GOT IT. WE HEARD YOU.</p>
              <p className="field-copy soft mt-3 text-[15px] leading-relaxed">
                {zip} is on the list. Keep an eye on{' '}
                <a
                  href="https://www.instagram.com/slappz_hq/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('instagram_click', { placement: 'zero-results-success' })}
                  className="underline underline-offset-4"
                >
                  @slappz_hq
                </a>{' '}
                — we announce new spots there first.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="tone-ink p-5 sm:p-7">
            <p className="display text-[clamp(1.75rem,6.5vw,2.25rem)] leading-[0.9]">
              TELL US WHERE YOU WANT IT
            </p>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label htmlFor="demand-zip" className="meta soft">
                  ZIP CODE <span className="alert">*</span>
                </label>
                <input
                  id="demand-zip"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="\d{5}(-\d{4})?"
                  placeholder="11373"
                  aria-describedby={error ? 'demand-error' : undefined}
                  aria-invalid={error ? 'true' : undefined}
                  className={field}
                />
              </div>

              <div>
                <label htmlFor="demand-contact" className="meta soft">
                  EMAIL OR PHONE <span className="normal-case">(optional)</span>
                </label>
                <input
                  id="demand-contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  autoComplete="email"
                  placeholder="for when it lands"
                  className={`${field} placeholder:tracking-normal placeholder:normal-case`}
                />
              </div>
            </div>

            {error && (
              <p id="demand-error" role="alert" className="alert mt-3 text-[15px]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={state === 'sending'}
              className="btn mt-5 w-full disabled:opacity-60 sm:min-h-[4.25rem]! sm:text-[1.375rem]!"
            >
              {state === 'sending' ? <SpinnerIcon size={18} /> : <ArrowIcon size={18} />}
              BRING SLAPPZ HERE
            </button>

            <p className="soft mt-4 text-[14px] leading-relaxed">
              We only store your ZIP and, if you give it, your contact. No precise location is
              saved.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
