import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, uid, type TimerPreset } from '../db/schema';
import {
  buildPhases,
  clock,
  describeSpec,
  isOpenEnded,
  MODE_LABEL,
  roundsDone,
  specSeconds,
  totalSeconds,
  type Phase,
  type TimerMode,
  type TimerSpec,
} from '../lib/timer';
import { startPreset } from '../lib/exerciseTimer';
import { useTimer, useTimerPrefs } from '../timerContext';
import { AlarmChoice } from './AlarmChoice';
import { SavedTimersIcon, TimerIcon } from '../icons';
import { Chips, Field, Icon, NumInput, Page, Sheet, parseDuration, useFeedback } from '../ui';

const MODES: readonly TimerMode[] = ['intervals', 'emom', 'amrap', 'countdown', 'stopwatch'];

/** Where each mode starts when you pick it in the builder. */
const STARTING: Record<TimerMode, TimerSpec> = {
  intervals: { mode: 'intervals', work: 40, rest: 20, rounds: 8 },
  emom: { mode: 'emom', every: 60, rounds: 10 },
  amrap: { mode: 'amrap', seconds: 600 },
  countdown: { mode: 'countdown', seconds: 90 },
  stopwatch: { mode: 'stopwatch' },
};

/** One sentence about each kind, behind the ⓘ beside its sheet's title. */
const KIND_INFO: Record<TimerMode, string> = {
  intervals: 'Work and rest in turn, round after round, with an optional warm-up and cool-down.',
  emom: 'A new round starts every interval; with no limit it keeps going until you stop, counting your rounds.',
  amrap: 'As many rounds as you can before the time runs out; tap Round done after each one.',
  countdown: 'Counts down once from the time you set.',
  stopwatch: 'Counts up until you stop, with laps.',
};

const KIND_WORD: Record<Phase['kind'], string> = {
  prep: 'Get ready',
  work: 'Work',
  rest: 'Rest',
  warmup: 'Warm-up',
  cooldown: 'Cool-down',
};

/** "Round 3 of 8", with the set when rounds repeat in sets. An EMOM with no limit: "Round 7". */
const whereIn = (p: Phase): string =>
  [p.round ? (p.rounds ? `Round ${p.round} of ${p.rounds}` : `Round ${p.round}`) : '', p.set && p.sets ? `Set ${p.set} of ${p.sets}` : '']
    .filter(Boolean)
    .join(' · ');

/** "1 round", "7 rounds". */
const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Rounds and laps are timed from the end of the get-ready countdown, not from the press of Start. */
const startOfCount = (phases: Phase[]): number => (phases[0]?.kind === 'prep' ? phases[0].seconds : 0);

/* ── A labelled number with − and + either side ───────────── */

function Adjust({
  label,
  value,
  step,
  min = 0,
  time,
  endless,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min?: number;
  /** Shown and typed as m:ss. */
  time?: boolean;
  /** Below 1 is no limit, shown as ∞ (an EMOM's rounds, stored as 0). */
  endless?: boolean;
  onChange: (v: number) => void;
}) {
  const set = (v: number) => onChange(Math.max(min, Math.round(v)));
  return (
    <div className="adjust">
      <span>{label}</span>
      <div className="adjust-ctl">
        <button type="button" aria-label={`Less: ${label}`} disabled={value <= min} onClick={() => set(value - step)}>
          {Icon.minus}
        </button>
        <NumInput
          className="adjust-num"
          ariaLabel={label}
          value={value}
          parse={time ? parseDuration : undefined}
          format={time ? clock : endless ? (n) => (n > 0 ? String(n) : '∞') : undefined}
          onCommit={(v) => set(v ?? min)}
        />
        <button type="button" aria-label={`More: ${label}`} onClick={() => set(value + step)}>
          {Icon.plus}
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/* ── The fields for one mode ──────────────────────────────── */

function SpecFields({ spec, onChange }: { spec: TimerSpec; onChange: (s: TimerSpec) => void }) {
  switch (spec.mode) {
    case 'stopwatch':
      // Nothing to set: it counts up, with a Lap button.
      return null;
    case 'countdown':
      return <Adjust label="Time" time step={15} min={5} value={spec.seconds} onChange={(seconds) => onChange({ ...spec, seconds })} />;
    case 'amrap':
      return <Adjust label="Time" time step={60} min={30} value={spec.seconds} onChange={(seconds) => onChange({ ...spec, seconds })} />;
    case 'emom':
      return (
        <>
          <Adjust label="Every" time step={15} min={10} value={spec.every} onChange={(every) => onChange({ ...spec, every })} />
          <Adjust label="Rounds" endless step={1} min={0} value={spec.rounds} onChange={(rounds) => onChange({ ...spec, rounds })} />
        </>
      );
    case 'intervals': {
      const sets = spec.sets ?? 1;
      return (
        <>
          <Adjust label="Work" time step={5} min={5} value={spec.work} onChange={(work) => onChange({ ...spec, work })} />
          <Adjust label="Rest" time step={5} value={spec.rest} onChange={(rest) => onChange({ ...spec, rest })} />
          <Adjust label="Rounds" step={1} min={1} value={spec.rounds} onChange={(rounds) => onChange({ ...spec, rounds })} />
          <Adjust label="Sets of rounds" step={1} min={1} value={sets} onChange={(n) => onChange({ ...spec, sets: n > 1 ? n : undefined })} />
          {sets > 1 && (
            <Adjust
              label="Rest between sets"
              time
              step={15}
              value={spec.setRest ?? spec.rest}
              onChange={(setRest) => onChange({ ...spec, setRest })}
            />
          )}
          <Adjust label="Warm-up" time step={30} value={spec.warmup ?? 0} onChange={(v) => onChange({ ...spec, warmup: v || undefined })} />
          <Adjust label="Cool-down" time step={30} value={spec.cooldown ?? 0} onChange={(v) => onChange({ ...spec, cooldown: v || undefined })} />
          <Toggle
            label="Finish on a rest"
            on={!!spec.endWithRest}
            onChange={(v) => onChange({ ...spec, endWithRest: v || undefined })}
          />
        </>
      );
    }
  }
}

/* ── Build, start, save ───────────────────────────────────── */

/** The new-timer (and edit-timer) form. The exercise screen uses it too, to make a timer for an exercise. */
export function Builder({
  preset,
  mode,
  startName,
  count,
  onStart,
  onSaved,
  onClose,
}: {
  /** The saved timer being edited, or undefined for a new one. */
  preset?: TimerPreset;
  /** The kind a new timer is, chosen from its tile. Left out (the exercise screen), the sheet offers every kind. */
  mode?: TimerMode;
  /** The name a new timer starts with, such as the exercise it is for. */
  startName?: string;
  count: number;
  onStart: (spec: TimerSpec, name: string) => void;
  /** Called with the timer once it is saved. */
  onSaved?: (preset: TimerPreset) => void | Promise<void>;
  onClose: () => void;
}) {
  const { confirm } = useFeedback();
  const [spec, setSpec] = useState<TimerSpec>(preset?.spec ?? STARTING[mode ?? 'intervals']);
  const [name, setName] = useState(preset?.name ?? startName ?? '');
  const total = specSeconds(spec);
  const usable = spec.mode === 'stopwatch' || buildPhases(spec).length > 0;
  const label = name.trim() || MODE_LABEL[spec.mode];
  const choosing = !preset && !mode;

  const save = async () => {
    const saved: TimerPreset = { id: preset?.id ?? uid(), name: label, spec, order: preset?.order ?? count };
    await db.timers.put(saved);
    await onSaved?.(saved);
    onClose();
  };

  const remove = async () => {
    if (!preset) return;
    const ok = await confirm({ title: `Delete ${preset.name}?`, action: 'Delete timer', danger: true });
    if (ok) {
      await db.timers.delete(preset.id);
      onClose();
    }
  };

  const duplicate = async () => {
    await db.timers.add({ id: uid(), name: `${label} copy`, spec, order: count });
    onClose();
  };

  return (
    // A timer whose kind is known (its tile, or a saved one) is titled by its kind; the
    // exercise screen's new timer lets you choose the kind first.
    <Sheet title={choosing ? 'New timer' : MODE_LABEL[spec.mode]} info={KIND_INFO[spec.mode]} onClose={onClose}>
      {choosing && (
        <Chips options={MODES} value={spec.mode} onChange={(m) => m && m !== spec.mode && setSpec(STARTING[m])} label={(m) => MODE_LABEL[m]} />
      )}
      <div className="adjust-list">
        <SpecFields spec={spec} onChange={setSpec} />
      </div>
      <Field label="Name">
        <input value={name} placeholder={MODE_LABEL[spec.mode]} onChange={(e) => setName(e.target.value)} />
      </Field>
      <p className="sub">{describeSpec(spec)}</p>
      <div className="grid-2">
        <button className="btn" disabled={!usable} onClick={save}>
          {preset ? 'Save changes' : 'Save'}
        </button>
        <button className="btn primary" disabled={!usable} onClick={() => onStart(spec, label)}>
          Start{total != null ? ` · ${clock(total)}` : ''}
        </button>
      </div>
      {preset && (
        <div className="grid-2">
          <button className="btn ghost" onClick={duplicate}>
            Duplicate
          </button>
          <button className="btn ghost danger" onClick={remove}>
            Delete
          </button>
        </div>
      )}
    </Sheet>
  );
}

function Options({ onClose }: { onClose: () => void }) {
  const [prefs, setPrefs] = useTimerPrefs();
  return (
    <Sheet title="Timer options" onClose={onClose}>
      <div className="field">
        <span>Get-ready countdown</span>
        <Chips
          options={[0, 3, 5, 10] as const}
          value={prefs.prep as 0 | 3 | 5 | 10}
          onChange={(v) => v != null && setPrefs({ prep: v })}
          label={(v) => (v ? `${v} s` : 'Off')}
        />
      </div>
      <div className="adjust-list">
        <Toggle label="Sound" hint="At each change and the last three seconds" on={prefs.sound} onChange={(sound) => setPrefs({ sound })} />
        <Toggle label="Vibration" on={prefs.vibrate} onChange={(vibrate) => setPrefs({ vibrate })} />
        <Toggle label="Spoken cues" on={prefs.voice} onChange={(voice) => setPrefs({ voice })} />
        <Toggle label="Halfway beep" hint="In work phases of 20 seconds or more" on={prefs.halfway} onChange={(halfway) => setPrefs({ halfway })} />
      </div>
      {prefs.sound && <AlarmChoice />}
    </Sheet>
  );
}

/* ── A timer under way ────────────────────────────────────── */

function Running() {
  const t = useTimer();
  const [prefs] = useTimerPrefs();
  const pos = t.position;
  if (!pos) return null;
  const phase = pos.phase;
  // A no-limit EMOM's next round is another like this one.
  const next = phase?.repeat ? phase : t.phases[pos.index + 1];
  const endless = t.spec?.mode === 'emom' && t.spec.rounds <= 0;
  const kind = pos.done ? 'rest' : (phase?.kind ?? 'work');
  const total = totalSeconds(t.phases);
  const mode = t.spec?.mode;
  const counting = mode === 'amrap' || mode === 'stopwatch';
  const open = !!phase?.open;
  const shown = pos.done ? 0 : open && phase ? phase.seconds - pos.remaining : Math.ceil(pos.remaining);
  const where = phase ? whereIn(phase) : '';
  const rounds = t.spec && 'rounds' in t.spec ? t.spec.rounds : undefined;
  const lapWord = mode === 'stopwatch' ? 'Lap' : 'Round';

  return (
    <>
      <div className={`card timer-face ${kind}`}>
        <span className="phase">{pos.done ? 'Finished' : phase ? KIND_WORD[phase.kind] : ''}</span>
        <span className="clock" role="timer" aria-live="off">
          {clock(shown)}
        </span>
        {where && !pos.done && <span className="where">{where}</span>}
        <span className="sub">
          {pos.done
            ? endless
              ? `${t.name} · ${plural(roundsDone(t.phases), 'round')}`
              : counting && t.laps.length
                ? `${t.name} · ${plural(t.laps.length, lapWord.toLowerCase())}`
                : t.name
            : next
              ? `Next: ${KIND_WORD[next.kind]} · ${clock(next.seconds)}`
              : t.phases.length > 1
                ? 'Last one'
                : t.name}
        </span>
      </div>

      {t.phases.length > 1 && !pos.done && !isOpenEnded(t.phases) && (
        <>
          <div className="progress">
            <i style={{ width: `${total ? ((total - pos.totalRemaining) / total) * 100 : 0}%` }} />
          </div>
          <span className="sub" style={{ textAlign: 'center' }}>
            {clock(Math.ceil(pos.totalRemaining))} left in total
          </span>
        </>
      )}

      {counting && !pos.done && phase?.kind !== 'prep' && (
        <button className="btn primary big block spread" onClick={t.lap}>
          <span>{mode === 'stopwatch' ? 'Lap' : 'Round done'}</span>
          <span className="then">{t.laps.length}</span>
        </button>
      )}

      {pos.done ? (
        <div className="grid-2">
          <button className="btn" onClick={t.stop}>
            Close
          </button>
          <button
            className="btn primary"
            // A no-limit EMOM was cut where it stopped: build it afresh.
            onClick={() => t.start(endless && t.spec ? buildPhases(t.spec, prefs.prep) : t.phases, t.name, t.spec)}
          >
            Again
          </button>
        </div>
      ) : (
        <div className="transport">
          <button className="icon-btn boxed" aria-label="Back to the start of this phase" onClick={() => t.skip(-1)}>
            {Icon.skipPrev}
          </button>
          <button className={`btn big${counting ? '' : ' primary'}`} onClick={t.running ? t.pause : t.resume}>
            {t.running ? Icon.pause : Icon.play}
            {t.running ? 'Pause' : 'Resume'}
          </button>
          <button className="icon-btn boxed" aria-label="Skip to the next phase" disabled={open} onClick={() => t.skip(1)}>
            {Icon.skipNext}
          </button>
        </div>
      )}

      {!pos.done && (!open || rounds != null) && (
        <div className="adjust-list">
          {!open && (
            <div className="adjust">
              <span>This phase</span>
              <div className="adjust-ctl wide">
                <button type="button" aria-label="Take 15 seconds off" onClick={() => t.extend(-15)}>
                  − 15 s
                </button>
                <button type="button" aria-label="Add 15 seconds" onClick={() => t.extend(15)}>
                  + 15 s
                </button>
              </div>
            </div>
          )}
          {rounds != null && rounds > 0 && (
            <div className="adjust">
              <span>Rounds</span>
              <div className="adjust-ctl">
                <button type="button" aria-label="One round fewer" disabled={!t.canAddRound(-1)} onClick={() => t.addRound(-1)}>
                  {Icon.minus}
                </button>
                <b className="adjust-num">{rounds}</b>
                <button type="button" aria-label="One more round" disabled={!t.canAddRound(1)} onClick={() => t.addRound(1)}>
                  {Icon.plus}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {counting && t.laps.length > 0 && (
        <div className="card flush">
          {t.laps
            .map((at, i) => ({ n: i + 1, split: at - (t.laps[i - 1] ?? startOfCount(t.phases)) }))
            .reverse()
            .slice(0, 30)
            .map((l) => (
              <div key={l.n} className="row">
                <div className="grow">
                  <div className="title">
                    {lapWord} {l.n}
                  </div>
                </div>
                <span className="sub">{clock(l.split)}</span>
              </div>
            ))}
          {!pos.done && (
            <button className="row" onClick={t.undoLap}>
              <div className="grow sub">Undo the last one</div>
            </button>
          )}
        </div>
      )}

      {!pos.done && (
        <button className="btn ghost danger" onClick={t.finish}>
          Stop timer
        </button>
      )}
    </>
  );
}

/** The kinds a new timer can be, as tiles after the stopwatch. */
const NEW_KINDS: readonly TimerMode[] = ['intervals', 'emom', 'amrap', 'countdown'];

/** Swap a saved timer with its neighbour in the list. */
async function moveTimer(saved: TimerPreset[], index: number, by: 1 | -1) {
  const a = saved[index];
  const b = saved[index + by];
  if (!a || !b) return;
  // Two timers can share an order number (from before reordering existed); spread them out first.
  const ao = a.order === b.order ? index : a.order;
  const bo = a.order === b.order ? index + by : b.order;
  await db.timers.bulkPut([
    { ...a, order: bo },
    { ...b, order: ao },
  ]);
}

/** Start a timer the way the exercise screen's timer button does, through `startPreset`. */
function useRun() {
  const t = useTimer();
  const [prefs] = useTimerPrefs();
  return (spec: TimerSpec, name: string) => startPreset(t, { name, spec }, prefs.prep);
}

/* ── The Timer tab ────────────────────────────────────────── */

/**
 * Idle, the tab is six tiles and nothing else (docs/plans/timer-and-theme.md, step 4):
 * the stopwatch (one tap starts it), the four kinds (each opens its sheet), and Saved.
 */
export default function TimerScreen() {
  const t = useTimer();
  const nav = useNavigate();
  const run = useRun();
  const count = useLiveQuery(() => db.timers.count(), []);
  const [building, setBuilding] = useState<TimerMode>();
  const [options, setOptions] = useState(false);

  return (
    <Page
      title="Timer"
      actions={
        <button className="icon-btn" aria-label="Timer options" onClick={() => setOptions(true)}>
          {Icon.settings}
        </button>
      }
    >
      {t.active ? (
        <Running />
      ) : (
        <div className="kind-tiles">
          <button type="button" className="kind-tile dark" aria-label="Start stopwatch" onClick={() => run({ mode: 'stopwatch' }, 'Stopwatch')}>
            <span className="kt-ico">{TimerIcon.stopwatch}</span>
            <span>{MODE_LABEL.stopwatch}</span>
          </button>
          {NEW_KINDS.map((mode) => (
            <button key={mode} type="button" className="kind-tile" onClick={() => setBuilding(mode)}>
              <span className="kt-ico">{TimerIcon[mode]}</span>
              <span>{MODE_LABEL[mode]}</span>
            </button>
          ))}
          <button
            type="button"
            className="kind-tile"
            aria-label={count ? `Saved: ${count} timer${count === 1 ? '' : 's'}` : 'Saved'}
            onClick={() => nav('/timer/saved')}
          >
            <span className="kt-ico">{SavedTimersIcon}</span>
            <span>Saved</span>
            {!!count && (
              <b className="kt-count" aria-hidden="true">
                {count}
              </b>
            )}
          </button>
        </div>
      )}

      {building && (
        <Builder
          mode={building}
          count={count ?? 0}
          onClose={() => setBuilding(undefined)}
          onStart={(spec, name) => {
            setBuilding(undefined);
            run(spec, name);
          }}
        />
      )}
      {options && <Options onClose={() => setOptions(false)} />}
    </Page>
  );
}

/* ── Saved timers: their own page ─────────────────────────── */

/**
 * Each saved timer as its kind's icon, its name and a play button. Tapping the name opens it to
 * change (the details are there); reordering is behind "⋯".
 */
export function SavedTimers() {
  const nav = useNavigate();
  const run = useRun();
  const presets = useLiveQuery(() => db.timers.orderBy('order').toArray(), []);
  const [editing, setEditing] = useState<TimerPreset>();
  const [sorting, setSorting] = useState(false);
  if (!presets) return null;
  const saved = presets;

  // Starting one shows it running on the Timer tab.
  const start = (spec: TimerSpec, name: string) => {
    run(spec, name);
    nav('/timer');
  };

  return (
    <Page
      title="Saved"
      back="/timer"
      actions={
        saved.length > 1 &&
        (sorting ? (
          <button type="button" className="btn small" onClick={() => setSorting(false)}>
            Done
          </button>
        ) : (
          <button type="button" className="icon-btn" aria-label="Reorder" onClick={() => setSorting(true)}>
            {Icon.more}
          </button>
        ))
      }
    >
      {saved.length === 0 ? (
        <p className="sub">Timers you save appear here.</p>
      ) : (
        <div className="card flush saved-timers">
          {saved.map((p, i) => (
            <div key={p.id} className="st-row">
              <button type="button" className="st-open" aria-label={`Edit ${p.name}`} disabled={sorting} onClick={() => setEditing(p)}>
                <span className="st-ico">{TimerIcon[p.spec.mode]}</span>
                <span className="st-text">
                  <b>{p.name}</b>
                </span>
              </button>
              {sorting ? (
                <>
                  <button className="icon-btn" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => moveTimer(saved, i, -1)}>
                    {Icon.chevUp}
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Move ${p.name} down`}
                    disabled={i === saved.length - 1}
                    onClick={() => moveTimer(saved, i, 1)}
                  >
                    {Icon.chevDown}
                  </button>
                </>
              ) : (
                <button type="button" className="st-play" aria-label={`Start ${p.name}`} onClick={() => start(p.spec, p.name)}>
                  {Icon.play}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Builder
          preset={editing}
          count={saved.length}
          onClose={() => setEditing(undefined)}
          onStart={(spec, name) => {
            setEditing(undefined);
            start(spec, name);
          }}
        />
      )}
    </Page>
  );
}
