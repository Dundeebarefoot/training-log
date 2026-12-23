import Dexie, { type Table } from 'dexie';
import { TABLES, type AppDB, type Exercise, type Routine, type SetEntry, type Space, type TableName, type Workout } from './schema';
import { guessCategory } from '../lib/categories';
import { guessActivity, guessSpaceIcon } from '../lib/activities';
import { sidesOf } from '../lib/logging';
import { savesAs } from '../lib/method';

// Written inside every backup file. Still the app's old name, so that backups
// made before it became Hoick can be restored. Don't change it.
export const BACKUP_APP = 'training-log';
/** 2 added timers, passes and tracks. Older files simply lack them. */
export const BACKUP_VERSION = 2;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  data: Record<TableName, unknown[]>;
}

export async function exportBackup(db: AppDB): Promise<Backup> {
  const data = {} as Record<TableName, unknown[]>;
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}

/** What each section is called on screen. */
export const SECTION_NAMES: Record<TableName, string> = {
  spaces: 'spaces',
  exercises: 'exercises',
  routines: 'routines',
  programmes: 'programmes',
  workouts: 'sessions',
  sets: 'sets',
  notes: 'notes',
  settings: 'settings',
  timers: 'timers',
  passes: 'passes',
  tracks: 'routes',
};

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** A session's or routine's list of exercises: there, and each one saying which exercise it is. */
const itemsAreSound = (v: unknown): boolean => Array.isArray(v) && v.every((i) => isObject(i) && isText(i.id) && isText(i.exerciseId));
/** A list the app can do without: fine when missing, damaged when it is something else. */
const listOrNone = (v: unknown): boolean => v === undefined || Array.isArray(v);

/** Whether one row of a section has what the app needs to read it. */
function rowIsSound(t: TableName, row: unknown): boolean {
  if (!isObject(row)) return false;
  if (t === 'settings') return isText(row.key);
  if (!isText(row.id)) return false;
  if (t === 'exercises') return isText(row.name) && isText(row.measure) && listOrNone(row.links) && listOrNone(row.parts);
  if (t === 'routines') return isText(row.name) && isText(row.spaceId) && itemsAreSound(row.items);
  if (t === 'programmes') return isText(row.name) && Array.isArray(row.slots) && row.slots.every(isObject);
  if (t === 'workouts') return isText(row.date) && isText(row.status) && isText(row.spaceId) && itemsAreSound(row.items) && listOrNone(row.checked);
  if (t === 'sets') return isText(row.workoutId) && isText(row.exerciseId) && typeof row.setNo === 'number';
  if (t === 'timers') return isText(row.name) && isObject(row.spec);
  if (t === 'tracks') return isText(row.workoutId) && Array.isArray(row.segments) && row.segments.every(Array.isArray);
  return true;
}

/** Check a parsed file is a backup this app can read, row by row. Throws a plain message if not. */
export function validateBackup(raw: unknown): Backup {
  if (!raw || typeof raw !== 'object') throw new Error('That file is not a backup.');
  const b = raw as Partial<Backup>;
  if (b.app !== BACKUP_APP) throw new Error('That file is not a Hoick backup.');
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION) {
    throw new Error('That backup was made by a newer version of the app.');
  }
  if (!b.data || typeof b.data !== 'object') throw new Error('The backup has no data in it.');
  for (const t of TABLES) {
    const rows = (b.data as Record<string, unknown>)[t];
    if (rows === undefined) continue;
    if (!Array.isArray(rows) || !rows.every((r) => rowIsSound(t, r))) {
      throw new Error(`The backup's ${SECTION_NAMES[t]} are damaged.`);
    }
  }
  return b as Backup;
}

export type ImportMode = 'replace' | 'merge';

/** What a restore will do to each section. */
export interface RestorePlan {
  /** Emptied, then filled from the file. */
  replace: TableName[];
  /** Rows from the file added, or written over rows with the same id. */
  merge: TableName[];
  /** Left exactly as they are. */
  keep: TableName[];
  /** How many rows are written to each section that is written. */
  counts: Partial<Record<TableName, number>>;
  /** The rows to write, for each section that is written. */
  rows: Partial<Record<TableName, unknown[]>>;
  /** Sessions in the file left out of a merge, because this device's copy does not fit with it. */
  left: number;
}

/** What is on the device now, as far as a restore needs to know. */
export interface Current {
  workouts: Pick<Workout, 'id' | 'items'>[];
  sets: SetEntry[];
}

export const currentFor = async (db: AppDB): Promise<Current> => ({ workouts: await db.workouts.toArray(), sets: await db.sets.toArray() });

/**
 * The sessions a merge would muddle. A set belongs to a place in its session's list, so if an
 * exercise was swapped, removed or logged another way since the backup, putting the old session
 * back would leave sets sitting under the wrong exercise. A session is muddled when, afterwards,
 * one of its sets (here or in the file) would not fit the exercise in its place.
 */
function muddledSessions(backup: Backup, current: Current): Set<string> {
  const here = new Map(current.workouts.map((w) => [w.id, w]));
  const inFile = new Map(((backup.data.workouts ?? []) as Workout[]).map((w) => [w.id, w]));
  const muddled = new Set<string>();
  // Logged the same way: set by set, by the round, one total…, and with the same sides.
  for (const [id, w] of inFile) {
    const mine = here.get(id);
    const hasSets = new Set(current.sets.filter((s) => mine && s.workoutId === id).map((s) => s.itemId));
    for (const i of mine?.items ?? []) {
      if (!hasSets.has(i.id)) continue;
      const other = w.items.find((x) => x.id === i.id);
      if (!other || other.exerciseId !== i.exerciseId || savesAs(other) !== savesAs(i) || sidesOf(other).length !== sidesOf(i).length) muddled.add(id);
    }
  }
  // A file of sets with no sessions: each set must fit the session that is here.
  for (const s of (backup.data.sets ?? []) as SetEntry[]) {
    const mine = inFile.has(s.workoutId) ? undefined : here.get(s.workoutId);
    if (!mine || !s.itemId) continue;
    if (mine.items.find((i) => i.id === s.itemId)?.exerciseId !== s.exerciseId) muddled.add(s.workoutId);
  }
  return muddled;
}

/**
 * Work out what a restore will do, before anything is written.
 *
 * replace: a section in the file is replaced, and one not in the file is kept (so an old backup
 * from before timers existed leaves your timers alone). Sets and routes belong to sessions, so
 * they are replaced whenever sessions are, even when the file has none of them.
 * merge: each section in the file is added in by id; the rest is kept. A session that no longer
 * fits with the one on this device (see `muddledSessions`) stays exactly as it is here.
 *
 * A file whose sets point at sessions that will not exist afterwards is refused. Routes cut off
 * from their session (an old bug left some behind) are left out quietly, as the cleanup does.
 */
export function restorePlan(backup: Backup, mode: ImportMode, current: Current): RestorePlan {
  const inFile = (t: TableName) => backup.data[t] !== undefined;
  const sessionsReplaced = mode === 'replace' && inFile('workouts');
  const written = TABLES.filter((t) => inFile(t) || (sessionsReplaced && (t === 'sets' || t === 'tracks')));

  // The sessions there will be once the restore is done.
  const sessions = new Set(((backup.data.workouts ?? []) as { id: string }[]).map((w) => w.id));
  if (!sessionsReplaced) for (const w of current.workouts) sessions.add(w.id);

  const rows: RestorePlan['rows'] = {};
  for (const t of written) rows[t] = backup.data[t] ?? [];
  if (((rows.sets ?? []) as { workoutId: string }[]).some((s) => !sessions.has(s.workoutId))) {
    throw new Error("The backup's sets are damaged.");
  }
  if (rows.tracks) rows.tracks = (rows.tracks as { workoutId: string }[]).filter((r) => sessions.has(r.workoutId));

  const muddled = mode === 'merge' ? muddledSessions(backup, current) : new Set<string>();
  if (muddled.size) {
    if (rows.workouts) rows.workouts = (rows.workouts as Workout[]).filter((w) => !muddled.has(w.id));
    if (rows.sets) rows.sets = (rows.sets as SetEntry[]).filter((s) => !muddled.has(s.workoutId));
  }

  const counts: RestorePlan['counts'] = {};
  for (const t of written) counts[t] = rows[t]?.length ?? 0;
  return {
    replace: mode === 'replace' ? written : [],
    merge: mode === 'merge' ? written : [],
    keep: TABLES.filter((t) => !written.includes(t)),
    counts,
    rows,
    left: muddled.size,
  };
}

/**
 * The plan in short lines for the confirm sheet, such as "Replaces: sessions (12), routes (3)."
 * Given how many rows each section holds now, a section that is empty both here and in the file
 * is left out, to keep the lines short.
 */
export function describePlan(plan: RestorePlan, here: Partial<Record<TableName, number>> = {}): string {
  const counted = (ts: TableName[]) =>
    ts
      .filter((t) => plan.counts[t] || here[t] !== 0)
      .map((t) => `${SECTION_NAMES[t]} (${plan.counts[t] ?? 0})`)
      .join(', ');
  return [
    plan.replace.length ? `Replaces: ${counted(plan.replace)}.` : '',
    plan.merge.length ? `Adds or updates: ${counted(plan.merge)}.` : '',
    plan.left ? `Leaves as here: ${plan.left} session${plan.left === 1 ? '' : 's'} with different exercises or sets.` : '',
    plan.keep.length ? `Keeps: ${plan.keep.map((t) => SECTION_NAMES[t]).join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/* ── Restore point ────────────────────────────────────────────
 * A copy of everything as it was just before the last restore, so a bad restore can be undone.
 * It lives in its own small database on this device: it never syncs, and the main database's
 * shape (schema.ts) does not change. One row; a new restore writes over it.
 */

interface RestorePoint {
  id: 'last';
  savedAt: string;
  backup: Backup;
}

class RestorePointDB extends Dexie {
  points!: Table<RestorePoint, string>;
  constructor() {
    super('training-log-restore-point');
    this.version(1).stores({ points: 'id' });
  }
}

export const restorePointDb = new RestorePointDB();

/** When the restore point was saved, or undefined when there is none. */
export async function restorePointSavedAt(): Promise<string | undefined> {
  return (await restorePointDb.points.get('last'))?.savedAt;
}

/** Write a plan into the database, then fill in what older files lack. */
async function applyPlan(db: AppDB, plan: RestorePlan): Promise<void> {
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of plan.replace) await db.table(t).clear();
    for (const t of [...plan.replace, ...plan.merge]) {
      const rows = plan.rows[t] ?? [];
      if (rows.length) await db.table(t).bulkPut(rows);
    }
    // Older files have no sections for the exercise list.
    await db.exercises
      .filter((e) => !e.category)
      .modify((e: Exercise) => {
        e.category = guessCategory(e.name, e.equipment);
      });
    // The screens read an exercise's links without asking whether there are any.
    await db.exercises
      .filter((e) => !e.links)
      .modify((e: Exercise) => {
        e.links = [];
      });
    // …nor icons for spaces or activities for routines.
    await db.spaces
      .filter((s) => !s.icon)
      .modify((s: Space) => {
        s.icon = guessSpaceIcon(s.name);
      });
    const spaceName = new Map((await db.spaces.toArray()).map((s) => [s.id, s.name]));
    await db.routines
      .filter((r) => !r.activity)
      .modify((r: Routine) => {
        r.activity = guessActivity(r.name, spaceName.get(r.spaceId));
      });
  });
}

/**
 * Restore a backup (see `restorePlan` for what each mode does). The whole file is checked first,
 * so a damaged one writes nothing. Then a copy of what is there now is saved as the restore point,
 * for `undoRestore`. Gives back the number of rows written.
 */
export async function importBackup(db: AppDB, raw: unknown, mode: ImportMode = 'replace'): Promise<number> {
  const backup = validateBackup(raw);
  const plan = restorePlan(backup, mode, await currentFor(db));
  await restorePointDb.points.put({ id: 'last', savedAt: new Date().toISOString(), backup: await exportBackup(db) });
  await applyPlan(db, plan);
  return Object.values(plan.counts).reduce((n, c) => n + (c ?? 0), 0);
}

/** Put everything back as it was before the last restore, then forget the restore point. */
export async function undoRestore(db: AppDB): Promise<boolean> {
  const point = await restorePointDb.points.get('last');
  if (!point) return false;
  const saved = point.backup.data;
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      await db.table(t).clear();
      const rows = saved[t] ?? [];
      if (rows.length) await db.table(t).bulkPut(rows);
    }
  });
  await restorePointDb.points.delete('last');
  return true;
}

export function backupFilename(date: string): string {
  return `hoick-backup-${date}.json`;
}
