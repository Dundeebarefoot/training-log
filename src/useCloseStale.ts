import { useEffect } from 'react';
import { db } from './db/schema';
import { closeStaleWorkouts } from './lib/close';
import { isoDate } from './lib/dates';
import { runningWorkoutId } from './screens/MethodRun';
import { recordingWorkoutId } from './trackContext';
import { useToday } from './useToday';

/**
 * Close sessions left open from an earlier day: when the app starts, whenever it comes back into
 * view, and at local midnight (when `useToday` moves on).
 */
export function useCloseStale(): void {
  const today = useToday();
  useEffect(() => {
    // A route still being recorded, or an EMOM, Intervals or AMRAP under way (or waiting for its
    // total), keeps its session open, even across midnight.
    const run = () => {
      const keep = [recordingWorkoutId(), runningWorkoutId()].filter((id) => id !== undefined);
      void closeStaleWorkouts(db, isoDate(), { keep }).catch(() => {});
    };
    run();
    const wake = () => document.visibilityState === 'visible' && run();
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, [today]);
}
