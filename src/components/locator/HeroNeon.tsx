/**
 * Neon flicker over the hero frame — the storefronts and street lamps buzzing.
 *
 * CSS and four divs, no canvas and no library, in the same spirit as HeroWeather: a few
 * hundred bytes and no JavaScript, which is the only way a decorative effect earns a place
 * on the one screen the five-second bar is measured against (CLAUDE.md § PERFORMANCE).
 *
 * A SERVER component, so it is in the first HTML rather than appearing after hydration.
 *
 * WHERE THE HOTSPOTS SIT IS MEASURED, NOT GUESSED. The frame was sampled on a 24x14 grid
 * scoring `max(r,g,b) * saturation` — brightness alone finds wet asphalt, saturation finds
 * actual signage. The peaks came back in the same places on both the wide and the tall cut:
 *
 *     violet   x100% y38%, x100% y77%   rgb(111,28,199) / rgb(139,42,202)  storefronts, right
 *     amber    x 74% y54%, x 57% y62%   rgb(210,140,15) / rgb(181,123,4)   lamps + reflections
 *     green    x 30% y62%               rgb(137,201,80)                    storefront, left-centre
 *
 * Two consequences worth keeping:
 *
 *   1. EVERY hotspot sits at x >= 30%, and all but one at x >= 57%. The left third of the
 *      frame is genuinely dark, and that is exactly where the desktop headline sits. So this
 *      layer cannot lift the background under the type on desktop. Keep it that way: a
 *      hotspot moved left is a contrast regression that will not look like one.
 *   2. The scene is already lit in the brand palette, so these use the real tokens rather
 *      than sampled mud. That is luck, not design, but it is worth not throwing away.
 *
 * It renders UNDER the scrim (mounted beside HeroWeather, above the picture), so whatever it
 * adds, the scrim still gets the last word on legibility.
 *
 * REDUCED MOTION LEAVES A LIT SCENE, NOT A DARK ONE. The base opacity is the glow; the
 * animation only modulates it. A blanket `animation: none` therefore pins each hotspot lit
 * instead of switching it off — the opposite of the failure mode where disabling motion
 * ships an empty layer.
 */

type Hotspot = {
  /** Tailwind arbitrary animation, or none — see `slappz-neon-*` in globals.css. */
  anim: string;
  /** `background` for the layer. Percentages are the measured peaks above. */
  background: string;
  /** Resting opacity. The keyframes swing around this, so reduced motion holds it lit. */
  opacity: number;
};

const HOTSPOTS: Hotspot[] = [
  {
    // Right-hand storefronts, upper. The steadiest of the four — a sign that works.
    anim: 'motion-safe:animate-[slappz-neon-glow_7s_ease-in-out_infinite]',
    background:
      'radial-gradient(42% 34% at 100% 38%, rgba(110,43,217,0.55) 0%, rgba(110,43,217,0.22) 45%, rgba(110,43,217,0) 78%)',
    opacity: 0.5,
  },
  {
    // Right-hand storefronts, lower, plus its reflection in the wet street. Offset timing so
    // it never pulses in step with the one above it, which would read as the whole page
    // breathing rather than two separate signs.
    anim: 'motion-safe:animate-[slappz-neon-glow_11s_ease-in-out_infinite_-3s]',
    background:
      'radial-gradient(38% 40% at 100% 77%, rgba(139,42,202,0.5) 0%, rgba(139,42,202,0.18) 48%, rgba(139,42,202,0) 80%)',
    opacity: 0.45,
  },
  {
    // Sodium lamps over the truck and their reflection. Warm, and the brightest zone in the
    // frame, so this one carries the least added opacity.
    anim: 'motion-safe:animate-[slappz-neon-glow_9s_ease-in-out_infinite_-5s]',
    background:
      'radial-gradient(34% 30% at 66% 58%, rgba(255,194,14,0.3) 0%, rgba(255,194,14,0.1) 50%, rgba(255,194,14,0) 80%)',
    opacity: 0.4,
  },
  {
    // The acid-green storefront. This is the one that STUTTERS — a failing tube rather than a
    // smooth pulse. One bad sign in four is what makes the other three read as real; four
    // would read as a strobe.
    anim: 'motion-safe:animate-[slappz-neon-buzz_6s_steps(1,end)_infinite]',
    background:
      'radial-gradient(26% 26% at 30% 62%, rgba(150,230,11,0.42) 0%, rgba(150,230,11,0.14) 50%, rgba(150,230,11,0) 80%)',
    opacity: 0.42,
  },
];

export function HeroNeon() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {HOTSPOTS.map((h, i) => (
        <div
          key={i}
          className={`absolute inset-0 ${h.anim}`}
          style={{
            background: h.background,
            opacity: h.opacity,
            // `screen` adds light instead of veiling, so the layer brightens the signage it
            // sits on and does almost nothing over the black left third. A normal-blended
            // wash would grey the whole frame to get the same glow.
            mixBlendMode: 'screen',
          }}
        />
      ))}
    </div>
  );
}
