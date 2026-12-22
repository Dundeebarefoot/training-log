import { useState, type ReactNode } from 'react';
import type { Exercise } from '../db/schema';
import { EQUIPMENT, equipmentLabel } from '../lib/equipment';
import { NO_FILTER, type Filter, type KitChoice } from '../lib/library';
import { MOVEMENT_LABEL, MOVEMENTS, type Movement } from '../lib/movement';
import { MUSCLE_KEYS, muscleLabel } from '../lib/muscles';
import { Icon, MultiChips } from '../ui';

const KIT: KitChoice[] = ['none', ...EQUIPMENT.map((e) => e.key)];
const kitLabel = (k: KitChoice): string => (k === 'none' ? 'No kit' : equipmentLabel(k));
// "Other" says little as a filter: swings, carries, complexes and cardio are what is in it.
const groupLabel = (g: Movement): string => (g === 'other' ? 'Whole body' : MOVEMENT_LABEL[g]);

/** Filters left on, by screen, while the app is open: Back from an exercise returns to the same list. */
const kept = new Map<string, Filter>();

export function useFilter(screen?: string): [Filter, (f: Filter) => void] {
  const [filter, setFilter] = useState<Filter>((screen && kept.get(screen)) || NO_FILTER);
  return [
    filter,
    (f) => {
      if (screen) kept.set(screen, f);
      setFilter(f);
    },
  ];
}

/** Two buttons, Body part and Kit, that each open their chips. A button says what is picked. */
export function ExerciseFilter({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  const [open, setOpen] = useState<'body' | 'kit'>();
  const body = [...value.groups.map(groupLabel), ...value.muscles.map(muscleLabel)];
  const kit = value.kit.map(kitLabel);

  const button = (which: 'body' | 'kit', label: string, picked: string[], clear: Partial<Filter>) => (
    <div className={`filter-btn${picked.length ? ' on' : ''}`}>
      <button type="button" className="filter-open" aria-expanded={open === which} aria-label={picked.length ? `${label}: ${picked.join(', ')}` : label} onClick={() => setOpen(open === which ? undefined : which)}>
        <span>{picked.join(', ') || label}</span>
        {!picked.length && Icon.chevDown}
      </button>
      {picked.length > 0 && (
        <button type="button" className="filter-clear" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange({ ...value, ...clear })}>
          {Icon.close}
        </button>
      )}
    </div>
  );

  return (
    <div className="filters">
      {button('body', 'Body part', body, { muscles: [], groups: [] })}
      {button('kit', 'Kit', kit, { kit: [] })}
      {open === 'body' && (
        <div className="card stack filter-panel">
          <MultiChips ariaLabel="Kind of movement" options={MOVEMENTS} value={value.groups} onChange={(groups) => onChange({ ...value, groups })} label={groupLabel} />
          <hr />
          <MultiChips ariaLabel="Body part" options={MUSCLE_KEYS} value={value.muscles} onChange={(muscles) => onChange({ ...value, muscles })} label={muscleLabel} />
        </div>
      )}
      {open === 'kit' && (
        <div className="card stack filter-panel">
          <MultiChips ariaLabel="Kit" options={KIT} value={value.kit} onChange={(k) => onChange({ ...value, kit: k })} label={kitLabel} />
        </div>
      )}
    </div>
  );
}

/** How many rows a long list starts with, and adds each time, so a phone never draws hundreds at once. */
const STEP = 50;

/** The first rows of a list, with a button for more. */
export function SomeRows({ list, row }: { list: Exercise[]; row: (e: Exercise) => ReactNode }) {
  const [count, setCount] = useState(STEP);
  return (
    <>
      {list.slice(0, count).map(row)}
      {list.length > count && (
        <button className="row quiet-row" onClick={() => setCount(count + STEP)}>
          <div className="grow">Show more ({list.length - count})</div>
        </button>
      )}
    </>
  );
}

/** Exercises found: those that fit best, then, under "Also works it", those that do so less. */
export function ExerciseRows({ main, also, row, empty = 'No matches.' }: { main: Exercise[]; also: Exercise[]; row: (e: Exercise) => ReactNode; empty?: string }) {
  if (!main.length && !also.length) return <div className="card flush"><div className="empty">{empty}</div></div>;
  return (
    <>
      {main.length > 0 && (
        <div className="card flush">
          <SomeRows list={main} row={row} />
        </div>
      )}
      {also.length > 0 && (
        <>
          <div className="group-label">Also works it</div>
          <div className="card flush">
            <SomeRows list={also} row={row} />
          </div>
        </>
      )}
    </>
  );
}
