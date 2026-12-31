import Image from 'next/image';
import type { CSSProperties } from 'react';

import type { Product } from '@/lib/types';

/**
 * THE PACK ORBIT — the edition's tubes circling in real 3D in front of the live scene.
 *
 * WHY IT IS BUILT THIS WAY, AND NOT GENERATED
 * -------------------------------------------
 * The obvious route to "a 3D motion graphic of the pack" is a generated video of the tube
 * turning. That is exactly what this repo may not do: a generator re-synthesises the logo
 * and the label on every frame, and a warped SLAPPZ wordmark reads as counterfeit
 * (CLAUDE.md § NEVER — generated imagery must not contain the logo or packaging).
 *
 * So the depth here is real and the artwork is untouched. Each tube is SLAPPZ's own render,
 * placed on a ring in CSS 3D space (`rotateY` + `translateZ` under `perspective`) and the
 * ring turns. The browser does the perspective: the near tube is genuinely larger and
 * genuinely occludes the far one. No canvas, no library, no JavaScript — this is a server
 * component and ships zero bytes of script, which matters on the Instagram in-app browser.
 *
 * THREE ANIMATIONS, ONE CLOCK (globals.css § PACK ORBIT)
 *
 *   ring     turns the whole carousel
 *   face     counter-turns each tube by the same amount, so it always faces the camera —
 *            without this the flat renders would swing edge-on and vanish at the sides
 *   depth    dims each tube as it passes behind, timed off its index so the dimmest point
 *            lands exactly when that tube is furthest away
 *
 * REDUCED MOTION: nothing runs, and the static pose is still composed — first tube in
 * front at full brightness, the others placed around it and dimmed by `--dim`.
 *
 * It is one image to assistive tech. Four decorative tubes drifting past a screen reader
 * four times a minute would be noise; the label names them once.
 */
export function PackOrbit({ packs }: { packs: Product[] }) {
  const n = packs.length;
  if (n === 0) return null;

  const names = packs.map((p) => p.name);
  const list = n === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[n - 1]}`;

  return (
    <div
      role="img"
      aria-label={`The SLAPPZ pre-roll tubes in this run: ${list}.`}
      className="pack-orbit relative mx-auto aspect-[350/1320] h-[clamp(200px,30vh,300px)] lg:h-[clamp(320px,48vh,460px)]"
      style={{ '--n': n } as CSSProperties}
    >
      <div className="pack-orbit-ring">
        {packs.map((p, i) => {
          const angle = (360 / n) * i;
          // Cosine falloff: 1 at the front, 0.42 directly behind. The same curve the
          // `depth` animation traces, so the still pose and the moving one agree.
          const dim = 0.71 + 0.29 * Math.cos((angle * Math.PI) / 180);
          return (
            <div
              key={p.slug}
              className="pack-orbit-item"
              style={{ '--i': i, '--a': `${angle}deg`, '--dim': dim.toFixed(2) } as CSSProperties}
            >
              <div className="pack-orbit-face">
                <Image
                  src={`/brand/slappz/product/run02/${p.slug}-pack.webp`}
                  alt=""
                  width={350}
                  height={1320}
                  // Only the tube that starts in front is on the LCP path. The other
                  // three are the same files the Collection needs one screen down.
                  priority={i === 0}
                  sizes="(min-width: 1024px) 150px, 90px"
                  className="h-full w-auto"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* The pool of light the deck renders do not have. Pure CSS, no asset. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[-140%] bottom-[-3%] -z-10 h-[7%] rounded-[50%] blur-xl"
        style={{
          background:
            'radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,0.16), transparent 70%)',
        }}
      />
    </div>
  );
}
