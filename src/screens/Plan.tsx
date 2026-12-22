import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Exercise, type Programme, type Routine, type Space, type Workout } from '../db/schema';
import { programmeProgress } from '../db/queries';
import { weekStart } from '../lib/dates';
import { daysChange, daysIn, letterOf, weeksLabel, type WeekLetter, type WeekStart } from '../lib/weeks';
import { useToday } from '../useToday';
import { activityOf, spaceIconOf } from '../lib/activities';
import { movedDay, routinesByDay, withDay } from '../lib/planning';
import { routinesBySpace, spaceShown } from '../lib/routinesBySpace';
import { getWeeks, makeFullRoutine, newProgramme, newRoutine, newSingleRoutine, takeOffDay } from '../actions';
import { ActivityIcon, SpaceIcon } from '../icons';
import { Icon, Note, Page, SectionTitle, Sheet, useFeedback } from '../ui';
import { SpaceForm, SpacesSection } from './Spaces';
import { displayColour } from '../lib/colours';
import { paperStyle, tiltFor } from '../lib/paper';
import { ExercisePicker } from './RoutineEdit';
import { RoutinesBySpace } from './RoutinesBySpace';
import { WeekTabs } from './WeekTabs';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Pick the space something new belongs to. With only one space there is nothing to ask. */
function SpacePick({ spaces, onPick, onClose }: { spaces: Space[]; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <Sheet title="Which space?" onClose={onClose}>
      <div className="card flush">
        {spaces.map((s) => (
          <button key={s.id} className="row" style={{ ['--space' as string]: displayColour(s.color) }} onClick={() => onPick(s.id)}>
            <span className="space-ico">{SpaceIcon[spaceIconOf(s)]}</span>
            <div className="grow">
              <div className="title">{s.name}</div>
            </div>
            {Icon.chevRight}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/**
 * One routine on one day of the week: open it, move it to another day, or take it off. A single
 * exercise can also be made a full routine; taken off its last day, it is deleted (`takeOffDay`).
 */
function OnDaySheet({ routine, day, letter, onClose }: { routine: Routine; day: number; letter: WeekLetter; onClose: () => void }) {
  const nav = useNavigate();
  const move = async (to: number) => {
    await db.routines.update(routine.id, daysChange(letter, movedDay(daysIn(routine, letter), day, to)));
    onClose();
  };
  const takeOff = async () => {
    await takeOffDay(routine, day, letter);
    onClose();
  };
  const makeFull = async () => {
    await makeFullRoutine(routine.id);
    onClose();
    nav(`/routine/${routine.id}`);
  };
  return (
    <Sheet title={routine.name} onClose={onClose}>
      <div className="field">
        <span>Move {DAYS[day]}'s to</span>
        <div className="chips days">
          {SHORT.map((label, d) => (
            <button
              key={d}
              type="button"
              className={`chip${d === day ? ' on' : ''}`}
              aria-label={d === day ? `${DAYS[d]}, where it is now` : `Move to ${DAYS[d]}`}
              disabled={d === day}
              onClick={() => move(d)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Link to={`/routine/${routine.id}`} className="btn block">
        {routine.single ? 'Sets and reps' : 'Open the routine'}
      </Link>
      {routine.single && (
        <button className="btn block" onClick={makeFull}>
          Make it a full routine
        </button>
      )}
      <button className="btn ghost danger block" onClick={takeOff}>
        Take it off {DAYS[day]}s
      </button>
    </Sheet>
  );
}

/** The day's "+": a routine, or a single exercise. */
function AddKindSheet({ day, onRoutine, onSingle, onClose }: { day: number; onRoutine: () => void; onSingle: () => void; onClose: () => void }) {
  return (
    <Sheet title={`Add to ${DAYS[day]}`} onClose={onClose}>
      <div className="card flush">
        <button className="row" onClick={onRoutine}>
          {Icon.plus}
          <div className="grow">
            <div className="title">A routine</div>
          </div>
          {Icon.chevRight}
        </button>
        <button className="row" onClick={onSingle}>
          {Icon.plus}
          <div className="grow">
            <div className="title">A single exercise</div>
          </div>
          {Icon.chevRight}
        </button>
      </div>
    </Sheet>
  );
}

/** Add a routine to a day, its space first: one already made, or a new one in that space. */
function AddToDaySheet({
  day,
  letter,
  weeks,
  routines,
  spaces,
  onNew,
  onClose,
}: {
  day: number;
  /** The week it is being added to. */
  letter: WeekLetter;
  weeks?: WeekStart[];
  routines: Routine[];
  spaces: Space[];
  /** Make a new routine on this day, in this space. No space when there are none yet. */
  onNew: (spaceId?: string) => void;
  onClose: () => void;
}) {
  const [openId, setOpenId] = useState<string>();
  // Only routines not on this day already are there to choose.
  const groups = routinesBySpace(spaces, routines.filter((r) => !daysIn(r, letter)?.includes(day)));
  const shown = spaceShown(groups, openId);
  const add = async (r: Routine) => {
    await db.routines.update(r.id, daysChange(letter, withDay(daysIn(r, letter), day)));
    onClose();
  };
  return (
    <Sheet title={`Add to ${DAYS[day]}`} onClose={onClose}>
      <RoutinesBySpace
        groups={groups}
        openId={openId}
        onOpen={setOpenId}
        onPick={(r) => void add(r)}
        sub={(r) => weeksLabel(r, weeks) || 'Not on the week yet'}
        pickIcon={Icon.plus}
        empty={routines.some((r) => r.spaceId === shown?.space.id) ? 'Every routine here is on this day already.' : undefined}
      />
      {(shown || !groups.length) && (
        <button className="btn block" onClick={() => onNew(shown?.space.id)}>
          New routine on {DAYS[day]}s
        </button>
      )}
    </Sheet>
  );
}

type Making = { kind: 'routine'; day?: number } | { kind: 'programme' } | { kind: 'single'; day: number; exercise: Exercise };

/** The space (or "programmes") folded open on the phone Plan. Kept outside the screen so it
 *  stays open after visiting a routine and coming back; it is forgotten when the app closes. */
let lastOpen: string | undefined;
/** The week tab last looked at, kept the same way. Until one is picked, it is this week's. */
let lastTab: WeekLetter | undefined;

/** The week as pieces: a grey day label, then a small post-it per routine in its space's paper
 *  (docs/plans/warmer-look.md), then a dashed "+". An empty day is one wide "+". */
function JigsawWeek({
  byDay,
  spaceById,
  icon,
  onPiece,
  onAdd,
}: {
  byDay: Routine[][];
  spaceById: Map<string, Space>;
  icon: (r: Routine) => ReactNode;
  onPiece: (routineId: string, day: number) => void;
  onAdd: (day: number) => void;
}) {
  return (
    <div className="jig-week" role="list" aria-label="Weekly schedule">
      {byDay.map((list, day) => (
        <div key={day} className="jig-day" role="listitem">
          <span className="jig-label" aria-label={DAYS[day]}>
            {SHORT[day]}
          </span>
          {/* A busy day wraps onto a second line; the day label stretches beside both. */}
          <div className="jig-run">
            {list.map((r) => (
              <button
                key={r.id}
                type="button"
                className="jig-piece paper"
                style={{
                  ...paperStyle(spaceById.get(r.spaceId)?.color),
                  ['--space' as string]: displayColour(spaceById.get(r.spaceId)?.color),
                  ['--tilt' as string]: `${tiltFor(`${day}${r.id}`)}deg`,
                }}
                aria-label={`${r.name} on ${DAYS[day]}, move`}
                title={r.name}
                onClick={() => onPiece(r.id, day)}
              >
                {icon(r)}
                <span className="jig-name">{r.name}</span>
              </button>
            ))}
            <button
              type="button"
              className={`jig-add${list.length ? '' : ' wide'}`}
              aria-label={`Add to ${DAYS[day]}`}
              onClick={() => onAdd(day)}
            >
              {Icon.plus}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/** One folded row: an icon in a tinted square, the name and a count. Tap to open or close it. */
function Fold({
  id,
  open,
  onToggle,
  name,
  count,
  iconEl,
  colour,
  children,
}: {
  id: string;
  open: boolean;
  onToggle: (id: string) => void;
  name: string;
  count: number;
  iconEl: ReactNode;
  colour?: string;
  children: ReactNode;
}) {
  return (
    <div className={`fold${open ? ' open' : ''}`} style={colour ? { ['--space' as string]: colour } : undefined}>
      <button type="button" className="fold-head" aria-expanded={open} onClick={() => onToggle(id)}>
        <span className={`fold-ico${colour ? '' : ' plain'}`}>{iconEl}</span>
        <span className="fold-name">{name}</span>
        <span className="fold-count">{count}</span>
        <span className="fold-chev">{Icon.chevRight}</span>
      </button>
      {open && <div className="fold-body">{children}</div>}
    </div>
  );
}

/**
 * Routines folded into their spaces, one open at a time, then "New space". Programmes have their
 * own section under their own label (`ProgrammeList`, design review step 4).
 */
function FoldedLists({
  spaces,
  routines,
  weeks,
  onNewRoutine,
}: {
  spaces: Space[];
  routines: Routine[];
  weeks?: WeekStart[];
  onNewRoutine: (spaceId: string) => void;
}) {
  const [open, setOpen] = useState<string | undefined>(lastOpen);
  const [newSpace, setNewSpace] = useState(false);
  const toggle = (id: string) => {
    lastOpen = open === id ? undefined : id;
    setOpen(lastOpen);
  };
  const known = new Set(spaces.map((s) => s.id));
  // Routines whose space has gone: shown together so none is lost from view.
  const orphans = routines.filter((r) => !known.has(r.spaceId));

  const routineRow = (r: Routine) => (
    <Link key={r.id} to={`/routine/${r.id}`} className="fold-item">
      <span className="fi-name">{r.name}</span>
      <span className="fi-meta">{weeksLabel(r, weeks)}</span>
    </Link>
  );

  return (
    <div className="fold-list">
      {spaces.map((s) => {
        const list = routines.filter((r) => r.spaceId === s.id);
        return (
          <Fold
            key={s.id}
            id={s.id}
            open={open === s.id}
            onToggle={toggle}
            name={s.name}
            count={list.length}
            iconEl={SpaceIcon[spaceIconOf(s)]}
            colour={displayColour(s.color)}
          >
            {list.map(routineRow)}
            <div className="fold-tail">
              <button type="button" className="fold-add" aria-label={`New routine in ${s.name}`} onClick={() => onNewRoutine(s.id)}>
                {Icon.plus}
              </button>
              <Link to={`/space/${s.id}`} className="fold-space" aria-label={`Open ${s.name}: its kit, colour and sessions`}>
                {Icon.more}
              </Link>
            </div>
          </Fold>
        );
      })}
      {orphans.length > 0 && (
        <Fold id="other" open={open === 'other'} onToggle={toggle} name="No space" count={orphans.length} iconEl={Icon.dash}>
          {orphans.map(routineRow)}
        </Fold>
      )}
      <button type="button" className="fold-head fold-new" onClick={() => setNewSpace(true)}>
        <span className="fold-ico plain">{Icon.plus}</span>
        <span className="fold-name">New space</span>
      </button>
      {newSpace && <SpaceForm onClose={() => setNewSpace(false)} />}
    </div>
  );
}

/** The programmes on the phone: one list card, each with its progress or "Active". */
function ProgrammeList({ programmes, workouts }: { programmes: Programme[]; workouts: Workout[] }) {
  if (!programmes.length) return <Note>Optional: a plan that changes week by week.</Note>;
  return (
    <div className="list prog-list">
      {programmes.map((p) => {
        const prog = programmeProgress(p, workouts);
        return (
          <Link key={p.id} to={`/programme/${p.id}`}>
            <span className="fi-name">{p.name}</span>
            <span className={`fi-meta${p.active ? ' ok' : ''}`}>{p.active ? 'Active' : `${prog.done} of ${prog.total}`}</span>
            {Icon.chevRight}
          </Link>
        );
      })}
    </div>
  );
}

/** The Plan tab: the week that repeats, then the routines, spaces and programmes behind it. */
export default function PlanScreen({
  embedded,
}: {
  /** The left column of the wide workspace, beside the routine being edited. */
  embedded?: boolean;
} = {}) {
  const nav = useNavigate();
  // In the workspace, the routine open beside this list.
  const { id: openId } = useParams();
  const { toast } = useFeedback();
  const today = useToday();
  const [tab, setTab] = useState<WeekLetter | undefined>(lastTab);
  const [onDay, setOnDay] = useState<{ routineId: string; day: number }>();
  // The day whose "+" was tapped, at each step: what kind, which routine, which exercise.
  const [askKind, setAskKind] = useState<number>();
  const [adding, setAdding] = useState<number>();
  const [pickingFor, setPickingFor] = useState<number>();
  const [making, setMaking] = useState<Making>();

  const data = useLiveQuery(async () => {
    const [spaces, routines, programmes, workouts, weeks] = await Promise.all([
      db.spaces.orderBy('order').toArray(),
      db.routines.toArray(),
      db.programmes.toArray(),
      db.workouts.where('status').anyOf('done', 'skipped').toArray(),
      getWeeks(),
    ]);
    return { spaces, routines, programmes, workouts, weeks };
  }, []);
  if (!data) return null;
  const { spaces, routines, programmes, workouts, weeks } = data;
  // Which week this one is, and the one in view. Without a Week B both are plain Week A.
  const current = weeks && letterOf(weekStart(today), weeks);
  const letter: WeekLetter = (current && (tab ?? current)) ?? 'A';
  const pickTab = (l: WeekLetter) => {
    lastTab = l;
    setTab(l);
  };
  const spaceById = new Map(spaces.map((s) => [s.id, s]));
  const spaceOrder = new Map(spaces.map((s, i) => [s.id, i]));
  const byDay = routinesByDay(routines, letter);
  // Single exercises are pieces on the week, but not listed with the routines.
  const sortedRoutines = routines.filter((r) => !r.single).sort(
    (a, b) => (spaceOrder.get(a.spaceId) ?? 99) - (spaceOrder.get(b.spaceId) ?? 99) || a.order - b.order || a.name.localeCompare(b.name),
  );
  const sortedProgrammes = [...programmes].sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
  const icon = (r: Routine) => ActivityIcon[activityOf(undefined, r, { space: spaceById.get(r.spaceId)?.name })];
  const chosen = onDay && routines.find((r) => r.id === onDay.routineId);

  /** Make something new: ask which space only when there is a choice. */
  const make = (m: Making) => {
    if (!spaces.length) {
      toast(embedded ? 'Add a space first, under Spaces below.' : 'Add a space first: New space, under Routines.');
      return;
    }
    if (spaces.length === 1) void create(m, spaces[0].id);
    else setMaking(m);
  };
  const create = async (m: Making, spaceId: string) => {
    setMaking(undefined);
    setAdding(undefined);
    setPickingFor(undefined);
    if (m.kind === 'single') await newSingleRoutine(m.exercise, spaceId, [m.day], letter);
    else if (m.kind === 'programme') nav(`/programme/${await newProgramme(spaceId)}`);
    else nav(`/routine/${await newRoutine(spaceId, m.day !== undefined ? [m.day] : undefined, letter)}`);
  };

  // The sheets are the same on the phone and in the wide workspace.
  const sheets = (
    <>
      {chosen && onDay && <OnDaySheet routine={chosen} day={onDay.day} letter={letter} onClose={() => setOnDay(undefined)} />}
      {askKind !== undefined && (
        <AddKindSheet
          day={askKind}
          onRoutine={() => {
            setAskKind(undefined);
            setAdding(askKind);
          }}
          onSingle={() => {
            setAskKind(undefined);
            setPickingFor(askKind);
          }}
          onClose={() => setAskKind(undefined)}
        />
      )}
      {pickingFor !== undefined && (
        <ExercisePicker
          title={`Add to ${DAYS[pickingFor]}`}
          // With one space, the kit it has is known; with more, the space is asked after.
          spaceId={spaces.length === 1 ? spaces[0].id : undefined}
          onClose={() => setPickingFor(undefined)}
          onPick={(exercise) => {
            const day = pickingFor;
            setPickingFor(undefined);
            make({ kind: 'single', day, exercise });
          }}
        />
      )}
      {adding !== undefined && (
        <AddToDaySheet
          day={adding}
          letter={letter}
          weeks={weeks}
          routines={sortedRoutines}
          spaces={spaces}
          onNew={(spaceId) => {
            const day = adding;
            setAdding(undefined);
            if (spaceId) void create({ kind: 'routine', day }, spaceId);
            else make({ kind: 'routine', day });
          }}
          onClose={() => setAdding(undefined)}
        />
      )}
      {making && (
        <SpacePick
          spaces={spaces}
          onPick={(id) => void create(making, id)}
          onClose={() => setMaking(undefined)}
        />
      )}
    </>
  );

  if (!embedded) {
    // The phone: the week as jigsaw pieces, then routines folded into their spaces.
    return (
      <Page title="Plan">
        <WeekTabs letter={letter} current={current} onPick={pickTab}>
          <JigsawWeek
            byDay={byDay}
            spaceById={spaceById}
            icon={icon}
            onPiece={(routineId, day) => setOnDay({ routineId, day })}
            onAdd={setAskKind}
          />
        </WeekTabs>
        <SectionTitle>Routines</SectionTitle>
        <FoldedLists
          spaces={spaces}
          routines={sortedRoutines}
          weeks={weeks}
          // A space's own "+" already knows the space, so nothing is asked.
          onNewRoutine={(spaceId) => void create({ kind: 'routine' }, spaceId)}
        />
        <SectionTitle
          action={
            <button className="add" aria-label="New programme" onClick={() => make({ kind: 'programme' })}>
              {Icon.plus}
            </button>
          }
        >
          Programmes
        </SectionTitle>
        <ProgrammeList programmes={sortedProgrammes} workouts={workouts} />
        {sheets}
      </Page>
    );
  }

  // The wide workspace keeps its list layout: the week, every routine, spaces, programmes.
  return (
    <aside className="ws-col ws-plan" aria-label="Plan">
      <div className="ws-head">
        <h2>Plan</h2>
      </div>
      <div className="content">
        <WeekTabs letter={letter} current={current} onPick={pickTab}>
          <div className="card flush plan-week">
            {byDay.map((list, day) => (
              <div key={day} className="plan-day">
                <span className="plan-dayname">{SHORT[day]}</span>
                <div className="plan-chips">
                  {list.map((r) => (
                    <button
                      key={r.id}
                      className="plan-chip paper"
                      style={{ ...paperStyle(spaceById.get(r.spaceId)?.color), ['--space' as string]: displayColour(spaceById.get(r.spaceId)?.color) }}
                      onClick={() => setOnDay({ routineId: r.id, day })}
                    >
                      {icon(r)}
                      <span>{r.name}</span>
                    </button>
                  ))}
                  {!list.length && <span className="plan-rest">Rest</span>}
                </div>
                <button className="icon-btn" aria-label={`Add to ${DAYS[day]}`} onClick={() => setAskKind(day)}>
                  {Icon.plus}
                </button>
              </div>
            ))}
          </div>
        </WeekTabs>

        <SectionTitle
          action={
            <button className="add" aria-label="New routine" onClick={() => make({ kind: 'routine' })}>
              {Icon.plus}
            </button>
          }
        >
          Routines
        </SectionTitle>
        <div className="card flush">
          {sortedRoutines.map((r) => {
            const space = spaceById.get(r.spaceId);
            return (
              <Link
                key={r.id}
                to={`/routine/${r.id}`}
                className={`row${r.id === openId ? ' selected' : ''}`}
                aria-current={r.id === openId ? 'page' : undefined}
                style={{ ['--space' as string]: displayColour(space?.color) }}
              >
                <span className="space-ico">{icon(r)}</span>
                <div className="grow">
                  <div className="title">{r.name}</div>
                  <div className="sub">{[weeksLabel(r, weeks) || 'Not on the week', space?.name].filter(Boolean).join(' · ')}</div>
                </div>
                {Icon.chevRight}
              </Link>
            );
          })}
          {!sortedRoutines.length && <div className="empty">No routines yet. A routine is a session you repeat.</div>}
        </div>

        <SpacesSection />

        <SectionTitle
          action={
            <button className="add" aria-label="New programme" onClick={() => make({ kind: 'programme' })}>
              {Icon.plus}
            </button>
          }
        >
          Programmes
        </SectionTitle>
        <div className="card flush">
          {sortedProgrammes.map((p) => {
            const prog = programmeProgress(p, workouts);
            return (
              <Link key={p.id} to={`/programme/${p.id}`} className="row" style={{ ['--space' as string]: displayColour(spaceById.get(p.spaceId)?.color) }}>
                <span className="dot" />
                <div className="grow">
                  <div className="title">{p.name}</div>
                  <div className="sub">
                    {p.weeks} weeks · {prog.done} of {prog.total} done
                  </div>
                </div>
                {p.active && <span className="badge ok">Active</span>}
                {Icon.chevRight}
              </Link>
            );
          })}
          {!programmes.length && (
            <div className="empty">Optional: a plan that changes week by week.</div>
          )}
        </div>
        {sheets}
      </div>
    </aside>
  );
}
