import type { Routine, RoutineItem, Workout } from '../db/schema';
import { scheduleWeek, type CellState, type WeekCell } from '../db/queries';
import { isoDate, weekDates, weekStart, weekdayIndex } from './dates';
import { targetLine } from './prescription';
import type { WeekStart } from './weeks';

/** One routine's dot on the week strip. Solid when `done`, a ring when not. */
export interface StripDot {
  routineId: string;
  /** The routine's space, so the screen can colour the dot. */
  spaceId: string;
  state: CellState;
  done: boolean;
}

/** One day on the week strip at the top of Today. */
export interface StripDay {
  date: string;
  /** 0 = Monday … 6 = Sunday. */
  day: number;
  /** One per routine scheduled that day, in the Week page's order. Empty on a rest day. */
  dots: StripDot[];
}

/**
 * The seven days of the week starting `monday`, each with a dot per scheduled routine. It is the
 * Week page in miniature (built on `scheduleWeek`), so a solid dot here means a tick there.
 */
export function weekStrip(routines: Routine[], workouts: Workout[], monday: string, weeks?: WeekStart[]): StripDay[] {
  const week = scheduleWeek(routines, workouts, monday, weeks);
  return weekDates(monday).map((date, day) => ({
    date,
    day,
    dots: (week[day] ?? []).map((c) => ({
      routineId: c.routine.id,
      spaceId: c.routine.spaceId,
      state: c.state,
      done: c.state === 'done',
    })),
  }));
}

/**
 * The routines scheduled for one day, each with its state (open, done, in progress, skipped).
 * It is that day's column of the Week page, so a tick here means exactly what a tick there means.
 */
export function todaysCells(routines: Routine[], workouts: Workout[], today: string, weeks?: WeekStart[]): WeekCell[] {
  return scheduleWeek(routines, workouts, weekStart(today), weeks)[weekdayIndex(today)] ?? [];
}

/**
 * Today's one-off sessions: anything started today (from a space, a programme, a run recording,
 * the "+" on Today) that is not the session behind one of this week's cards. In progress or
 * finished, oldest first; a skipped session is left out. They belong to today only, so they never
 * show on another day or in another week.
 */
export function oneOffs(routines: Routine[], workouts: Workout[], today: string, weeks?: WeekStart[]): Workout[] {
  const onCards = new Set(
    scheduleWeek(routines, workouts, weekStart(today), weeks)
      .flat()
      .flatMap((c) => (c.workout ? [c.workout.id] : [])),
  );
  return workouts
    .filter((w) => w.date === today && w.status !== 'skipped' && !onCards.has(w.id))
    .sort((a, b) => a.startedAt - b.startedAt);
}

/** Milliseconds from `now` until just after the next local midnight. */
export function msToMidnight(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return midnight.getTime() - now.getTime();
}

/** What `watchDay` needs from the browser, so a test can hand it stand-ins. */
export interface DayWatchEnv {
  now: () => Date;
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (id: unknown) => void;
  /** Whether the app is on screen. */
  visible: () => boolean;
  /** Listen for the app coming back on screen; gives back a function that stops listening. */
  onWake: (fn: () => void) => () => void;
}

/** The real browser. */
export const browserDayEnv = (): DayWatchEnv => ({
  now: () => new Date(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (id) => window.clearTimeout(id as number),
  visible: () => document.visibilityState === 'visible',
  onWake: (fn) => {
    document.addEventListener('visibilitychange', fn);
    window.addEventListener('focus', fn);
    return () => {
      document.removeEventListener('visibilitychange', fn);
      window.removeEventListener('focus', fn);
    };
  },
});

/**
 * Tell `onDay` the date whenever it may have changed: at local midnight, and when the app comes
 * back on screen (a phone asleep overnight may never fire the midnight timer). Gives back a
 * function that stops watching.
 */
export function watchDay(onDay: (iso: string) => void, env: DayWatchEnv = browserDayEnv()): () => void {
  let timer: unknown;
  const check = () => onDay(isoDate(env.now()));
  const arm = () => {
    env.clearTimeout(timer);
    timer = env.setTimeout(() => {
      check();
      arm();
    }, msToMidnight(env.now()));
  };
  const wake = () => {
    if (!env.visible()) return;
    check();
    arm();
  };
  arm();
  const stop = env.onWake(wake);
  return () => {
    env.clearTimeout(timer);
    stop();
  };
}

/**
 * Where a session's card on Today goes: straight to its exercise when it has exactly one (a single
 * exercise, a one-exercise routine), since a list of one is a wasted step; else to its list.
 * The owner's rule, 2 December 2026: only a routine with more than one exercise shows the list.
 */
export function sessionPath(w: Pick<Workout, 'id' | 'items'>): string {
  return w.items.length === 1 ? `/workout/${w.id}/exercise/${w.items[0].id}` : `/workout/${w.id}`;
}

/**
 * The one line on a Today post-it, under the name: what the session is, or where it stands.
 * In progress and skipped say so; otherwise a one-exercise session gives its target ("3 × 10")
 * ("3 × 10", or "5 km" for one set) and a longer one its size ("4 exercises").
 */
export function cardLine(items: RoutineItem[], state: CellState): string {
  if (state === 'resume') return 'In progress';
  if (state === 'skipped') return 'Skipped';
  if (items.length === 1) {
    const [only] = items;
    // One set of a distance or a time reads as just that: "5 km", not "1 × 5 km".
    if (only.sets === 1 && only.reps && !only.eachSide && !only.method) return only.reps;
    return targetLine(only) || '1 exercise';
  }
  return `${items.length} exercise${items.length === 1 ? '' : 's'}`;
}

/**
 * Which of Today's cards is taped on, as the next one to do: the session already going, else the
 * first not started. Done and skipped cards never are. Returns its index, or -1 for none.
 */
export function nextUpIndex(states: CellState[]): number {
  const going = states.indexOf('resume');
  return going >= 0 ? going : states.indexOf('open');
}
