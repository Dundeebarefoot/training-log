import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { addClassic, ownExercise } from './actions';
import { CLASSICS } from './data/routines';
import { db } from './db/schema';
import { BUILT_IN, builtInFor } from './lib/library';

const swing = builtInFor({ name: 'Kettlebell swing' })!;

beforeEach(async () => {
  await Promise.all([db.exercises.clear(), db.routines.clear(), db.spaces.clear()]);
});

describe('using a built-in exercise', () => {
  it('saves nothing until one is used, then one copy however often it is used', async () => {
    expect(await db.exercises.count()).toBe(0);
    const [a, b] = await Promise.all([ownExercise(swing), ownExercise(swing)]);
    expect(a.id).toBe(b.id);
    expect(a.id).not.toBe(swing.id);
    expect(await db.exercises.toArray()).toEqual([expect.objectContaining({ name: 'Kettlebell swing', libraryId: 'kettlebell-swing', needs: ['kettlebell'] })]);
  });

  it('uses the one you already have, under your name for it', async () => {
    await db.exercises.add({ id: 'mine', name: 'Two-hand swings', measure: 'reps', links: [] });
    expect((await ownExercise(swing)).id).toBe('mine');
    expect(await db.exercises.count()).toBe(1);
  });
});

describe('classic routines', () => {
  it('use only exercises that come with the app, by their own names', () => {
    const known = new Set(BUILT_IN.map((e) => e.name));
    expect(CLASSICS.flatMap((c) => c.sessions.flatMap((s) => s.items.map((i) => i.exercise))).filter((n) => !known.has(n))).toEqual([]);
  });

  it('are added as copies, sharing exercises, in a new Home when there is no space', async () => {
    const classic = CLASSICS.find((c) => c.key === 'beginner-barbell')!;
    const { spaceId, routineIds } = await addClassic(classic);
    expect((await db.spaces.get(spaceId))?.name).toBe('Home');
    const [a, b] = await db.routines.bulkGet(routineIds);
    expect([a?.name, b?.name]).toEqual(['Barbell A', 'Barbell B']);
    expect(a!.days).toBeUndefined();
    expect(a!.items[0].exerciseId).toBe(b!.items[0].exerciseId); // The squat is one exercise in both.
    expect(await db.exercises.count()).toBe(5);
    await addClassic(classic, spaceId);
    expect(await db.exercises.count()).toBe(5);
    expect(await db.routines.count()).toBe(4);
  });
});
