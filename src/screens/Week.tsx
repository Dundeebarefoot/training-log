import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/schema';
import { scheduleWeek, type WeekCell } from '../db/queries';
import { addDays, parseIso, weekRangeLabel, weekStart, weekdayIndex } from '../lib/dates';
import { activityLabel, activityOf } from '../lib/activities';
import { getWeeks } from '../actions';
import { weekTitle } from '../lib/weeks';
import { useToday } from '../useToday';
import { ActivityIcon } from '../icons';
import { Icon } from '../ui';
import { displayColour } from '../lib/colours';
import { paperStyle, tiltFor } from '../lib/paper';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** How far the week in view is from this one, in words. */
function weekWord(offset: number): string {
  if (offset === 0) return 'this week';
  if (offset === 1) return 'next week';
  if (offset === -1) return 'last week';
  return offset > 0 ? `in ${offset} weeks` : `${-offset} weeks ago`;
}

const STATE_WORD: Record<WeekCell['state'], string> = { open: '', done: ', done', skipped: ', skipped', resume: ', in progress' };

/** What sits on the right of a block: a tick when done, a dash when skipped, the dot while in progress. */
function BlockMark({ state }: { state: WeekCell['state'] }) {
  if (state === 'done') return <span className="wb-mark done">{Icon.check}</span>;
  if (state === 'skipped') return <span className="wb-mark skipped">{Icon.dash}</span>;
  if (state === 'resume') return <span className="live" />;
  return null;
}

/**
 * The week page (`/week`): Monday to Sunday of the real week, one row per day. Each routine on a
 * day is a straight block: tinted in its space's colour once done, outlined while still to do,
 * dashed when skipped. A day with nothing on is a quiet "Rest" line. The arrows step a week at a
 * time. Things off the schedule (gym pass, a route, a space) are in Today's "+".
 */
export default function Week() {
  const today = useToday();
  const [offset, setOffset] = useState(0);

  const data = useLiveQuery(async () => {
    const [spaces, routines, workouts, weeks] = await Promise.all([
      db.spaces.orderBy('order').toArray(),
      db.routines.toArray(),
      db.workouts.toArray(),
      getWeeks(),
    ]);
    return { spaces, routines, workouts, weeks };
  }, []);

  if (!data) return null;
  const { spaces, routines, workouts, weeks } = data;
  const spaceById = new Map(spaces.map((s) => [s.id, s]));
  const monday = addDays(weekStart(today), offset * 7);
  const week = scheduleWeek(routines, workouts, monday, weeks);
  const todayIndex = offset === 0 ? weekdayIndex(today) : -1;
  const anything = routines.some((r) => r.days?.length || (weeks && r.daysB?.length));

  const range = weekRangeLabel(monday);
  return (
    <>
      <header className="header week-head">
        <Link to="/" className="icon-btn" aria-label="Back">
          {Icon.back}
        </Link>
        <div className="titles">
          <h1>{weekTitle(monday, weeks)}</h1>
          <p className="week-range">{offset === 0 ? range : `${range} · ${weekWord(offset)}`}</p>
        </div>
        <div className="week-arrows">
          <button className="icon-btn" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)}>
            {Icon.back}
          </button>
          <button className="icon-btn" aria-label="Next week" onClick={() => setOffset((o) => o + 1)}>
            {Icon.chevRight}
          </button>
        </div>
      </header>
      <main className="content">
        {/* With nothing set to repeat, the seven days are all Rest; this says where to change that. */}
        {!anything && (
          <p className="week-hint">
            Set repeat days in{' '}
            <Link className="link" to="/plan">
              Plan
            </Link>
            .
          </p>
        )}

        <div className="week-rows">
          {week.map((cells, day) => {
            const date = addDays(monday, day);
            const isToday = day === todayIndex;
            const rest = !cells.length;
            const label = `${DAY_NAMES[day]} ${parseIso(date).getDate()}${isToday ? ', today' : ''}${rest ? ', rest' : ''}`;
            return (
              <section key={day} className={`wk-row${isToday ? ' today' : ''}${rest ? ' wk-rest' : ''}`} aria-label={label}>
                <h2 className="wk-date" aria-hidden="true">
                  <span>{DAY_NAMES[day].slice(0, 3)}</span>
                  <b>{parseIso(date).getDate()}</b>
                </h2>
                {rest ? (
                  // Nothing scheduled: a quiet line. Not a link; the schedule changes in Plan.
                  <div className="wk-rest-line">
                    {ActivityIcon.rest}
                    Rest
                  </div>
                ) : (
                  <div className={`wk-blocks${cells.length > 1 ? ' two' : ''}`}>
                    {cells.map((c) => {
                      const space = spaceById.get(c.routine.spaceId);
                      const a = activityOf(undefined, c.routine, { space: space?.name });
                      // A small post-it in its space's paper: the space as its tag, the name, and
                      // its mark. Done and skipped are crossed through (docs/plans/warmer-look.md).
                      const crossed = c.state === 'done' || c.state === 'skipped';
                      return (
                        <Link
                          key={c.routine.id}
                          to={`/day/${date}/${c.routine.id}`}
                          className={`wk-block postit ${c.state}${crossed ? ' done' : ''}`}
                          style={{
                            ...paperStyle(space?.color),
                            ['--space' as string]: displayColour(space?.color),
                            ['--tilt' as string]: `${tiltFor(`${date}${c.routine.id}`)}deg`,
                          }}
                          aria-label={`${c.routine.name}, ${activityLabel(a)}${STATE_WORD[c.state]}`}
                        >
                          <span className="wb-text">
                            {space && <span className="postit-tag">{space.name}</span>}
                            <b className="postit-title">{c.routine.name}</b>
                          </span>
                          <BlockMark state={c.state} />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}
