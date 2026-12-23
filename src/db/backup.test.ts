import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppDB, type SetEntry, type Track, type Workout } from './schema';
import {
  currentFor,
  describePlan,
  exportBackup,
  importBackup,
  restorePlan,
  restorePointDb,
  restorePointSavedAt,
  undoRestore,
  validateBackup,
  type Backup,
} from './backup';

let n = 0;
const freshDb = () => new AppDB(`backup-test-${++n}`);

const workout = (id: string): Workout => ({
  id,
  date: '2026-11-23',
  startedAt: 0,
  spaceId: 's1',
  title: 'Strength',
  logStyle: 'sets',
  status: 'done',
  items: [],
});
const set = (id: string, workoutId: string): SetEntry => ({ id, workoutId, exerciseId: 'e1', date: '2026-11-23', setNo: 1, reps: 5 });
const route = (id: string, workoutId: string): Track => ({
  id,
  workoutId,
  date: '2026-11-23',
  activity: 'run',
  startedAt: 0,
  segments: [],
  metres: 3000,
  seconds: 900,
  source: 'gps',
});

/** A backup file holding only the sections given, as an older or partial file would. */
const file = (data: Partial<Backup['data']>): Backup => ({ app: 'training-log', version: 2, exportedAt: '2026-11-28T10:00:00Z', data } as Backup);

/** A device with two sessions, a set and a route. */
async function filled(): Promise<AppDB> {
  const db = freshDb();
  await db.spaces.add({ id: 's1', name: 'Home', color: '#000', icon: 'home', order: 0 });
  await db.workouts.bulkAdd([workout('w1'), workout('w2')]);
  await db.sets.add(set('x1', 'w1'));
  await db.tracks.add(route('t1', 'w2'));
  return db;
}

beforeEach(async () => {
  await restorePointDb.points.clear();
});

describe('what a restore replaces', () => {
  it('a notes-only file in replace mode keeps the sessions and routes', async () => {
    const db = await filled();
    await importBackup(db, file({ notes: [{ id: 'n1', kind: 'note', title: 'Hello', body: '', order: 0 }] }), 'replace');
    expect(await db.workouts.count()).toBe(2);
    expect(await db.sets.count()).toBe(1);
    expect(await db.tracks.count()).toBe(1);
    expect(await db.notes.count()).toBe(1);
  });

  it('a file with sessions replaces the sets and routes too, even when it has none', async () => {
    const db = await filled();
    await importBackup(db, file({ workouts: [workout('w9')] }), 'replace');
    expect((await db.workouts.toArray()).map((w) => w.id)).toEqual(['w9']);
    expect(await db.sets.count()).toBe(0);
    expect(await db.tracks.count()).toBe(0);
    // Spaces were not in the file, so they stay.
    expect(await db.spaces.count()).toBe(1);
  });

  it('says what it will do in short lines', () => {
    const plan = restorePlan(file({ workouts: [workout('w9')], tracks: [route('t9', 'w9')] }), 'replace', { workouts: [], sets: [] });
    expect(plan.replace).toEqual(['workouts', 'sets', 'tracks']);
    expect(describePlan(plan)).toBe(
      'Replaces: sessions (1), sets (0), routes (1).\nKeeps: spaces, exercises, routines, programmes, notes, settings, timers, passes.',
    );
    // A section empty both here and in the file is left out.
    expect(describePlan(plan, { workouts: 4, sets: 0, tracks: 0 }).split('\n')[0]).toBe('Replaces: sessions (1), routes (1).');
  });

  it('merge lets sets point at sessions already on the device', () => {
    const plan = restorePlan(file({ sets: [set('x2', 'w1')] }), 'merge', { workouts: [workout('w1')], sets: [] });
    expect(plan.merge).toEqual(['sets']);
    expect(plan.counts.sets).toBe(1);
  });

  it('leaves out routes cut off from their session', () => {
    const plan = restorePlan(file({ workouts: [workout('w1')], tracks: [route('t1', 'w1'), route('lost', 'gone')] }), 'replace', {
      workouts: [],
      sets: [],
    });
    expect((plan.rows.tracks as Track[]).map((t) => t.id)).toEqual(['t1']);
  });
});

describe('refusing a damaged file', () => {
  it('names the damaged section in plain words', () => {
    expect(() => validateBackup(file({ workouts: [{ id: 'w1', date: '2026-11-23' } as unknown as Workout] }))).toThrow(
      "The backup's sessions are damaged.",
    );
    expect(() => validateBackup(file({ tracks: [{ id: 't1', workoutId: 'w1' } as unknown as Track] }))).toThrow(
      "The backup's routes are damaged.",
    );
    expect(() => validateBackup(file({ settings: [{ value: 1 }] as never }))).toThrow("The backup's settings are damaged.");
    expect(() => validateBackup(file({ spaces: ['Home'] as never }))).toThrow("The backup's spaces are damaged.");
  });

  it('refuses sessions, routines and programmes whose lists are missing or broken', () => {
    const { items: _none, ...noItems } = workout('w1');
    const routine = { id: 'r1', name: 'R', spaceId: 's1', logStyle: 'sets', order: 0 };
    expect(() => validateBackup(file({ workouts: [noItems as Workout] }))).toThrow("The backup's sessions are damaged.");
    expect(() => validateBackup(file({ workouts: [{ ...workout('w1'), items: [{ id: 'i1' }] }] }))).toThrow("The backup's sessions are damaged.");
    expect(() => validateBackup(file({ routines: [routine] }))).toThrow("The backup's routines are damaged.");
    expect(() => validateBackup(file({ programmes: [{ id: 'p1', name: 'P' }] }))).toThrow("The backup's programmes are damaged.");
    expect(() => validateBackup(file({ exercises: [{ id: 'e1', name: 'E', measure: 'reps', links: 'x' }] }))).toThrow("The backup's exercises are damaged.");
  });

  it('fills in an exercise with no links rather than refusing it', async () => {
    const db = freshDb();
    await importBackup(db, file({ exercises: [{ id: 'e1', name: 'E', measure: 'reps' }] }), 'merge');
    expect((await db.exercises.get('e1'))?.links).toEqual([]);
  });

  it('refuses a damaged row, and writes nothing', async () => {
    const db = await filled();
    const before = await exportBackup(db);
    await expect(importBackup(db, file({ workouts: [workout('w9')], sets: [{ id: 'x', workoutId: 'w9' } as never] }))).rejects.toThrow(
      "The backup's sets are damaged.",
    );
    expect((await exportBackup(db)).data).toEqual(before.data);
    expect(await restorePointSavedAt()).toBeUndefined();
  });

  it('refuses sets that point at a session that will not exist, and writes nothing', async () => {
    const db = await filled();
    const before = await exportBackup(db);
    await expect(importBackup(db, file({ workouts: [workout('w9')], sets: [set('x9', 'w1')] }), 'replace')).rejects.toThrow(
      "The backup's sets are damaged.",
    );
    expect((await exportBackup(db)).data).toEqual(before.data);
  });
});

describe('merging a session changed since the backup', () => {
  const press = { id: 'i1', exerciseId: 'press', sets: 3 };
  const logged = (exerciseId: string, setNo: number, reps: number): SetEntry => ({ ...set(`w1:i1:${setNo}`, 'w1'), exerciseId, itemId: 'i1', setNo, reps });

  /** A device where `w1` is as given, and an older file where it was press with one set. */
  async function merge(items: Workout['items'], sets: SetEntry[]) {
    const db = freshDb();
    await db.workouts.bulkAdd([{ ...workout('w1'), items }]);
    await db.sets.bulkAdd(sets);
    const old = file({ workouts: [{ ...workout('w1'), items: [press] }, workout('w2')], sets: [logged('press', 1, 5)] });
    const plan = restorePlan(old, 'merge', await currentFor(db));
    await importBackup(db, old, 'merge');
    return { db, plan };
  }

  it('leaves a session as it is here when an exercise was swapped, and still adds the others', async () => {
    const items = [{ ...press, exerciseId: 'row' }];
    const sets = [logged('row', 1, 8), logged('row', 2, 8)];
    const { db, plan } = await merge(items, sets);
    expect((await db.workouts.get('w1'))?.items).toEqual(items);
    expect(await db.sets.toArray()).toEqual(sets);
    expect(await db.workouts.get('w2')).toBeDefined();
    expect(describePlan(plan)).toContain('Leaves as here: 1 session with different exercises or sets.');
  });

  it('does the same when an exercise with sets was added, or its sides changed', async () => {
    const added = { id: 'i2', exerciseId: 'squat' };
    const a = await merge([press, added], [{ ...logged('squat', 1, 8), id: 'w1:i2:1', itemId: 'i2' }]);
    expect((await a.db.workouts.get('w1'))?.items).toHaveLength(2);
    const sided = [{ ...press, eachSide: true }];
    const b = await merge(sided, [{ ...logged('press', 1, 8), id: 'w1:i1:1:L', side: 'L' }]);
    expect((await b.db.workouts.get('w1'))?.items).toEqual(sided);
    expect(await b.db.sets.count()).toBe(1);
  });

  it('merges a session that still fits', async () => {
    const { db, plan } = await merge([press], [logged('press', 2, 8)]);
    expect(plan.left).toBe(0);
    expect((await db.sets.toArray()).map((s) => [s.setNo, s.reps])).toEqual([[1, 5], [2, 8]]);
  });

  it('leaves out sets from a file with no sessions when they do not fit the one here', () => {
    const plan = restorePlan(file({ sets: [logged('press', 1, 5)] }), 'merge', { workouts: [{ id: 'w1', items: [{ ...press, exerciseId: 'row' }] }], sets: [] });
    expect(plan.rows.sets).toEqual([]);
  });
});

describe('undoing a restore', () => {
  it('brings back the exact earlier data, then forgets the restore point', async () => {
    const db = await filled();
    await db.settings.put({ key: 'distanceUnit', value: 'mi' });
    const before = await exportBackup(db);

    await importBackup(db, file({ workouts: [workout('w9')], settings: [] }), 'replace');
    expect(await db.workouts.count()).toBe(1);
    expect(await restorePointSavedAt()).toBeDefined();

    expect(await undoRestore(db)).toBe(true);
    expect((await exportBackup(db)).data).toEqual(before.data);
    expect(await restorePointSavedAt()).toBeUndefined();
    // Nothing left to undo.
    expect(await undoRestore(db)).toBe(false);
  });

  it('a new restore writes over the restore point', async () => {
    const db = await filled();
    await importBackup(db, file({ notes: [] }), 'replace');
    await db.workouts.add(workout('w3'));
    await importBackup(db, file({ notes: [] }), 'replace');
    await undoRestore(db);
    // Back to just before the second restore, with w3 in it.
    expect((await db.workouts.toArray()).map((w) => w.id).sort()).toEqual(['w1', 'w2', 'w3']);
  });
});
