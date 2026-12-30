/**
 * PACK TRACES — the circuit board printed on the pre-roll tube
 *
 * The R9 pack's black right-hand panel, behind the strain name, is routed with
 * fine PCB traces and solder pads. It is the one graphic element on the product
 * that no other cannabis brand is using, so it is the one worth building the
 * page's atmosphere out of — see CLAUDE.md § DESIGN REVIEW TEST, question 1.
 *
 * WHY SVG AND NOT AN IMAGE
 * ------------------------
 * Three reasons, in order of how much they mattered:
 *
 *   1. The light has to RUN ALONG THE PATHS. That is a stroke-dashoffset
 *      animation on a real path; a raster of the same artwork could only be
 *      panned or faded.
 *   2. It is a few hundred bytes of markup in the first HTML, so it costs no
 *      request and cannot arrive after the hero has painted.
 *   3. It restyles with a token. The traces take `currentColor` and the
 *      runners take brand colours directly, so a palette change does not need
 *      an asset regenerated.
 *
 * EVERY ANIMATED PATH CARRIES pathLength="100"
 * --------------------------------------------
 * That normalises the path's length to 100 units, so `stroke-dasharray: 7 93`
 * means "a dash 7% of this path long" whatever the path's real geometry is.
 * One CSS rule then drives runners of completely different lengths. Without
 * it, every path would need its dash measured by hand and re-measured on any
 * edit — the kind of thing that silently rots.
 *
 * The runners are staggered by `--trace-delay` so they never pulse in unison,
 * which would read as a blink rather than as current moving through a board.
 */

/** Routed like a real board: orthogonal runs broken by 45° corners. */
const RUNS: { d: string; delay: string; duration: string; colour: string }[] = [
  {
    d: 'M -40 110 H 170 L 230 170 H 450 L 500 120 H 790 L 850 180 H 1240',
    delay: '0s',
    duration: '9s',
    colour: 'var(--color-acid)',
  },
  {
    d: 'M -40 290 H 110 L 165 235 H 360 L 415 290 H 640 L 700 230 H 920 L 965 275 H 1240',
    delay: '-3.4s',
    duration: '11s',
    colour: 'var(--color-violet)',
  },
  {
    d: 'M -40 500 H 250 L 305 445 H 560 L 620 505 H 1000 L 1050 455 H 1240',
    delay: '-6.1s',
    duration: '8s',
    colour: 'var(--color-acid)',
  },
  {
    d: 'M -40 665 H 410 L 470 605 H 710 L 770 665 H 1240',
    delay: '-1.8s',
    duration: '12s',
    colour: 'var(--color-magenta)',
  },
  {
    d: 'M -40 200 H 310 L 355 155 H 600 L 650 205 H 880 L 925 160 H 1240',
    delay: '-7.5s',
    duration: '13s',
    colour: 'var(--color-acid)',
  },
  {
    d: 'M -40 400 H 200 L 255 345 H 470 L 520 400 H 820 L 875 345 H 1240',
    delay: '-4.6s',
    duration: '10s',
    colour: 'var(--color-violet)',
  },
  {
    d: 'M -40 760 H 230 L 285 705 H 540 L 600 765 H 1240',
    delay: '-9.2s',
    duration: '14s',
    colour: 'var(--color-acid)',
  },
];

/** Vertical risers between the runs. Static — only the horizontals carry light. */
const RISERS = [
  'M 230 170 V 392 L 286 446',
  'M 850 180 V 360',
  'M 415 290 V 505',
  'M 700 230 V 58',
  'M 1050 455 V 665',
  'M 165 235 V 95',
];

/** Solder pads, at the corners the runs actually turn on. */
const PADS: [number, number, string][] = [
  [230, 170, '0s'],
  [850, 180, '-1.1s'],
  [415, 290, '-2.3s'],
  [700, 230, '-0.6s'],
  [286, 446, '-1.7s'],
  [1050, 455, '-2.9s'],
  [620, 505, '-0.3s'],
  [470, 605, '-2.1s'],
  [770, 665, '-1.4s'],
  [165, 235, '-3.1s'],
  [965, 275, '-0.9s'],
];

export function PackTraces({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none h-full w-full ${className}`}
    >
      <g fill="none" stroke="rgba(255,255,255,0.055)" strokeWidth={1}>
        {RUNS.map((run) => (
          <path key={run.d} d={run.d} />
        ))}
        {RISERS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* The light. Same geometry as the dim base above, drawn over it. */}
      <g fill="none" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.6}>
        {RUNS.map((run) => (
          <path
            key={`run-${run.d}`}
            className="trace-run"
            d={run.d}
            pathLength={100}
            stroke={run.colour}
            style={
              {
                '--trace-delay': run.delay,
                '--trace-duration': run.duration,
              } as React.CSSProperties
            }
          />
        ))}
      </g>

      <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1}>
        {PADS.map(([cx, cy, delay]) => (
          <circle
            key={`${cx}-${cy}`}
            className="trace-node"
            cx={cx}
            cy={cy}
            r={4}
            style={{ '--trace-delay': delay } as React.CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
