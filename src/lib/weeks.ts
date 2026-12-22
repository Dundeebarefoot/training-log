// Week A and Week B: two weekly schedules that take turns, Monday by Monday
// (docs/plans/week-a-b.md). `Routine.days` is Week A's days and `Routine.daysB`
// Week B's. Which week is which is one setting; with no setting there is no
// Week B and every week is A, exactly as before this existed.

import type { Routine } from '../db/schema';
import { daysBetween, repeatLabel } from './dates';

export type WeekLetter = 'A' | 'B';

export const WEEK_LETTERS: WeekLetter[] = ['A', 'B'];

/** The settings key it is kept under. */
export const WEEKS_KEY = 'weekAB';

/**
 * Where the turns were set: "the week starting this Monday is A", and A and B alternate from
 * there. Switching a week by hand adds a new start rather than changing an old one, so weeks
 * already gone keep the letter they had. Oldest first.
 */
export interface WeekStart {
  monday: string;
  letter: WeekLetter;
}

export const otherWeek = (letter: WeekLetter): WeekLetter => (letter === 'A' ? 'B' : 'A');

/** The saved starts, or undefined when there is no Week B (or the setting is not readable). */
export function readWeeks(value: unknown): WeekStart[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const starts = value.filter(
    (s): s is WeekStart =>
      !!s && typeof s.monday === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.monday) && (s.letter === 'A' || s.letter === 'B'),
  );
  return starts.length ? starts.sort((a, b) => a.monday.localeCompare(b.monday)) : undefined;
}

/** Which week the one starting `monday` is. Weeks before Week B existed are A. */
export function letterOf(monday: string, weeks: WeekStart[] | undefined): WeekLetter {
  const start = weeks?.filter((s) => s.monday <= monday).pop();
  if (!start) return 'A';
  const apart = Math.round(daysBetween(start.monday, monday) / 7);
  return apart % 2 ? otherWeek(start.letter) : start.letter;
}

/** Make the week starting `monday` this letter, and alternate from there. Earlier weeks stay as they were. */
export function setLetter(weeks: WeekStart[] | undefined, monday: string, letter: WeekLetter): WeekStart[] {
  const earlier = (weeks ?? []).filter((s) => s.monday < monday);
  // Already that letter by its turn: no new start is needed.
  if (earlier.length && letterOf(monday, earlier) === letter) return earlier;
  return [...earlier, { monday, letter }];
}

/** The weekdays a routine is on in Week A or Week B. */
export const daysIn = (r: Pick<Routine, 'days' | 'daysB'>, letter: WeekLetter): number[] | undefined => letter === 'B' ? r.daysB : r.days;

/** The change to save on a routine to put it on these weekdays in Week A or Week B. */
export const daysChange = (letter: WeekLetter, days: number[] | undefined): Pick<Routine, 'days' | 'daysB'> =>
  letter === 'B' ? { daysB: days } : { days };

/** The weekdays a routine is on in the week starting `monday`. */
export const daysOn = (r: Pick<Routine, 'days' | 'daysB'>, monday: string, weeks: WeekStart[] | undefined): number[] | undefined =>
  daysIn(r, letterOf(monday, weeks));

/** How a routine's days read: "Mon, Wed" when both weeks are the same, else "A: Mon · B: Thu". */
export function weeksLabel(r: Pick<Routine, 'days' | 'daysB'>, weeks: WeekStart[] | undefined): string {
  const a = repeatLabel(r.days);
  if (!weeks) return a;
  const b = repeatLabel(r.daysB);
  if (a === b) return a;
  return [a && `A: ${a}`, b && `B: ${b}`].filter(Boolean).join(' · ');
}

/** A week's name: "Week A", or plain "Week" when there is no Week B. */
export const weekTitle = (monday: string, weeks: WeekStart[] | undefined): string =>
  weeks ? `Week ${letterOf(monday, weeks)}` : 'Week';
