import { describe, expect, it } from 'vitest';
import { SPACE_COLORS } from '../db/schema';
import { OLD_TO_NEW } from './colours';
import { MAX_TILT, PAPERS, paperFor, paperStyle, tiltFor } from './paper';

describe('paperFor', () => {
  it('gives each palette colour its own paper, as the plan decided', () => {
    expect(paperFor('#b4740a').key).toBe('sand'); // amber: Home, as in Three Hats
    expect(paperFor('#5b6676').key).toBe('yellow'); // slate
    expect(paperFor('#3456d1').key).toBe('blue'); // cobalt
    expect(paperFor('#0e8576').key).toBe('green'); // teal
    expect(paperFor('#c2366b').key).toBe('pink'); // rose
    expect(paperFor('#7a4cc2').key).toBe('lilac'); // violet
  });

  it('gives every SPACE_COLORS entry a different paper', () => {
    const keys = SPACE_COLORS.map((c) => paperFor(c).key);
    expect(new Set(keys).size).toBe(SPACE_COLORS.length);
  });

  it('gives each old palette colour the paper of its new partner', () => {
    for (const [old, partner] of Object.entries(OLD_TO_NEW)) {
      expect(paperFor(old).key).toBe(paperFor(partner).key);
    }
  });

  it('ignores case and stray spaces', () => {
    expect(paperFor(' #B4740A ').key).toBe('sand');
  });

  it('gives an unknown colour the nearest paper round the colour wheel', () => {
    expect(paperFor('#1060ff').key).toBe('blue');
    expect(paperFor('#20a060').key).toBe('green');
    expect(paperFor('#e05a90').key).toBe('pink');
    expect(paperFor('#d08020').key).toBe('sand');
    expect(paperFor('#9050e0').key).toBe('lilac');
  });

  it('gives greys, missing and unreadable colours the yellow paper', () => {
    expect(paperFor('#777777').key).toBe('yellow');
    expect(paperFor(undefined).key).toBe('yellow');
    expect(paperFor('').key).toBe('yellow');
    expect(paperFor('rebeccapurple').key).toBe('yellow');
  });

  it('has six papers, each with a full set of colours in both modes', () => {
    expect(PAPERS).toHaveLength(6);
    for (const p of PAPERS) {
      for (const mode of [p.light, p.dark]) {
        for (const c of [mode.fill, mode.ink, mode.tag]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });
});

describe('paperStyle', () => {
  it('sets both modes for a .postit', () => {
    expect(paperStyle('#b4740a')).toEqual({
      '--paper-l': '#f1e4d5',
      '--paper-ink-l': '#46321a',
      '--paper-tag-l': '#755630',
      '--paper-d': '#3a2f22',
      '--paper-ink-d': '#f1e0c8',
      '--paper-tag-d': '#cdb08a',
    });
  });
});

describe('tiltFor', () => {
  it('gives the same tilt for the same id every time', () => {
    expect(tiltFor('r1')).toBe(tiltFor('r1'));
    expect(tiltFor('a-much-longer-id-1234')).toBe(tiltFor('a-much-longer-id-1234'));
  });

  it('stays within 0.6° either way', () => {
    for (let i = 0; i < 500; i++) {
      const t = tiltFor(`note-${i}`);
      expect(Math.abs(t)).toBeLessThanOrEqual(MAX_TILT);
    }
  });

  it('leans different notes different ways', () => {
    const tilts = new Set(Array.from({ length: 50 }, (_, i) => tiltFor(`id${i}`)));
    expect(tilts.size).toBeGreaterThan(10);
    expect([...tilts].some((t) => t < 0)).toBe(true);
    expect([...tilts].some((t) => t > 0)).toBe(true);
  });
});
