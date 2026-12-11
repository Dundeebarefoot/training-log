// Post-it papers: the note colour for a space (docs/plans/warmer-look.md).
//
// Each space stores a strong colour (one of SPACE_COLORS, or an old palette
// colour that displayColour() turns into one). The strong colour still draws
// icons, the in-progress ring and --tone. A workout's post-it note uses a
// paper instead: one of six fixed papers, each with its own fill, ink and a
// quieter ink for the tag, in light and dark mode. Nothing stored changes:
// paperFor() works the paper out from the stored colour every time.

import { displayColour } from './colours';

export type PaperKey = 'sand' | 'yellow' | 'blue' | 'green' | 'pink' | 'lilac';

/** One mode's three colours. Ink and tag ink are at least 4.5 : 1 on the fill (measured). */
export interface PaperInks {
  fill: string;
  ink: string;
  tag: string;
}

export interface Paper {
  key: PaperKey;
  /** What Spaces' colour picker calls it. */
  name: string;
  /** The strong colour a space stores to get this paper. */
  strong: string;
  light: PaperInks;
  dark: PaperInks;
}

/**
 * The six papers, in the order Spaces shows them. Sand is Three Hats' Home
 * (its #b8792b washed 80% to white); dark mode washes each colour into the
 * warm dark surface with light ink, as Three Hats' dark note does.
 */
export const PAPERS: readonly Paper[] = [
  {
    key: 'sand',
    name: 'Sand',
    strong: '#b4740a', // amber
    light: { fill: '#f1e4d5', ink: '#46321a', tag: '#755630' },
    dark: { fill: '#3a2f22', ink: '#f1e0c8', tag: '#cdb08a' },
  },
  {
    key: 'yellow',
    name: 'Yellow',
    strong: '#5b6676', // slate
    light: { fill: '#fff1a8', ink: '#3d3618', tag: '#6a5d22' },
    dark: { fill: '#3a3520', ink: '#f3e7a8', tag: '#cfc27a' },
  },
  {
    key: 'blue',
    name: 'Blue',
    strong: '#3456d1', // cobalt
    light: { fill: '#d8e7f6', ink: '#1e3a55', tag: '#3d5f80' },
    dark: { fill: '#1f2e3d', ink: '#d3e4f5', tag: '#9dbcdb' },
  },
  {
    key: 'green',
    name: 'Green',
    strong: '#0e8576', // teal
    light: { fill: '#d9eedb', ink: '#1f3d29', tag: '#3b6a49' },
    dark: { fill: '#1f3326', ink: '#d2ecd6', tag: '#9ccaa6' },
  },
  {
    key: 'pink',
    name: 'Pink',
    strong: '#c2366b', // rose
    light: { fill: '#f8dcdc', ink: '#5a2328', tag: '#8a3d42' },
    dark: { fill: '#3d2326', ink: '#f6d6d6', tag: '#d9a1a5' },
  },
  {
    key: 'lilac',
    name: 'Lilac',
    strong: '#7a4cc2', // violet
    light: { fill: '#e8def5', ink: '#3a2856', tag: '#5f4a85' },
    dark: { fill: '#2f2740', ink: '#e6dcf5', tag: '#bba6dc' },
  },
];

/** A space with no colour, or one that can't be read, gets the classic yellow post-it. */
const PLAIN: Paper = PAPERS[1];

/** Red, green and blue (0–255) of a "#rrggbb" or "#rgb" colour, or undefined. */
function rgbOf(hex: string): [number, number, number] | undefined {
  const m = hex.trim().toLowerCase().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (!m) return undefined;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Hue (0–360) and saturation (0–1) of a colour, as on a colour wheel. */
function hueAndSaturation([r, g, b]: [number, number, number]): { hue: number; sat: number } {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  if (max === min) return { hue: 0, sat };
  const d = max - min;
  let hue: number;
  if (max === r) hue = ((g - b) / d) % 6;
  else if (max === g) hue = (b - r) / d + 2;
  else hue = (r - g) / d + 4;
  return { hue: (hue * 60 + 360) % 360, sat };
}

/**
 * The paper for a space's stored colour. A palette colour (new or old) gives
 * its own paper; any other colour gives the paper whose strong colour is
 * nearest round the colour wheel, and a grey gives yellow, as slate does.
 * Missing or unreadable colours give yellow too.
 */
export function paperFor(stored: string | undefined): Paper {
  const shown = displayColour(stored)?.trim().toLowerCase();
  if (!shown) return PLAIN;
  const exact = PAPERS.find((p) => p.strong === shown);
  if (exact) return exact;
  const rgb = rgbOf(shown);
  if (!rgb) return PLAIN;
  const { hue, sat } = hueAndSaturation(rgb);
  if (sat < 0.25) return PLAIN;
  let best = PLAIN;
  let bestGap = Infinity;
  for (const p of PAPERS) {
    if (p === PLAIN) continue; // slate is a grey, so it has no hue to be near
    const gap = Math.abs(hueAndSaturation(rgbOf(p.strong)!).hue - hue);
    const round = Math.min(gap, 360 - gap);
    if (round < bestGap) {
      bestGap = round;
      best = p;
    }
  }
  return best;
}

/**
 * CSS custom properties that colour a `.postit` (src/styles.css): both modes'
 * fill, ink and tag ink, from which the stylesheet picks by colour scheme.
 */
export function paperStyle(stored: string | undefined): Record<string, string> {
  const { light, dark } = paperFor(stored);
  return {
    '--paper-l': light.fill,
    '--paper-ink-l': light.ink,
    '--paper-tag-l': light.tag,
    '--paper-d': dark.fill,
    '--paper-ink-d': dark.ink,
    '--paper-tag-d': dark.tag,
  };
}

/** The widest a note leans either way, in degrees. */
export const MAX_TILT = 0.6;

/**
 * A steady tilt for a note, from its id: the same id always leans the same
 * way, between −0.6° and 0.6°, so notes look stuck on by hand but never
 * shuffle when the screen redraws.
 */
export function tiltFor(id: string): number {
  // FNV-1a: a quick, well-spread number from the id's letters.
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const steps = 121; // −60 … 60 hundredths of a degree
  const n = ((h >>> 0) % steps) - (steps - 1) / 2;
  return Math.round(n) / 100;
}
