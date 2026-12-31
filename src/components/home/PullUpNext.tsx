'use client';

import { useState } from 'react';

import { ArrowIcon, CheckIcon, SpinnerIcon } from '@/components/brand/Icons';
import { getUtm, track } from '@/lib/analytics';

/**
 * NAME THE AREA — homepage demand capture.
 *
 * The file is still called PullUpNext because the route anchor (#pull-up) and the analytics
 * event are, and renaming those would break inbound links and split the metric series.
 *
 * The zero-results state already captures failed searches passively; this is the version a
 * customer reaches for deliberately, so it asks for a little more: the area, and optionally
 * the shop they actually want it in. That last field is the useful one — a named store the
 * sales team can walk into beats a ZIP.
 *
 * Same privacy rules as everywhere else: ZIP granularity, nothing about the device, and
 * contact only when typed in by hand.
 */
export function PullUpNext() {
  const [zip, setZip] = useState('');
  const [area, setArea] = useState('');
  const [shop, setShop] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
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
          label: area.trim() || undefined,
          note: shop.trim() || undefined,
          contact: contact.trim() || undefined,
          utm: getUtm(),
        }),
      });
      if (!res.ok) throw new Error('failed');

      track('bring_slappz_here', {
        zip: zip.trim(),
        placement: 'homepage',
        named_shop: Boolean(shop.trim()),
      });
      setState('done');
    } catch {
      setState('idle');
      setError('Something went wrong. Please try again.');
    }
  }

  return (
    // ACID, the same field the locator's search stands on: on this site acid is where you
    // type a ZIP. The form itself is a black ticket set into it, so the inputs keep the
    // contrast they were built with.
    <section className="tone-acid relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="plate">NOT NEAR YOU YET?</p>
            <h2 className="display mt-4 text-[clamp(3.5rem,13vw,10rem)] leading-[0.78]">
              NAME
              <br />
              THE
              <br />
              <span className="extrude">AREA</span>
            </h2>
            <p className="soft mt-8 max-w-md text-[18px] font-medium leading-relaxed">
              This moves one shop at a time. Tell us your area and the shop you want it in —
              that&apos;s how we decide where to go next.
            </p>
          </div>

          {state === 'done' ? (
            <div className="tone-ink flex items-start gap-4 self-center p-7 shadow-[8px_8px_0_0_var(--color-violet)] sm:p-9">
              <CheckIcon size={26} className="mt-1 shrink-0 text-acid" />
              <div>
                <p className="display text-[34px] text-acid sm:text-[44px]">GOT IT. THANK YOU.</p>
                <p className="mt-3 text-[16px] leading-relaxed text-muted">
                  {zip} is on the list{shop.trim() ? `, and so is ${shop.trim()}` : ''}. New
                  shops get announced on{' '}
                  <a
                    href="https://www.instagram.com/slappz_hq/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('instagram_click', { placement: 'pull-up-success' })}
                    className="text-paper underline underline-offset-4 hover:text-acid"
                  >
                    @slappz_hq
                  </a>{' '}
                  first.
                </p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="tone-ink self-center p-6 shadow-[8px_8px_0_0_var(--color-violet)] sm:p-9"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="pull-zip"
                  label="ZIP CODE"
                  required
                  value={zip}
                  onChange={setZip}
                  placeholder="11373"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  invalid={Boolean(error)}
                />
                <Field
                  id="pull-area"
                  label="NEIGHBORHOOD OR CITY"
                  value={area}
                  onChange={setArea}
                  placeholder="Elmhurst"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  id="pull-shop"
                  label="A SHOP THAT SHOULD CARRY IT"
                  value={shop}
                  onChange={setShop}
                  placeholder="Your local dispensary"
                />
                <Field
                  id="pull-contact"
                  label="EMAIL OR PHONE"
                  optional
                  value={contact}
                  onChange={setContact}
                  placeholder="so we can tell you"
                  autoComplete="email"
                />
              </div>

              {error && (
                <p role="alert" className="mt-4 text-[15px] text-magenta">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={state === 'sending'}
                className="btn btn-lg group mt-6 w-full disabled:opacity-60 max-sm:text-[1.125rem]!"
              >
                BRING SLAPPZ HERE
                {state === 'sending' ? (
                  <SpinnerIcon size={18} />
                ) : (
                  <ArrowIcon size={18} className="arrow-step" />
                )}
              </button>

              <p className="mt-4 text-[14px] leading-relaxed text-muted">
                We store your ZIP and whatever you type here. No precise location, no tracking.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  optional,
  inputMode,
  autoComplete,
  invalid,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  optional?: boolean;
  inputMode?: 'numeric' | 'text';
  autoComplete?: string;
  invalid?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="meta text-muted">
        {label}
        {required && <span className="ml-1 text-magenta">*</span>}
        {optional && <span className="ml-1 normal-case">(optional)</span>}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        inputMode={inputMode}
        autoComplete={autoComplete}
        aria-invalid={invalid ? 'true' : undefined}
        // 16px, not 15: under 16 an iPhone zooms the whole page when the field is tapped.
        className="meta mt-2 h-14 w-full border-2 border-hairline-strong bg-surface px-4 text-[16px] text-paper placeholder:text-muted placeholder:normal-case focus:border-acid focus:outline-none"
      />
    </div>
  );
}
