import { describe, expect, it } from 'vitest';
import type { Exercise } from '../db/schema';
import { EQUIPMENT } from './equipment';
import { MUSCLE_KEYS } from './muscles';
import { SECTIONS } from '../data/exercises';
import { SUGGESTED_VIDEOS } from '../data/videos';
import { BUILT_IN, builtInFor, findExercises, isBuiltIn, nameKey, NO_FILTER, wholeLibrary, worksOf } from './library';

const own = (name: string, more: Partial<Exercise> = {}): Exercise => ({ id: name, name, measure: 'weight_reps', links: [], ...more });
const names = (list: Exercise[]) => list.map((e) => e.name);

describe('the built-in list', () => {
  it('has every line in order: a name, known body parts and known notes', () => {
    const kit = EQUIPMENT.map((e) => `+${e.key}`) as string[];
    const bad = SECTIONS.flatMap((s) => s.list.split('\n').filter((l) => l.trim())).filter((line) => {
      const [name, main, also = '', notes = '', , extra] = line.split('|').map((x) => x.trim());
      const parts = [...(main ?? '').split(','), ...also.split(',')].map((x) => x.trim()).filter(Boolean);
      return (
        !name ||
        !main ||
        extra !== undefined ||
        new Set(parts).size !== parts.length ||
        parts.some((p) => !(MUSCLE_KEYS as string[]).includes(p)) ||
        notes.split(' ').some((n) => n && !['1', 'reps', 'time', 'dist', 'bw', ...kit].includes(n))
      );
    });
    expect(bad).toEqual([]);
  });

  it('names nothing twice, not even by its other names', () => {
    const seen = new Map<string, string>();
    const twice: string[] = [];
    for (const e of BUILT_IN)
      for (const k of new Set([e.name, ...e.otherNames].map(nameKey))) {
        if (seen.has(k)) twice.push(`${k}: ${seen.get(k)} / ${e.name}`);
        seen.set(k, e.name);
      }
    expect(twice).toEqual([]);
  });

  it('has something for every body part and every piece of kit', () => {
    for (const m of MUSCLE_KEYS) expect(BUILT_IN.filter((e) => e.muscles.includes(m)).length, m).toBeGreaterThan(3);
    for (const { key } of EQUIPMENT) expect(BUILT_IN.some((e) => e.needs.includes(key)), key).toBe(true);
  });

  it('knows the exercises that have a suggested video', () => {
    // A complex is made up of others, and is not one of the built-in exercises.
    expect(Object.keys(SUGGESTED_VIDEOS).filter((name) => !builtInFor({ name }))).toEqual(['Armor Building Complex']);
  });
});

describe('your own exercises beside the built-in ones', () => {
  it('shows one row for an exercise you already have, whatever you call it', () => {
    const list = wholeLibrary([own('KB row'), own('Pull-ups'), own('Something of my own')]);
    expect(names(list)).not.toContain('Kettlebell row');
    expect(names(list)).not.toContain('Pull-up');
    expect(list).toHaveLength(BUILT_IN.length + 1);
  });

  it('still knows a copy after it is renamed', () => {
    const list = wholeLibrary([own('My favourite', { libraryId: 'goblet-squat' })]);
    expect(names(list)).not.toContain('Goblet squat');
    expect(worksOf(own('My favourite', { libraryId: 'goblet-squat' })).main).toEqual(['quads', 'glutes']);
  });

  it('works out body parts: chosen, else the twin, else a guess', () => {
    expect(worksOf(own('Pull-ups', { muscles: ['biceps'] }))).toEqual({ main: ['biceps'], also: [] });
    expect(worksOf(own('Pull-ups')).main).toEqual(['lats']);
    expect(worksOf(own('Odd shrug thing')).main).toEqual(['traps']);
    expect(worksOf(own('Mystery'))).toEqual({ main: [], also: [] });
  });
});

describe('finding an exercise', () => {
  it('fits both kinds of choice: traps, with only kettlebells', () => {
    const { main, also } = findExercises(BUILT_IN, '', { ...NO_FILTER, kit: ['kettlebell'], muscles: ['traps'] });
    expect(names(main)).toContain('Kettlebell shrug');
    expect(names(also)).toContain('Kettlebell swing');
    for (const e of [...main, ...also]) expect(e.needs).toEqual(['kettlebell']);
  });

  it('leaves out what needs other kit as well, until that is picked too', () => {
    const find = (kit: ('kettlebell' | 'bench' | 'none')[]) => names(findExercises(BUILT_IN, '', { ...NO_FILTER, kit }).main);
    expect(find(['kettlebell'])).not.toContain('Kettlebell bench press');
    expect(find(['kettlebell', 'bench'])).toContain('Kettlebell bench press');
    expect(find(['kettlebell'])).not.toContain('Push-up');
    expect(find(['kettlebell', 'none'])).toContain('Push-up');
  });

  it('takes any of several body parts', () => {
    const both = findExercises(BUILT_IN, '', { ...NO_FILTER, muscles: ['neck', 'shins'] }).main;
    expect(names(both)).toEqual(expect.arrayContaining(['Plate neck curl', 'Tibialis raise']));
  });

  it('keeps stretches out of body parts unless Mobility is picked', () => {
    const hams = findExercises(BUILT_IN, '', { ...NO_FILTER, muscles: ['hams'] });
    expect(names(hams.main)).not.toContain('Standing hamstring stretch');
    const stretches = findExercises(BUILT_IN, '', { ...NO_FILTER, muscles: ['hams'], groups: ['mobility'] });
    expect(names(stretches.main)).toContain('Standing hamstring stretch');
    expect(names(stretches.main)).not.toContain('Deadlift');
  });

  it('searches by name first, then other names, kit and body part', () => {
    const top = (q: string) => names(findExercises(BUILT_IN, q).main);
    expect(top('kb row')[0]).toBe('Kettlebell row');
    expect(top('RDL')).toContain('Romanian deadlift');
    expect(top('press up')[0]).toBe('Push-up');
    expect(top('kettlebell traps')).toContain('Kettlebell shrug');
    expect(top('shr')[0]).toMatch(/^Shr/);
    expect(top('zzz')).toEqual([]);
  });

  it('marks what comes from the app', () => {
    expect(BUILT_IN.every(isBuiltIn)).toBe(true);
    expect(isBuiltIn(own('Pull-ups'))).toBe(false);
  });
});
