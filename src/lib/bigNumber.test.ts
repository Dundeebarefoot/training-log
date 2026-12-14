/**
 * The large number in an EMOM or Intervals: the clock's rounds for an exercise counted in rounds,
 * else a target for each round; and a changed count lasting into the next session.
 * Made-up examples only: this repository is public.
 */
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, TABLES, type Exercise, type Routine, type TimerPreset } from '../db/schema';
import { startWorkout } from '../actions';
import { countsClockRounds, eachRoundWord, oneRoundWord, withClockRounds } from './bigNumber';
import { changePlan } from './logging';
import { asTimed, formatLabel, timerMethod } from './method';

const complex: Exercise = { id: 'e-complex', name: 'Practice complex', measure: 'rounds', links: [], timerId: 't-emom' };
const timer: TimerPreset = { id: 't-emom', name: 'Practice EMOM', spec: { mode: 'emom', every: 60, rounds: 4 }, order: 0 };
const routine: Routine = {
  id: 'r-test',
  spaceId: 's1',
  name: 'Test routine',
  logStyle: 'sets',
  order: 0,
  days: [],
  items: [{ id: 'i1', exerciseId: complex.id, sets: 3 }],
};

const emom = { kind: 'emom', every: 60, rounds: 4 } as const;

beforeEach(async () => {
  for (const t of TABLES) await db.table(t).clear();
  await db.exercises.put(complex);
  await db.timers.put(timer);
  await db.routines.put(routine);
});

describe('what the large number means', () => {
  it('is the clock’s rounds only for a rounds-counted EMOM or Intervals', () => {
    expect(countsClockRounds('rounds', emom)).toBe(true);
    expect(countsClockRounds('rounds', { kind: 'intervals', work: 40, rest: 20, rounds: 4 })).toBe(true);
    expect(countsClockRounds('rounds', { kind: 'amrap', seconds: 300 })).toBe(false);
    expect(countsClockRounds('rounds', undefined)).toBe(false);
    expect(countsClockRounds('weight_reps', emom)).toBe(false);
  });

  it('says a target is for each minute, or each round when a round is not a minute', () => {
    expect(eachRoundWord('reps', emom)).toBe('reps each minute');
    expect(eachRoundWord('reps', { ...emom, every: 90 })).toBe('reps each round');
    expect(eachRoundWord('reps', { kind: 'intervals', work: 40, rest: 20, rounds: 4 })).toBe('reps each round');
    expect(oneRoundWord('rounds', emom)).toBe('rounds this minute');
    expect(oneRoundWord('reps', { ...emom, every: 90 })).toBe('reps this round');
  });
});

describe('changing the clock’s rounds', () => {
  const item = asTimed(routine.items[0], emom);

  it('moves the rounds and the dots together', () => {
    const next = withClockRounds(item, (n) => n + 3);
    expect(next.sets).toBe(7);
    expect(formatLabel(next)).toBe('EMOM · 7 × 1:00');
  });

  it('never goes below 1, the last round logged, or above the most allowed', () => {
    expect(withClockRounds(item, () => 0).sets).toBe(1);
    expect(withClockRounds(item, (n) => n - 3, 3).sets).toBe(3);
    expect(withClockRounds(item, () => 500).sets).toBe(60);
  });

  it('leaves an exercise that is not an EMOM or Intervals alone', () => {
    expect(withClockRounds(routine.items[0], () => 9)).toBe(routine.items[0]);
  });

  it('is still there next session, over the attached timer’s own count', async () => {
    const first = await startWorkout({ spaceId: 's1', routine, date: '2026-12-02' });
    const pin = timerMethod(routine.items[0], timer, false)!;
    // As the screen does it: the timer's format is written with the change.
    await changePlan(first, 'i1', (i) => withClockRounds(i.method ? i : asTimed(i, pin), (n) => n + 1));
    await db.workouts.update(first, { status: 'done' });

    const stored = (await db.routines.get(routine.id))!;
    const second = await startWorkout({ spaceId: 's1', routine: stored, date: '2026-12-09' });
    const item = (await db.workouts.get(second))!.items[0];
    expect(item.method).toEqual({ kind: 'emom', every: 60, rounds: 5 });
    expect(item.sets).toBe(5);
    // Its own format now, so the timer's 4 rounds no longer apply.
    expect(timerMethod(item, timer, false)).toBeUndefined();
  });

  it('is still there when a single exercise is started again, set up as last time', async () => {
    const first = await startWorkout({ spaceId: 's1', exercise: complex, date: '2026-12-02' });
    const item = (await db.workouts.get(first))!.items[0];
    const pin = timerMethod(item, timer, false)!;
    await changePlan(first, item.id, (i) => withClockRounds(i.method ? i : asTimed(i, pin), (n) => n + 1));
    await db.workouts.update(first, { status: 'done' });

    const second = await startWorkout({ spaceId: 's1', exercise: complex, date: '2026-12-09' });
    const again = (await db.workouts.get(second))!;
    expect(again.routineId).toBeUndefined();
    expect(again.items[0].method).toEqual({ kind: 'emom', every: 60, rounds: 5 });
    expect(again.items[0].sets).toBe(5);
  });
});
