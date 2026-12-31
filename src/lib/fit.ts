import { isValidElement, type CSSProperties, type ReactNode } from 'react';

/**
 * FIT — sizing display type to the box it is in, not to the window.
 *
 * Every display heading here was sized with `clamp(min, Nvw, max)`: a share of the WINDOW.
 * Most of them sit in a column that is narrower than the window, and many of them are data —
 * a shop's name, a borough, a strain. So the type was right at the widths someone looked at
 * and wrong in between, and one long name broke a layout that had been fine the day before:
 * DYNASTY COMMODITIES ran off a phone, WESTCHESTER ran under its own neighbourhoods, the
 * locator's SLAPPZ ran into the search box on a laptop.
 *
 * The fix is to know how wide the words are. This file measures them; `.fit` in globals.css
 * then caps the font size at "the widest word fills the box exactly":
 *
 *     <div className="fit-box">
 *       <h2 className="display fit [--fit-size:clamp(2.75rem,11.5vw,4.5rem)]" style={fitWords(name)}>
 *
 * `--fit-size` is the size the design wants. The box can only ever make it smaller, so a
 * heading that already fits does not change by a pixel.
 *
 * `.fit-box` is the box being measured, and it goes on a wrapper of its own: it must be a
 * plain block whose width comes from its parent, never a flex item sized by its content,
 * because a measured box cannot take its width from the thing being measured.
 *
 * The widths are the display face's real advances — Archivo 800 at `wdth` 92 with the
 * `display` utility's -0.02em tracking — read out of the browser, in em. They are only
 * right for that face: change the `display` utility's width, weight or tracking and they
 * have to be measured again. `scripts/audit-lettering.mjs` will say so, loudly.
 */
const ADVANCE: Record<string, number> = {
  A: 0.675, B: 0.67, C: 0.68, D: 0.682, E: 0.627, F: 0.569, G: 0.736, H: 0.707, I: 0.291,
  J: 0.567, K: 0.693, L: 0.558, M: 0.844, N: 0.708, O: 0.734, P: 0.631, Q: 0.734, R: 0.677,
  S: 0.626, T: 0.609, U: 0.703, V: 0.655, W: 0.901, X: 0.664, Y: 0.659, Z: 0.616,
  0: 0.563, 1: 0.55, 2: 0.562, 3: 0.563, 4: 0.561, 5: 0.563, 6: 0.564, 7: 0.544, 8: 0.561, 9: 0.563,
  ' ': 0.154, "'": 0.23, '’': 0.242, '&': 0.737, '.': 0.276, ',': 0.276, '-': 0.293, '·': 0.287,
  '@': 0.916, '!': 0.282, '?': 0.549, '/': 0.276, ':': 0.291, '+': 0.6, '#': 0.574, _: 0.55,
};

/** A glyph that is not in the table is assumed to be a wide one, so the guess errs small. */
const UNKNOWN = 0.75;

/** Width of a run of display type, in em. */
export function displayEm(text: string): number {
  let em = 0;
  for (const ch of text.toUpperCase()) em += ADVANCE[ch] ?? UNKNOWN;
  return em;
}

/**
 * Sets `--fit-em` to the widest of the given runs. Pass the lines of a heading that is set
 * by hand, so no line wraps:
 *
 *     fit("WE'RE FROM", 'QUEENS')
 *
 * The margin covers what the table cannot see — the `.extrude` shadow, which hangs 0.08em
 * off the right of a word, and sub-pixel rounding.
 */
export function fit(...runs: string[]): CSSProperties {
  const widest = Math.max(1, ...runs.map(displayEm));
  return { '--fit-em': (widest * 1.02 + 0.1).toFixed(3) } as CSSProperties;
}

/** The words in a piece of JSX, with every tag and line break read as a space. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (isValidElement<{ children?: ReactNode }>(node)) return ` ${textOf(node.props.children)} `;
  return ' ';
}

/**
 * The usual case: the heading may wrap between words wherever it likes, so only its longest
 * word has to fit. Takes a name out of the data, or a title written as JSX.
 */
export function fitWords(heading: ReactNode): CSSProperties {
  return fit(...textOf(heading).split(/\s+/).filter(Boolean));
}
