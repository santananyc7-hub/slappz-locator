import Link from 'next/link';

import { SlappzWordmark } from '@/components/brand/SlappzWordmark';
import { ArrowIcon } from '@/components/brand/Icons';
import { NAV } from '@/lib/nav';

/**
 * Compliance lives here: 21+, licensed-retailer language, and an honest statement that
 * inventory is not real-time. Present and unambiguous, but not visually overwhelming — a
 * wall of legal text at the bottom of a locator helps nobody.
 *
 * The footer is also the page's sign-off, so it closes on the real wordmark at size and one
 * last route to the locator. The 21+ notice is a seal with its wording set around the rim;
 * the same words are in the paragraph beside it, so the seal itself is decoration.
 */
export function Footer() {
  return (
    <footer className="tone-ink relative overflow-hidden border-t-[6px] border-acid">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <SlappzWordmark size="fluid" className="max-w-[34rem]" />
            <p className="display mt-6 text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[0.9]">
              THE BRAND THAT <span className="text-acid">SLAPPZ</span>
            </p>
            <Link href="/#locator" className="btn btn-lg group mt-8">
              FIND A SHOP
              <ArrowIcon size={20} className="arrow-step" />
            </Link>
          </div>

          <div className="flex items-start justify-between gap-8">
            <nav aria-label="Footer">
              <ul className="space-y-1">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="display block py-1 text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[0.95] transition-colors hover:text-acid"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://www.instagram.com/slappz_hq/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="display block py-1 text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[0.95] text-edition transition-colors hover:text-acid"
                  >
                    @SLAPPZ_HQ
                  </a>
                </li>
              </ul>
            </nav>

            <AgeSeal />
          </div>
        </div>

        <div className="mt-14 grid gap-6 border-t-2 border-hairline-strong pt-8 text-[15px] leading-relaxed text-muted sm:grid-cols-2 sm:gap-12">
          <p>
            For adults 21 and over. SLAPPZ products are sold exclusively through licensed New
            York State cannabis retailers. Please consume responsibly and keep out of reach of
            children and pets.
          </p>
          <p>
            Retailer listings are verified periodically and{' '}
            <strong className="text-paper">do not reflect real-time inventory</strong>. Stock,
            hours and pricing are set by each retailer and can change without notice — contact
            the shop to confirm availability before travelling.
          </p>
        </div>

        <p className="meta mt-8 text-muted">© {new Date().getFullYear()} SLAPPZ HQ · NYC</p>
      </div>
    </footer>
  );
}

/** 21+, as a seal. The rim lettering turns slowly; reduced motion holds it still. */
function AgeSeal() {
  return (
    // Smaller on a narrow phone and gone on the narrowest: at full size it squeezed the links
    // beside it until @SLAPPZ_HQ ran out of its column. It is decoration; the words are in
    // the paragraph below.
    <div
      className="relative hidden h-24 w-24 shrink-0 min-[360px]:block min-[400px]:h-28 min-[400px]:w-28 sm:h-36 sm:w-36"
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 200" className="stamp-ring h-full w-full">
        <defs>
          <path id="seal-rim" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="97" fill="none" stroke="var(--color-acid)" strokeWidth="3" />
        <circle cx="100" cy="100" r="60" fill="none" stroke="var(--color-acid)" strokeWidth="2" />
        <text
          fill="var(--color-acid)"
          fontSize="17"
          fontWeight="700"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          <textPath href="#seal-rim" textLength="478" lengthAdjust="spacing">
            ADULTS 21 AND OVER ✦ NEW YORK STATE ✦
          </textPath>
        </text>
      </svg>
      <span className="display absolute inset-0 flex items-center justify-center text-[34px] text-acid sm:text-[44px]">
        21+
      </span>
    </div>
  );
}
