import Link from 'next/link';

/**
 * FAQ.
 *
 * Six questions, all answerable from verified facts. Every answer that touches stock,
 * legality or availability is written to be accurate rather than reassuring — this is the
 * section most likely to create a false impression if it overreaches.
 *
 * Native <details> so it works without JavaScript and stays keyboard-accessible.
 */

/**
 * Each entry carries BOTH the rendered answer and a plain-text twin.
 *
 * `a` is what the page shows; `plain` is what goes into the FAQPage structured data in
 * `src/lib/seo.ts`. Google requires the schema answer to match the visible answer, and
 * flattening React nodes to a string at runtime would silently drift the first time someone
 * edits the markup. Keeping the pair adjacent makes a mismatch obvious in review — if you
 * change one, change the other.
 */
export const FAQS: { q: string; a: React.ReactNode; plain: string }[] = [
  {
    q: 'Where can I buy SLAPPZ?',
    a: (
      <>
        At licensed New York dispensaries. Use the{' '}
        <Link href="/#locator" className="text-acid underline underline-offset-4">
          locator
        </Link>{' '}
        to find the closest one to you, or browse every verified market on the{' '}
        <Link href="/where-to-buy-slappz" className="text-acid underline underline-offset-4">
          locations page
        </Link>
        .
      </>
    ),
    plain:
      'At licensed New York dispensaries. Use the locator to find the closest one to you, or browse every verified market on the locations page.',
  },
  {
    q: 'Is the stock shown here live?',
    a: (
      <>
        No. Listings are verified periodically and <strong className="text-paper">do not
        reflect real-time inventory</strong>. Stock, hours and pricing are set by each
        retailer and can change without notice — call ahead or check the shop&apos;s own menu
        before you travel.
      </>
    ),
    plain:
      'No. Listings are verified periodically and do not reflect real-time inventory. Stock, hours and pricing are set by each retailer and can change without notice — call ahead or check the shop’s own menu before you travel.',
  },
  {
    q: 'Can I buy SLAPPZ directly from this site?',
    a: (
      <>
        No. SLAPPZ is sold exclusively through licensed New York retailers. This site helps
        you find them and links straight to their menus where one exists.
      </>
    ),
    plain:
      'No. SLAPPZ is sold exclusively through licensed New York retailers. This site helps you find them and links straight to their menus where one exists.',
  },
  {
    q: 'What does SLAPPZ actually make?',
    a: (
      <>
        The range right now is 1g pre-rolls, sold as singles. See{' '}
        <Link href="/products" className="text-acid underline underline-offset-4">
          products
        </Link>
        . SLAPPZ holds a New York OCM Processor (Type 3) licence.
      </>
    ),
    plain:
      'The range right now is 1g pre-rolls, sold as singles. SLAPPZ holds a New York OCM Processor (Type 3) licence.',
  },
  {
    q: 'Do I need to be 21?',
    a: (
      <>
        Yes. Adult-use cannabis in New York is 21+, and every retailer listed here will ask
        for valid government-issued ID.
      </>
    ),
    plain:
      'Yes. Adult-use cannabis in New York is 21+, and every retailer listed here will ask for valid government-issued ID.',
  },
  {
    q: 'SLAPPZ isn’t near me. What now?',
    a: (
      <>
        Tell us where you are. The{' '}
        <Link href="#pull-up" className="text-acid underline underline-offset-4">
          demand form
        </Link>{' '}
        above feeds directly into how the next market gets picked — naming a specific shop
        helps most.
      </>
    ),
    plain:
      'Tell us where you are. The demand form on the homepage feeds directly into how the next market gets picked — naming a specific shop helps most.',
  },
];

export function Faq() {
  return (
    <section className="tone-ink relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24">
      {/* Two columns on a desktop: the heading holds still on the left while the answers
          scroll past it on the right. On a phone it is one column and nothing sticks. */}
      <div className="mx-auto grid max-w-[1400px] gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="plate">QUESTIONS</p>
          <h2 className="display mt-4 text-[clamp(3.25rem,7.4vw,6.5rem)] max-lg:text-[clamp(3.25rem,13vw,6.5rem)] leading-[0.8]">
            STRAIGHT
            <br />
            <span className="extrude">ANSWERS</span>
          </h2>
        </div>

        <div className="rule-t">
          {FAQS.map((faq) => (
            <details key={faq.q} className="faq-item rule-b group">
              <summary className="flex cursor-pointer items-center justify-between gap-5 py-6 transition-colors hover:text-acid sm:py-7">
                <span className="display text-[clamp(1.5rem,3.2vw,2.4rem)] leading-[0.92]">
                  {faq.q}
                </span>
                <span aria-hidden="true" className="faq-mark" />
              </summary>
              <div className="field-copy soft max-w-2xl pb-7 text-[17px] leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
