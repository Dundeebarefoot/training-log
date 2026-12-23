import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, MEASURE_LABEL, uid, type ComplexPart, type Exercise, type Link as ExLink, type Measure } from '../db/schema';
import {
  complexTotals,
  describeParts,
  exerciseHistory,
  formatSeconds,
  totalRounds,
  type ExerciseSession,
} from '../db/queries';
import { niceDate } from '../lib/dates';
import { buildExerciseContext } from '../lib/claude';
import { loggedLine } from '../lib/method';
import { ownExercise, useAskClaude } from '../actions';
import { builtInById, builtInFor, findExercises, isBuiltIn, isFiltering, wholeLibrary, worksOf } from '../lib/library';
import { MUSCLE_KEYS, muscleLabel, muscleList } from '../lib/muscles';
import { ExerciseFilter, ExerciseRows, SomeRows, useFilter } from './ExerciseFilter';
import { CATEGORIES, CATEGORY_LABEL, categoryOf, guessCategory, type ExerciseCategory } from '../lib/categories';
import { MOVEMENTS, MOVEMENT_LABEL, guessedMovementOf, movementOf } from '../lib/movement';
import { canUseBodyWeight, guessBodyweight, shownAs, usesBodyWeight, type ShownAs } from '../lib/bodyweight';
import { cleanUrl, videoFor, videoSearchUrl } from '../lib/videos';
import { BODY_WEIGHT_KEY, METRIC_LABEL, METRIC_UNIT, metricsFor, metricValue, records, sideGap, type Metric } from '../lib/stats';
import { LineChart } from '../charts';
import { Chips, Field, FoldCard, Icon, IconPicker, MultiChips, Page, SectionTitle, Sheet, useFeedback } from '../ui';
import { guessExercisePicture, pictureOf } from '../lib/activities';
import { EXERCISE_PICTURE_OPTIONS } from '../icons';
import { EQUIPMENT, equipmentLabel, kitList, needsOf } from '../lib/equipment';

const nonEmpty = <T,>(list: T[]): T[] | undefined => (list.length ? list : undefined);

const OPEN_KEY = 'exercise-sections-open';

/** Which sections were left open, on this device. */
function recallOpen(): ExerciseCategory[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(OPEN_KEY) ?? '[]');
    return Array.isArray(v) ? (v as ExerciseCategory[]) : [];
  } catch {
    return [];
  }
}

/** The search on the Exercises screen, kept while the app is open so Back from an exercise returns to it. */
let lastSearch = '';

/** Every exercise, your own and the built-in ones: by section, or narrowed by a search, body part or kit. */
export function ExerciseList() {
  const nav = useNavigate();
  const own = useLiveQuery(() => db.exercises.toArray(), []);
  const exercises = useMemo(() => (own ? wholeLibrary(own) : []), [own]);
  const [q, setSearch] = useState(lastSearch);
  const [filter, setFilter] = useFilter('exercises');
  const [open, setOpen] = useState(recallOpen);
  const needle = q.trim();
  const found = useMemo(() => findExercises(exercises, needle, filter), [exercises, needle, filter]);
  if (!own) return null;
  const setQ = (text: string) => {
    lastSearch = text;
    setSearch(text);
  };
  const sections = CATEGORIES.map((c) => ({ c, list: exercises.filter((e) => categoryOf(e) === c) })).filter(
    (s) => s.list.length,
  );

  const toggle = (c: ExerciseCategory) => {
    const next = open.includes(c) ? open.filter((x) => x !== c) : [...open, c];
    setOpen(next);
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify(next));
    } catch {
      /* private mode: the sections simply start closed next time */
    }
  };

  const add = async () => {
    const name = needle || 'New exercise';
    const e: Exercise = { id: uid(), name, measure: 'weight_reps', category: guessCategory(name), links: [] };
    await db.exercises.add(e);
    nav(`/exercise/${e.id}?edit=1`);
  };

  const row = (e: Exercise) => (
    <Link key={e.id} to={`/exercise/${e.id}`} className="row">
      <div className="grow">
        <div className="title">{e.name}</div>
        <div className="sub">{muscleList(worksOf(e).main) || MEASURE_LABEL[e.measure]}</div>
      </div>
      {Icon.chevRight}
    </Link>
  );

  return (
    <Page
      title="Exercises"
      back="/library"
      actions={
        <button className="btn small" onClick={add}>
          + New
        </button>
      }
    >
      <input className="input" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <ExerciseFilter value={filter} onChange={setFilter} />
      {needle || isFiltering(filter) ? (
        <ExerciseRows key={JSON.stringify([needle, filter])} main={found.main} also={found.also} row={row} />
      ) : (
        sections.map(({ c, list }) => {
          const isOpen = open.includes(c);
          return (
            <div key={c} className="card flush">
              <button className="row section-row" aria-expanded={isOpen} onClick={() => toggle(c)}>
                <div className="grow">
                  <div className="title">{CATEGORY_LABEL[c]}</div>
                </div>
                <span className="badge">{list.length}</span>
                <span className={`chev${isOpen ? ' open' : ''}`}>{Icon.chevDown}</span>
              </button>
              {isOpen && <SomeRows list={list} row={row} />}
            </div>
          );
        })
      )}
    </Page>
  );
}

/** Opens the exercise's technique video, or a search for one when none is saved. */
export function VideoButton({ exercise }: { exercise: Exercise }) {
  const video = videoFor(exercise);
  return (
    <a className="btn" href={video ?? videoSearchUrl(exercise.name)} target="_blank" rel="noopener noreferrer">
      {Icon.video}
      {video ? 'Watch video' : 'Find a video'}
    </a>
  );
}

/** An exercise's progress by a chosen measure, with its bests underneath. */
/** "1:05" for times and paces, a tidy number otherwise. */
const metricText = (metric: Metric, v: number): string =>
  metric === 'time' || metric === 'hold' || metric === 'pace'
    ? formatSeconds(Math.round(v))
    : Math.abs(v) >= 100
      ? Math.round(v).toLocaleString('en-GB')
      : String(Math.round(v * 10) / 10);

function ProgressCard({ sessions, measure, bodyWeight }: { sessions: ExerciseSession[]; measure: ShownAs; bodyWeight?: number }) {
  const nav = useNavigate();
  const timed = sessions.some((s) => s.sets.some((x) => x.seconds != null && x.metres));
  const all = sessions.flatMap((s) => s.sets);
  // A workload needs a body weight: the one in Settings, or one saved with the sets.
  const known = bodyWeight ?? all.find((x) => x.bodyWeight)?.bodyWeight;
  const options = metricsFor(measure, { bodyWeight: known, timed, added: all.some((x) => x.weight) });
  const [chosen, setMetric] = useState<Metric>(options[0]);
  const metric = options.includes(chosen) ? chosen : options[0];
  const series = [...sessions]
    .reverse()
    .map((s) => ({ s, v: metricValue(s.sets, metric, { bodyWeight }) }))
    .filter((p): p is { s: ExerciseSession; v: number } => p.v != null)
    .slice(-30);
  const points = series.map((p) => ({ label: niceDate(p.s.date).slice(4), title: niceDate(p.s.date), value: p.v }));
  const bests = records(all, measure);
  const gap = sideGap(sessions[0]?.sets ?? []);
  if (points.length < 2 && !bests.length) return null;
  // A pace is best when lowest; everything else when highest.
  const values = series.map((p) => p.v);
  const best = values.length ? (metric === 'pace' ? Math.min(...values) : Math.max(...values)) : undefined;
  const latest = values[values.length - 1];
  const unit = metric === 'pace' ? '/km' : metric === 'time' || metric === 'hold' ? '' : METRIC_UNIT[metric];
  return (
    <div className="card stack">
      {options.length > 1 && <Chips options={options} value={metric} onChange={(v) => v && setMetric(v)} label={(k) => METRIC_LABEL[k]} />}
      {best != null && latest != null && (
        <div className="best-latest">
          <div>
            <small>Best</small>
            <b>
              {metricText(metric, best)} {unit}
            </b>
          </div>
          <div>
            <small>Latest</small>
            <b>
              {metricText(metric, latest)} {unit}
            </b>
          </div>
        </div>
      )}
      {points.length >= 2 ? (
        <LineChart
          points={points}
          name={METRIC_LABEL[metric]}
          unit={unit}
          format={(v) => metricText(metric, v)}
          onOpen={(i) => nav(`/workout/${series[i].s.workoutId}`)}
        />
      ) : (
        <p className="sub">A chart appears after two sessions.</p>
      )}
      {metric === 'volume' && <p className="sub">Weight × reps, summed over sets.</p>}
      {metric === 'bodyload' && <p className="sub">Approximate: (body weight + added) × reps.</p>}
      {(measure === 'reps' || measure === 'bodyweight') && !known && (
        <p className="sub">
          Charted as total reps. Add body weight in{' '}
          <Link className="link" to="/settings">
            Settings
          </Link>{' '}
          for workload.
        </p>
      )}
      {bests.map((r) => (
        <Link key={r.label} to={`/workout/${r.workoutId}`} className="spread record">
          <span className="sub">{r.label}</span>
          <b>{r.value}</b>
        </Link>
      ))}
      {gap && (
        <p className="sub">
          Last time the {gap.stronger === 'L' ? 'left' : 'right'} side did {Math.round(gap.share * 100)}% more.
        </p>
      )}
    </div>
  );
}

function EditForm({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const [e, setE] = useState<Exercise>(exercise);
  const set = (changes: Partial<Exercise>) => setE((prev) => ({ ...prev, ...changes }));
  const setLink = (i: number, changes: Partial<ExLink>) =>
    set({ links: e.links.map((l, j) => (j === i ? { ...l, ...changes } : l)) });
  const setPart = (i: number, changes: Partial<ComplexPart>) =>
    set({ parts: (e.parts ?? []).map((p, j) => (j === i ? { ...p, ...changes } : p)) });
  const save = async () => {
    await db.exercises.put({
      ...e,
      name: e.name.trim() || exercise.name,
      equipment: e.equipment?.trim() || undefined,
      video: cleanUrl(e.video),
      // A recipe only means something for an exercise counted in rounds; empty rows are dropped.
      parts: e.measure === 'rounds' ? nonEmpty((e.parts ?? []).map((p) => ({ ...p, name: p.name.trim() })).filter((p) => p.name && p.reps > 0)) : undefined,
      cues: e.cues?.trim() || undefined,
      adjustments: e.adjustments?.trim() || undefined,
      links: e.links
        .map((l) => ({ label: l.label.trim(), url: l.url.trim() }))
        .filter((l) => /^https?:\/\//i.test(l.url))
        .map((l) => ({ ...l, label: l.label || l.url })),
    });
    onClose();
  };
  return (
    <Sheet title="Edit exercise" onClose={onClose}>
      <Field label="Name">
        <input value={e.name} onChange={(ev) => set({ name: ev.target.value })} />
      </Field>
      <div className="field">
        <span>Measured by</span>
        <Chips
          options={Object.keys(MEASURE_LABEL) as Measure[]}
          value={e.measure}
          onChange={(v) => v && set({ measure: v })}
          label={(m) => MEASURE_LABEL[m]}
        />
      </div>
      <div className="field">
        <span>Section</span>
        <Chips
          options={CATEGORIES}
          value={categoryOf(e)}
          onChange={(v) => v && set({ category: v })}
          label={(c) => CATEGORY_LABEL[c]}
        />
      </div>
      <div className="field">
        <span>Group when choosing</span>
        <Chips
          options={MOVEMENTS}
          value={movementOf(e)}
          // Choosing the guess again clears the override, so the guess keeps following the name.
          onChange={(m) => m && set({ movement: m === guessedMovementOf(e) ? undefined : m })}
          label={(m) => MOVEMENT_LABEL[m]}
        />
      </div>
      <IconPicker
        label="Picture"
        options={EXERCISE_PICTURE_OPTIONS}
        value={pictureOf(e)}
        // Choosing the guess again clears the override, so the guess keeps following the name.
        onChange={(k) => set({ picture: k === guessExercisePicture(e.name, categoryOf(e)) ? undefined : k })}
        hint={e.picture ? undefined : 'Guessed from the name'}
      />
      <label className="inline">
        <input type="checkbox" checked={!!e.unilateral} onChange={(ev) => set({ unilateral: ev.target.checked || undefined })} />
        Done one side at a time (log left and right)
      </label>
      {canUseBodyWeight(e.measure) && (
        <label className="inline">
          <input
            type="checkbox"
            checked={usesBodyWeight(e)}
            // Back to the guess clears the override, so it keeps following the name.
            onChange={(ev) => set({ bodyweight: ev.target.checked === guessBodyweight(e.name) ? undefined : ev.target.checked })}
          />
          Body weight exercise (log any weight added)
        </label>
      )}
      {e.measure === 'rounds' && (
        <div className="field">
          <span>What one round is made of</span>
          {(e.parts ?? []).map((p, i) => (
            <div key={i} className="part-row">
              <input
                className="input"
                inputMode="numeric"
                aria-label="Reps"
                value={p.reps || ''}
                placeholder="2"
                onChange={(ev) => setPart(i, { reps: Math.max(0, Math.round(Number(ev.target.value) || 0)) })}
              />
              <input className="input" aria-label="Movement" value={p.name} placeholder="Double clean" onChange={(ev) => setPart(i, { name: ev.target.value })} />
            </div>
          ))}
          <button
            className="btn small ghost"
            style={{ justifySelf: 'start' }}
            onClick={() => set({ parts: [...(e.parts ?? []), { name: '', reps: 1 }] })}
          >
            + Add a movement
          </button>
        </div>
      )}
      <div className="field">
        <span>Needs</span>
        <MultiChips
          ariaLabel="Needs"
          options={EQUIPMENT.map((x) => x.key)}
          value={needsOf(e)}
          onChange={(needs) => set({ needs })}
          label={equipmentLabel}
        />
        {!e.needs && (
          <span className="sub" style={{ fontWeight: 400 }}>
            Guessed from the name.
          </span>
        )}
      </div>
      <div className="field">
        <span>Works mainly</span>
        <MultiChips
          ariaLabel="Works mainly"
          options={MUSCLE_KEYS}
          value={worksOf(e).main}
          // A body part is one or the other, so picking it here takes it off "Also works".
          onChange={(muscles) => set({ muscles, also: worksOf(e).also.filter((m) => !muscles.includes(m)) })}
          label={muscleLabel}
        />
      </div>
      <div className="field">
        <span>Also works</span>
        <MultiChips
          ariaLabel="Also works"
          options={MUSCLE_KEYS}
          value={worksOf(e).also}
          onChange={(also) => set({ also, muscles: worksOf(e).main.filter((m) => !also.includes(m)) })}
          label={muscleLabel}
        />
      </div>
      <Field label="Equipment note">
        <input value={e.equipment ?? ''} placeholder="2 × 16 kg kettlebells" onChange={(ev) => set({ equipment: ev.target.value })} />
      </Field>
      <Field label="Video link">
        <input
          value={e.video ?? ''}
          inputMode="url"
          placeholder={videoFor({ ...e, video: undefined }) ?? 'https://youtube.com/…'}
          onChange={(ev) => set({ video: ev.target.value })}
        />
      </Field>
      <Field label="How to perform / cues">
        <textarea value={e.cues ?? ''} onChange={(ev) => set({ cues: ev.target.value })} />
      </Field>
      <Field label="Adjustments / progression">
        <textarea value={e.adjustments ?? ''} onChange={(ev) => set({ adjustments: ev.target.value })} />
      </Field>
      <div className="field">
        <span>Links (videos, articles)</span>
        {e.links.map((l, i) => (
          <div key={i} className="grid-2">
            <input className="input" value={l.label} placeholder="Label" onChange={(ev) => setLink(i, { label: ev.target.value })} />
            <input className="input" value={l.url} placeholder="https://…" inputMode="url" onChange={(ev) => setLink(i, { url: ev.target.value })} />
          </div>
        ))}
        <button className="btn small ghost" style={{ justifySelf: 'start' }} onClick={() => set({ links: [...e.links, { label: '', url: '' }] })}>
          + Add link
        </button>
      </div>
      <button className="btn primary block" onClick={save}>
        Save
      </button>
    </Sheet>
  );
}

export function ExerciseDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { confirm } = useFeedback();
  const ask = useAskClaude();
  const [editing, setEditing] = useState(() => new URLSearchParams(window.location.hash.split('?')[1]).has('edit'));

  const data = useLiveQuery(async () => {
    const builtIn = isBuiltIn({ id }) ? builtInById(id) : undefined;
    // Once you have your own copy of a built-in exercise, that is the one to show.
    const mine = builtIn && (await db.exercises.toArray()).find((x) => builtInFor(x)?.libraryId === builtIn.libraryId);
    if (mine) return { exercise: mine, movedTo: mine.id };
    const exercise = builtIn ?? (await db.exercises.get(id));
    if (!exercise) return { exercise: null };
    const [history, routines, spaces, bw] = await Promise.all([
      exerciseHistory(db, exercise),
      db.routines.toArray(),
      db.spaces.toArray(),
      db.settings.get(BODY_WEIGHT_KEY),
    ]);
    const used = routines.filter((r) => r.items.some((i) => i.exerciseId === id));
    return { exercise, history, used, spaces, bodyWeight: typeof bw?.value === 'number' ? bw.value : undefined };
  }, [id]);

  if (!data) return null;
  if (!data.exercise) {
    return (
      <Page title="Exercise" back>
        <div className="empty">This exercise no longer exists.</div>
      </Page>
    );
  }
  if (data.movedTo) return <Navigate to={`/exercise/${data.movedTo}`} replace />;
  const { exercise: e, history = [], used = [], spaces = [], bodyWeight } = data;

  const builtIn = isBuiltIn(e);
  const works = worksOf(e);
  // Changing a built-in exercise makes it one of your own first; the screen then moves to the copy.
  const edit = async () => {
    if (builtIn) await ownExercise(e);
    setEditing(true);
  };

  const remove = async () => {
    if (used.length) {
      await confirm({
        title: 'Still in use',
        body: `Remove it from ${used.map((r) => r.name).join(', ')} first.`,
        action: 'OK',
      });
      return;
    }
    const ok = await confirm({
      title: `Delete ${e.name}?`,
      body: history.length ? `Its ${history.length} logged sessions lose their exercise name.` : undefined,
      action: 'Delete exercise',
      danger: true,
    });
    if (ok) {
      await db.exercises.delete(id);
      nav(-1);
    }
  };

  return (
    <Page
      title={e.name}
      back
      actions={
        <button className="icon-btn" aria-label="Edit exercise" onClick={() => void edit()}>
          {Icon.pencil}
        </button>
      }
    >
      <div className="inline">
        <span className="badge">{CATEGORY_LABEL[categoryOf(e)]}</span>
        <span className="badge">{MEASURE_LABEL[e.measure]}</span>
        {e.equipment && <span className="badge">{e.equipment}</span>}
        {needsOf(e).length > 0 && <span className="badge">Needs {kitList(needsOf(e)).toLowerCase()}</span>}
      </div>

      {works.main.length > 0 && (
        <p className="works">
          <b>{muscleList(works.main)}</b>
          {works.also.length > 0 && <span className="sub"> · also {muscleList(works.also).toLowerCase()}</span>}
        </p>
      )}

      {used.length > 0 && (
        <FoldCard title="Used in" count={used.length}>
          {used.map((r) => (
            <Link key={r.id} to={`/routine/${r.id}`} className="row">
              <div className="grow">
                <div className="title">{r.name}</div>
                <div className="sub">{spaces.find((s) => s.id === r.spaceId)?.name}</div>
              </div>
              {Icon.chevRight}
            </Link>
          ))}
        </FoldCard>
      )}

      {(e.cues || e.adjustments || e.links.length > 0 || e.parts?.length) && (
        <div className="card stack">
          {e.parts?.length ? (
            <div>
              <div className="sub" style={{ fontWeight: 600 }}>One round</div>
              <p>{describeParts(e.parts)}</p>
            </div>
          ) : null}
          {e.cues && (
            <div>
              <div className="sub" style={{ fontWeight: 600 }}>How to perform</div>
              <p>{e.cues}</p>
            </div>
          )}
          {e.adjustments && (
            <div>
              <div className="sub" style={{ fontWeight: 600 }}>Adjustments / progression</div>
              <p>{e.adjustments}</p>
            </div>
          )}
          {e.links.map((l) => (
            <a key={l.url} className="link" href={l.url} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}

      <VideoButton exercise={e} />

      <button className="btn" onClick={() => ask(() => buildExerciseContext(db, e))}>
        Ask Claude about this
      </button>

      <ProgressCard key={shownAs(e)} sessions={history} measure={shownAs(e)} bodyWeight={bodyWeight} />

      <SectionTitle>History</SectionTitle>
      <div className="card flush">
        {history.slice(0, 30).map((h) => (
          <Link key={h.workoutId} to={`/workout/${h.workoutId}`} className="row">
            <div className="grow">
              <div className="title">{loggedLine(h.sets, shownAs(e), h.method, h.straight)}</div>
              <div className="sub">
                {niceDate(h.date)}
                {e.parts?.length && totalRounds(h.sets) ? ` · ${complexTotals(e.parts, totalRounds(h.sets))}` : ''}
              </div>
            </div>
            {Icon.chevRight}
          </Link>
        ))}
        {!history.length && <div className="empty">Not logged yet.</div>}
      </div>

      {!builtIn && (
        <button className="btn ghost danger" onClick={remove}>
          Delete this exercise
        </button>
      )}

      {editing && !builtIn && <EditForm key={e.id} exercise={e} onClose={() => setEditing(false)} />}
    </Page>
  );
}
