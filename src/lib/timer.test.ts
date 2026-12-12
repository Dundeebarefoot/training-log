import { describe, expect, it } from 'vitest';
import {
  adjustRounds,
  buildPhases,
  describeSpec,
  endAt,
  isOpenEnded,
  positionAt,
  roundsDone,
  shortSpec,
  skipTo,
  specSeconds,
  unroll,
} from './timer';
import { timerLabel } from './prescription';

describe('shortSpec', () => {
  it('gives intervals as on, off and rounds', () => {
    expect(shortSpec({ mode: 'intervals', work: 20, rest: 10, rounds: 8 })).toBe('20s on · 10s off · ×8');
  });

  it('leaves out a rest of nothing, and adds sets when there are more than one', () => {
    expect(shortSpec({ mode: 'intervals', work: 90, rest: 0, rounds: 4, sets: 3 })).toBe('1:30 on · ×4 · 3 sets');
  });

  it('writes whole minutes as minutes', () => {
    expect(shortSpec({ mode: 'intervals', work: 120, rest: 60, rounds: 5 })).toBe('2 min on · 1 min off · ×5');
    expect(shortSpec({ mode: 'amrap', seconds: 600 })).toBe('AMRAP · 10 min');
  });

  it('gives a once-a-minute EMOM as its length, and any other as its gap and rounds', () => {
    expect(shortSpec({ mode: 'emom', every: 60, rounds: 12 })).toBe('EMOM · 12 min');
    expect(shortSpec({ mode: 'emom', every: 90, rounds: 8 })).toBe('EMOM · every 1:30 · ×8');
  });

  it('gives a countdown as a clock, and a stopwatch by name', () => {
    expect(shortSpec({ mode: 'countdown', seconds: 60 })).toBe('Countdown · 1:00');
    expect(shortSpec({ mode: 'stopwatch' })).toBe('Stopwatch');
  });
});

// An EMOM with no limit (docs/plans/timer-and-theme.md, step 2): rounds 0, a new round every
// interval until stopped.
describe('EMOM with no limit', () => {
  const open = { mode: 'emom', every: 60, rounds: 0 } as const;
  const every90 = { mode: 'emom', every: 90, rounds: 0 } as const;

  it('says so in its short line, and in the routine row', () => {
    expect(shortSpec(open)).toBe('EMOM · no limit');
    expect(shortSpec(every90)).toBe('EMOM · every 1:30 · no limit');
    expect(timerLabel(open)).toBe('EMOM · no limit');
    expect(timerLabel(every90)).toBe('EMOM · no limit, every 1:30');
    expect(describeSpec(open)).toBe('Every 1:00, until you stop');
  });

  it('has no length', () => {
    expect(specSeconds(open)).toBeUndefined();
    expect(isOpenEnded(buildPhases(open, 5))).toBe(true);
  });

  it('counts the rounds with no "of"', () => {
    const phases = buildPhases(every90);
    const at = positionAt(phases, 9 * 90 + 10);
    expect(at.done).toBe(false);
    expect(at.phase).toMatchObject({ kind: 'work', round: 10, label: 'Round 10' });
    expect(at.phase?.rounds).toBeUndefined();
    expect(at.remaining).toBe(80);
    // Once a minute it says Minute, as a numbered EMOM does.
    expect(positionAt(buildPhases(open), 125).phase?.label).toBe('Minute 3');
  });

  it('after the get-ready countdown, starts at round 1', () => {
    const phases = buildPhases(open, 5);
    expect(positionAt(phases, 3).phase?.kind).toBe('prep');
    expect(positionAt(phases, 5).phase).toMatchObject({ round: 1 });
    expect(positionAt(phases, 64).phase).toMatchObject({ round: 1 });
    expect(positionAt(phases, 65).phase).toMatchObject({ round: 2 });
  });

  it('is a new phase every round, so each round gets its cue', () => {
    const phases = buildPhases(open, 5);
    const indexes = [10, 70, 130].map((t) => positionAt(phases, t).index);
    expect(new Set(indexes).size).toBe(3);
  });

  it('is still going after 500 rounds', () => {
    const at = positionAt(buildPhases(open), 500 * 60 + 30);
    expect(at.done).toBe(false);
    expect(at.phase?.round).toBe(501);
    expect(at.remaining).toBe(30);
  });

  it('leaves the rounds alone when asked to add or take one', () => {
    const phases = buildPhases(open);
    expect(adjustRounds(open, phases, 130, 1)).toBeUndefined();
    expect(adjustRounds(open, phases, 130, -1)).toBeUndefined();
  });

  it('skips to the next round and back to the start of this one', () => {
    const phases = buildPhases(open, 5);
    expect(skipTo(phases, 5 + 130, 1)).toBe(5 + 180);
    expect(skipTo(phases, 5 + 130, -1)).toBe(5 + 120);
  });

  it('writes the rounds so far out, keeping the timeline, when one must be changed', () => {
    const phases = buildPhases(open, 5);
    const all = unroll(phases, 5 + 130);
    expect(all.at(-1)?.repeat).toBe(true);
    for (const t of [0, 6, 64, 65, 135, 200, 1000]) {
      const a = positionAt(phases, t);
      const b = positionAt(all, t);
      expect([b.index, b.phase?.round, b.remaining]).toEqual([a.index, a.phase?.round, a.remaining]);
    }
  });

  it('counts the rounds done when stopped mid-round', () => {
    const phases = buildPhases(open, 5);
    // Round 7 is 20 seconds in: it counts.
    const ended = endAt(phases, 5 + 6 * 60 + 20);
    expect(roundsDone(ended)).toBe(7);
    expect(positionAt(ended, 5 + 6 * 60 + 20).done).toBe(true);
    // Round 4 had just begun (2 seconds): it does not.
    expect(roundsDone(endAt(phases, 5 + 3 * 60 + 2))).toBe(3);
    // Stopped in the get-ready countdown: none.
    expect(roundsDone(endAt(phases, 3))).toBe(0);
  });
});

describe('an EMOM with a number of rounds', () => {
  const ten = { mode: 'emom', every: 60, rounds: 10 } as const;

  it('is unchanged', () => {
    const phases = buildPhases(ten);
    expect(phases).toHaveLength(10);
    expect(phases[2].label).toBe('Minute 3 of 10');
    expect(isOpenEnded(phases)).toBe(false);
    expect(unroll(phases, 100)).toBe(phases);
    expect(positionAt(phases, 600).done).toBe(true);
    expect(specSeconds(ten)).toBe(600);
    expect(shortSpec(ten)).toBe('EMOM · 10 min');
    expect(adjustRounds(ten, phases, 130, 1)?.spec).toMatchObject({ rounds: 11 });
  });
});
