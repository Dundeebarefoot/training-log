import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, TABLES, type Routine } from '../db/schema';
import { scheduleWeek } from '../db/queries';
import { addWeekB, getWeeks, newRoutine, newSingleRoutine, removeWeekB, startWorkout, switchWeek, takeOffDay } from '../actions';
import { applyWeekSchedule, routinesByDay } from './planning';
import { oneOffs, todaysCells } from './today';
import { letterOf, readWeeks, setLetter, weeksLabel, weekTitle } from './weeks';

// Mondays, and the Wednesday of the first week. The clocks change between M4 and M5 (29 March).
const M0 = '2027-03-01';
const M1 = '2027-03-08';
const M2 = '2027-03-15';
const M3 = '2027-03-22';
const M4 = '2027-03-29';
const M5 = '2027-04-05';
const BEFORE = '2027-02-22';
const WED0 = '2027-03-03';
const WED1 = '2027-03-10';

const letters = (weeks: ReturnType<typeof readWeeks>) => [M0, M1, M2, M3, M4, M5].map((m) => letterOf(m, weeks)).join('');

describe('whose turn it is', () => {
  it('alternates from its start, across a clock change; weeks before are A', () => {
    const weeks = setLetter(undefined, M0, 'A');
    expect(letters(weeks)).toBe('ABABAB');
    expect(letterOf(BEFORE, setLetter(undefined, M0, 'B'))).toBe('A');
    expect(letters(undefined)).toBe('AAAAAA');
  });

  it('a switch changes that week and the ones after, not the ones before', () => {
    const weeks = setLetter(setLetter(undefined, M0, 'A'), M2, 'B');
    expect(letters(weeks)).toBe('ABBABA');
    // Switched straight back: as if nothing happened, and nothing extra is stored.
    expect(setLetter(weeks, M2, 'A')).toEqual([{ monday: M0, letter: 'A' }]);
  });

  it('reads only a sensible setting', () => {
    for (const bad of [undefined, null, 'A', {}, [], [{ monday: 'soon', letter: 'A' }], [null]]) expect(readWeeks(bad)).toBeUndefined();
    expect(readWeeks([{ monday: M2, letter: 'B' }, { monday: M0, letter: 'A' }])?.map((s) => s.monday)).toEqual([M0, M2]);
  });

  it('labels: one line when both weeks match, A and B when not', () => {
    const weeks = setLetter(undefined, M0, 'A');
    expect(weeksLabel({ days: [0, 2] }, undefined)).toBe('Mon, Wed');
    expect(weeksLabel({ days: [0, 2], daysB: [0, 2] }, weeks)).toBe('Mon, Wed');
    expect(weeksLabel({ days: [0], daysB: [3] }, weeks)).toBe('A: Mon · B: Thu');
    expect(weeksLabel({ daysB: [3] }, weeks)).toBe('B: Thu');
    expect(weekTitle(M1, weeks)).toBe('Week B');
    expect(weekTitle(M1, undefined)).toBe('Week');
  });
});

describe('Week B in the database', () => {
  const press: Routine = { id: 'press', spaceId: 's1', name: 'Press', logStyle: 'sets', order: 0, days: [0, 2], items: [] };
  const spare: Routine = { id: 'spare', spaceId: 's1', name: 'Spare', logStyle: 'sets', order: 1, items: [] };
  const names = async (monday: string) =>
    scheduleWeek(await db.routines.toArray(), await db.workouts.toArray(), monday, await getWeeks()).map((d) => d.map((c) => c.routine.id).join());

  beforeEach(async () => {
    for (const t of TABLES) await db.table(t).clear();
    await db.routines.bulkAdd([press, spare]);
  });

  it('starts as a copy, then each week has its own days', async () => {
    await addWeekB(WED0);
    expect(await names(M1)).toEqual(await names(M0));
    await db.routines.update('press', { daysB: [4] });
    // Adding it again changes nothing.
    await addWeekB(WED0);
    expect(await names(M0)).toEqual(['press', '', 'press', '', '', '', '']);
    expect(await names(M1)).toEqual(['', '', '', '', 'press', '', '']);
    expect(routinesByDay(await db.routines.toArray(), 'B')[4].map((r) => r.id)).toEqual(['press']);
  });

  it('switching this week leaves last week alone, and does nothing without a Week B', async () => {
    await switchWeek('B', WED0);
    expect(await getWeeks()).toBeUndefined();
    await addWeekB(WED0);
    await switchWeek('A', WED1);
    expect(letters(await getWeeks())).toBe('AABABA');
  });

  it('a session started anywhere ticks its card by the week’s own days', async () => {
    await addWeekB(WED0);
    await db.routines.update('press', { daysB: [4] });
    const routine = (await db.routines.get('press'))!;
    const a = await startWorkout({ spaceId: 's1', routine, date: WED0 });
    expect((await db.workouts.get(a))?.scheduleDay).toBe(2);
    await db.workouts.update(a, { status: 'done' });
    // Wednesday is not one of its days in Week B, so there it is a one-off.
    const b = await startWorkout({ spaceId: 's1', routine, date: WED1 });
    expect((await db.workouts.get(b))?.scheduleDay).toBeUndefined();
    const all = [await db.routines.toArray(), await db.workouts.toArray()] as const;
    const weeks = await getWeeks();
    expect(todaysCells(...all, WED0, weeks).map((c) => c.state)).toEqual(['done']);
    expect(todaysCells(...all, WED1, weeks)).toEqual([]);
    expect(oneOffs(...all, WED1, weeks).map((w) => w.id)).toEqual([b]);
  });

  it('new routines and single exercises go on the week they were added to', async () => {
    await addWeekB(WED0);
    const id = await newRoutine('s1', [1], 'B');
    expect(await db.routines.get(id)).toMatchObject({ daysB: [1] });
    expect((await db.routines.get(id))?.days).toBeUndefined();

    const curl = { id: 'e1', name: 'Curl', measure: 'weight_reps' as const, links: [] };
    const one = await newSingleRoutine(curl, 's1', [1], 'A');
    expect(await newSingleRoutine(curl, 's1', [3], 'B')).toBe(one);
    expect(await db.routines.get(one)).toMatchObject({ days: [1], daysB: [3] });
    // Off its last day in A it is still on B; off that too, it goes.
    await takeOffDay((await db.routines.get(one))!, 1, 'A');
    expect((await db.routines.get(one))?.daysB).toEqual([3]);
    await takeOffDay((await db.routines.get(one))!, 3, 'B');
    expect(await db.routines.get(one)).toBeUndefined();
  });

  it('removing Week B keeps Week A, the routines and the log', async () => {
    await addWeekB(WED0);
    const curl = { id: 'e1', name: 'Curl', measure: 'weight_reps' as const, links: [] };
    const onlyB = await newSingleRoutine(curl, 's1', [3], 'B');
    await startWorkout({ spaceId: 's1', routine: press, date: WED0 });
    await removeWeekB();
    expect(await getWeeks()).toBeUndefined();
    expect(await db.routines.get(onlyB)).toBeUndefined();
    expect(await db.routines.toArray()).toEqual([press, spare]);
    expect(await db.workouts.count()).toBe(1);
  });

  it('a programme week used as the schedule goes on both weeks', async () => {
    const p = { id: 'p', spaceId: 's1', name: 'P', startDate: M0, dated: false, weeks: 1, active: true, slots: [{ week: 1, day: 5, title: 'x', routineId: 'press' }] };
    await applyWeekSchedule(p, 1);
    expect((await db.routines.get('press'))?.daysB).toBeUndefined();
    await addWeekB(WED0);
    await applyWeekSchedule(p, 1);
    expect(await db.routines.get('press')).toMatchObject({ days: [5], daysB: [5] });
  });
});
