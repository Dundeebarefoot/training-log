/**
 * What the large number on the exercise screen means in an EMOM or Intervals.
 *
 * For an exercise counted in rounds (a complex, say) each round of the clock is one round of the
 * exercise, so a second number would only be read as the length. The large − and + therefore set
 * how many rounds the clock runs, and each one saves 1 (the owner, 14 December 2026).
 *
 * For anything else the large number is the target for every round, and says so under it:
 * "reps each minute".
 */
import type { ExerciseMethod, Measure, RoutineItem } from '../db/schema';
import { asTimed, ROUNDS_MAX } from './method';

/** An EMOM or Intervals on a rounds-counted exercise: the large number is the clock's rounds. */
export const countsClockRounds = (measure: Measure, method: ExerciseMethod | undefined): boolean =>
  measure === 'rounds' && !!method && method.kind !== 'amrap';

/**
 * The exercise with a new number of EMOM or Intervals rounds, never below `least` (the last round
 * already logged) or above the most the format sheet allows. Anything else comes back unchanged.
 */
export function withClockRounds(item: RoutineItem, next: (rounds: number) => number, least = 1): RoutineItem {
  const m = item.method;
  if (!m || m.kind === 'amrap') return item;
  const rounds = Math.min(ROUNDS_MAX, Math.max(1, least, Math.round(next(m.rounds))));
  return asTimed(item, { ...m, rounds });
}

/** A round of the clock is a minute: an EMOM every 1:00. */
const byTheMinute = (method: ExerciseMethod): boolean => method.kind === 'emom' && method.every === 60;

/**
 * The words under a target that is done every round, so it cannot be read as the length:
 * "reps each minute" in an EMOM every 1:00, else "reps each round".
 */
export const eachRoundWord = (word: string, method: ExerciseMethod): string =>
  `${word} each ${byTheMinute(method) ? 'minute' : 'round'}`;

/** The words under the number when one round is being logged or corrected on its own. */
export const oneRoundWord = (word: string, method: ExerciseMethod): string =>
  `${word} ${byTheMinute(method) ? 'this minute' : 'this round'}`;
