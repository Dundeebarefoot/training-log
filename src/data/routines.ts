import type { ActivityKey } from '../lib/activities';

/**
 * Classic routines that come with the app. Like the exercises, they are part of the package: "Add"
 * puts a copy in one of your spaces, which is then yours to change.
 *
 * They are plain descriptions of long-standing ways to train, in the app's own words. Keep the
 * names general: no branded programme names. `exercise` is a name from `src/data/exercises.ts`.
 */
export interface ClassicItem {
  exercise: string;
  sets: number;
  reps?: string;
  /** Rest between sets, in seconds. */
  rest?: number;
}

export interface Classic {
  key: string;
  name: string;
  /** What you need and how often, in a few words. */
  sub: string;
  /** How to use it, in a sentence or two. It goes with each routine as its description. */
  how: string;
  activity: ActivityKey;
  sessions: { name: string; items: ClassicItem[] }[];
}

/** An exercise with its sets, reps and rest in seconds. */
const x = (exercise: string, sets: number, reps: string, rest?: number): ClassicItem => ({ exercise, sets, reps, rest });

export const CLASSICS: Classic[] = [
  {
    key: 'beginner-barbell',
    name: 'Beginner barbell',
    sub: 'Barbell · 3 days a week',
    how: 'Take A and B in turn, with a day off between. Start light and add a little weight each time you get every rep.',
    activity: 'strength',
    sessions: [
      { name: 'Barbell A', items: [x('Back squat', 3, '5', 180), x('Bench press', 3, '5', 180), x('Deadlift', 1, '5')] },
      { name: 'Barbell B', items: [x('Back squat', 3, '5', 180), x('Overhead press', 3, '5', 180), x('Barbell row', 3, '5', 180)] },
    ],
  },
  {
    key: 'five-by-five',
    name: 'Five by five',
    sub: 'Barbell · 3 days a week',
    how: 'Take A and B in turn, with a day off between. Keep the same weight for all five sets, and add a little next time.',
    activity: 'strength',
    sessions: [
      { name: '5 × 5 A', items: [x('Back squat', 5, '5', 180), x('Bench press', 5, '5', 180), x('Barbell row', 5, '5', 180)] },
      { name: '5 × 5 B', items: [x('Back squat', 5, '5', 180), x('Overhead press', 5, '5', 180), x('Deadlift', 1, '5')] },
    ],
  },
  {
    key: 'upper-lower',
    name: 'Upper and lower',
    sub: 'Full gym · 4 days a week',
    how: 'Each session twice a week. Add weight once you reach the top of the reps in every set.',
    activity: 'strength',
    sessions: [
      {
        name: 'Upper',
        items: [x('Bench press', 4, '6–8', 150), x('Barbell row', 4, '6–8', 150), x('Seated dumbbell shoulder press', 3, '8–12', 90), x('Lat pulldown', 3, '8–12', 90), x('Dumbbell curl', 3, '10–15', 60), x('Triceps pushdown', 3, '10–15', 60)],
      },
      {
        name: 'Lower',
        items: [x('Back squat', 4, '6–8', 180), x('Romanian deadlift', 3, '8–10', 150), x('Leg press', 3, '10–12', 120), x('Seated leg curl', 3, '10–15', 90), x('Standing calf raise machine', 4, '10–15', 60)],
      },
    ],
  },
  {
    key: 'push-pull-legs',
    name: 'Push, pull, legs',
    sub: 'Full gym · 3 or 6 days a week',
    how: 'One round a week, or two if you recover well. Add weight once you reach the top of the reps in every set.',
    activity: 'strength',
    sessions: [
      {
        name: 'Push',
        items: [x('Bench press', 4, '6–8', 150), x('Overhead press', 3, '8–10', 120), x('Incline dumbbell press', 3, '8–12', 90), x('Dumbbell lateral raise', 3, '12–15', 60), x('Triceps pushdown', 3, '10–15', 60)],
      },
      {
        name: 'Pull',
        items: [x('Pull-up', 4, '5–10', 150), x('Barbell row', 3, '8–10', 120), x('Seated cable row', 3, '10–12', 90), x('Face pull', 3, '12–15', 60), x('Dumbbell curl', 3, '10–12', 60)],
      },
      {
        name: 'Legs',
        items: [x('Back squat', 4, '6–8', 180), x('Romanian deadlift', 3, '8–10', 150), x('Leg extension', 3, '10–15', 90), x('Seated leg curl', 3, '10–15', 90), x('Standing calf raise machine', 4, '10–15', 60)],
      },
    ],
  },
  {
    key: 'machines',
    name: 'Machines, whole body',
    sub: 'Gym machines · 2 or 3 days a week',
    how: 'A simple way into the gym. Stop each set with a rep or two left in you.',
    activity: 'strength',
    sessions: [
      {
        name: 'Machines',
        items: [x('Leg press', 3, '10–12', 90), x('Machine chest press', 3, '10–12', 90), x('Lat pulldown', 3, '10–12', 90), x('Seated leg curl', 3, '10–12', 90), x('Machine shoulder press', 3, '10–12', 90), x('Seated cable row', 3, '10–12', 90)],
      },
    ],
  },
  {
    key: 'dumbbells',
    name: 'Dumbbells, whole body',
    sub: 'Dumbbells and a bench · 3 days a week',
    how: 'Take A and B in turn. Move to heavier dumbbells once you reach the top of the reps in every set.',
    activity: 'strength',
    sessions: [
      {
        name: 'Dumbbells A',
        items: [x('Dumbbell goblet squat', 3, '8–12', 90), x('Dumbbell bench press', 3, '8–12', 90), x('Dumbbell row', 3, '8–12', 60), x('Dumbbell lateral raise', 3, '12–15', 60), x('Dumbbell curl', 2, '10–15', 60)],
      },
      {
        name: 'Dumbbells B',
        items: [x('Dumbbell Romanian deadlift', 3, '8–12', 90), x('Dumbbell shoulder press', 3, '8–12', 90), x('Dumbbell reverse lunge', 3, '8–12', 60), x('Dumbbell pullover', 3, '10–12', 60), x('Dumbbell overhead triceps extension', 2, '10–15', 60)],
      },
    ],
  },
  {
    key: 'swings-and-get-ups',
    name: 'Swings and get-ups',
    sub: 'One kettlebell · most days',
    how: 'Ten sets of ten swings, then five get-ups on each side, slowly. Rest until you could talk easily.',
    activity: 'kettlebell',
    sessions: [{ name: 'Swings and get-ups', items: [x('Kettlebell swing', 10, '10', 45), x('Turkish get-up', 5, '1', 60)] }],
  },
  {
    key: 'kettlebell-strength',
    name: 'Kettlebell, whole body',
    sub: 'One kettlebell · 3 days a week',
    how: 'Take A and B in turn. When it gets easy, add a set before you add weight.',
    activity: 'kettlebell',
    sessions: [
      {
        name: 'Kettlebell A',
        items: [x('Kettlebell clean and press', 4, '5', 90), x('Goblet squat', 4, '8', 90), x('Kettlebell swing', 5, '15', 60), x('Suitcase carry', 3, '30 m', 60)],
      },
      {
        name: 'Kettlebell B',
        items: [x('Kettlebell row', 4, '8', 60), x('Single-leg kettlebell deadlift', 3, '8', 60), x('Kettlebell push press', 3, '6', 90), x('Kettlebell windmill', 3, '5', 60)],
      },
    ],
  },
  {
    key: 'body-weight',
    name: 'Body weight basics',
    sub: 'A pull-up bar · 3 days a week',
    how: 'Swap any of these for an easier or harder kind. Add reps first, then a harder kind.',
    activity: 'bodyweight',
    sessions: [
      {
        name: 'Body weight basics',
        items: [x('Pull-up', 3, '3–8', 120), x('Push-up', 3, '8–20', 90), x('Bodyweight squat', 3, '15–25', 60), x('Bodyweight reverse lunge', 3, '10', 60), x('Glute bridge', 3, '15', 60), x('Plank', 3, '30–60 s', 60)],
      },
    ],
  },
  {
    key: 'core',
    name: 'Core in ten minutes',
    sub: 'No kit · any day',
    how: 'Slow and steady, with short rests.',
    activity: 'core',
    sessions: [{ name: 'Core', items: [x('Dead bug', 3, '10', 30), x('Side plank', 3, '30 s', 30), x('Bird dog', 3, '8', 30), x('Hollow hold', 3, '20 s', 30)] }],
  },
  {
    key: 'stretch',
    name: 'Whole-body stretch',
    sub: 'No kit · any day',
    how: 'Ease into each one and breathe; it should never hurt.',
    activity: 'mobility',
    sessions: [
      {
        name: 'Whole-body stretch',
        items: [x('Cat-cow', 1, '10'), x('Open book', 1, '8'), x('Kneeling hip flexor stretch', 2, '30 s'), x('Figure-four stretch', 2, '30 s'), x('Standing hamstring stretch', 2, '30 s'), x('Deep squat hold', 2, '30 s'), x('Doorway chest stretch', 2, '30 s')],
      },
    ],
  },
];
