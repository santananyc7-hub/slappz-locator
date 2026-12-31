import Image from 'next/image';

import type { Edition, Product } from '@/lib/types';

/**
 * THE ARCHIVE
 *
 * Every edition the brand has run, newest first, giving the runs a history rather than
 * leaving the current one looking like the only one there has ever been.
 *
 * It renders whatever `editions` contains. Adding RUN 03 means appending one object to
 * src/data/editions.ts — no change here, which is the actual engineering ask in the brief
 * ("so Run 03 can be added without changing the layout").
 *
 * AN EDITION WITH NO PRODUCTS IS A FIRST-CLASS STATE, not an error and not an empty grid.
 * Run 01's SKUs were delisted by SLAPPZ and are not cleared for display, so that entry shows
 * as a dated record with a short honest line and no packs. The alternative — hiding the
 * edition entirely — would be worse: it would make Run 02 look like the first run, which is
 * the one thing SLAPPZ has explicitly said is not true.
 *
 * `edition.note` is for the team and is NEVER rendered. The visitor-facing line says only
 * that the packs are not shown, which is true and complete without exposing an internal
 * approval queue (brief: keep placeholder instructions out of the public UI).
 */
export function Archive({
  editions,
  productBySlug,
}: {
  editions: Edition[];
  productBySlug: Map<string, Product>;
}) {
  return (
    <section id="archive" aria-labelledby="archive-h" className="border-b border-hairline bg-surface">
      <div className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 lg:py-24">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5 lg:mb-14">
          <h2 id="archive-h" className="display text-[clamp(2rem,5vw,3.75rem)] text-paper">
            The Archive
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
            {String(editions.length).padStart(2, '0')} editions
          </span>
        </header>

        <ol className="divide-y divide-hairline">
          {editions.map((e) => {
            const packs = e.productSlugs
              .map((s) => productBySlug.get(s))
              .filter((p): p is Product => Boolean(p));

            return (
              <li key={e.id} className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-[160px_minmax(0,1fr)] lg:gap-12 lg:py-10">
                <div className="flex items-start gap-3">
                  <span
                    className={`display text-[clamp(2.5rem,7vw,4rem)] leading-none ${
                      e.status === 'current' ? 'text-edition' : 'text-hairline-strong'
                    }`}
                  >
                    {e.number}
                  </span>
                  {e.status === 'current' && (
                    <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-edition">
                      Current
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="display text-[clamp(1.5rem,3vw,2.25rem)] text-paper">{e.title}</h3>

                  {e.standfirst && (
                    <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-paper/75">
                      {e.standfirst}
                    </p>
                  )}

                  {packs.length > 0 ? (
                    <ul className="mt-6 flex flex-wrap gap-4">
                      {packs.map((p) => (
                        <li key={p.slug} className="w-[84px] shrink-0">
                          <Image
                            src={`/brand/slappz/product/run02/${p.slug}-pack.webp`}
                            alt={`SLAPPZ ${p.name}`}
                            width={410}
                            height={1340}
                            sizes="84px"
                            loading="lazy"
                            className="h-auto w-full"
                          />
                          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                            {p.name}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 max-w-[56ch] font-mono text-xs uppercase tracking-[0.14em] text-muted">
                      Packs from this run are not shown.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
