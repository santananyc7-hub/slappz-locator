import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

export const alt = 'FIND SLAPPZ — where to buy SLAPPZ in NYC';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Social card — the one image that represents this site in every DM, story and link
 * preview, so it is worth more than its byte count suggests.
 *
 * IT CARRIES SLAPPZ'S OWN SSR ARTWORK: the yellow Chevrolet SSR against the purple skyline,
 * with the pigeons and the wet reflections. Supplied by SLAPPZ on 2026-09-25, their own
 * composition, not generated and not cropped apart — it runs whole, square, in the right
 * half. Original: `/brand/source/lifestyle/WhatsApp Image 2026-09-25 at 6.45.48 PM (1).jpeg`.
 *
 * THAT ARTWORK IS WHY THERE IS NO WORDMARK IN THE TYPE, and the fix for a real bug. The card
 * this replaced set "SLAPPZ" in a sans-serif with a violet extrude, from a time when the
 * master logo had not arrived. It has since (`/public/brand/slappz/logos/`), and a font
 * substitution for a custom letterform reads as counterfeit — CLAUDE.md § NEVER. The
 * artwork's own lettering is the real thing, so the left panel never has to render the mark
 * at all. Do not add a second logo beside it: two wordmarks in one frame is the same
 * duplication that disqualified the cab photograph from the hero (§ PHOTOGRAPHY).
 *
 * The composition is the homepage hero's, on purpose — black panel left, art right — so the
 * link preview and the page a tap later are recognisably the same piece of design.
 *
 * JPEG, not WebP: Satori (what `next/og` renders with) does not decode WebP, and a silently
 * missing image here would ship a half-empty card. Inlined as a data URI because Satori
 * resolves no relative paths; read at module scope so it costs nothing per render, and this
 * route is prerendered at build anyway.
 */
const SSR_ART = `data:image/jpeg;base64,${readFileSync(
  join(process.cwd(), 'public/brand/slappz/campaign/ssr-skyline.jpg'),
).toString('base64')}`;

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#000000',
          fontFamily: 'sans-serif',
        }}
      >
        {/* BLACK PANEL — the message. Nothing here names the brand in display type; the
            artwork beside it already does, in SLAPPZ's real letterform. */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '570px',
            height: '100%',
            padding: '64px 56px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 17,
              letterSpacing: 3.5,
              color: '#a6a6b0',
              fontWeight: 700,
            }}
          >
            LICENSED NEW YORK DISPENSARIES
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 20,
              fontSize: 76,
              lineHeight: 0.9,
              fontWeight: 900,
              letterSpacing: -2,
              color: '#ffffff',
            }}
          >
            <span>FIND IT</span>
            <span style={{ color: '#96e60b' }}>NEAR YOU.</span>
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 26,
              fontSize: 24,
              lineHeight: 1.35,
              color: '#ffffff',
            }}
          >
            1g pre-rolls, out of Queens.
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 34,
              alignSelf: 'flex-start',
              background: '#96e60b',
              color: '#000000',
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 3,
              padding: '14px 24px',
            }}
          >
            SLAPPZ.NYC
          </div>
        </div>

        {/* ART — square, flush to the right edge and the full height of the card. */}
        <div style={{ display: 'flex', width: '630px', height: '630px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders this, not the browser; next/image does not exist inside ImageResponse. */}
          <img src={SSR_ART} alt="" width={630} height={630} />
        </div>
      </div>
    ),
    size,
  );
}
