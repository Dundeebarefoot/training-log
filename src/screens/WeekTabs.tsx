import { useState, type ReactNode } from 'react';
import { addWeekB, removeWeekB, switchWeek } from '../actions';
import { WEEK_LETTERS, type WeekLetter } from '../lib/weeks';
import { Icon, Sheet, useFeedback } from '../ui';

/**
 * Plan's week as a folder with tabs (docs/plans/week-a-b.md). With one week: a "Week" tab and a
 * "+" that adds Week B. With two: a tab for each, and on the right either "This week" or a button
 * that makes the tab in view this week's.
 */
export function WeekTabs({
  letter,
  current,
  onPick,
  children,
}: {
  /** The tab in view. */
  letter: WeekLetter;
  /** Which week this one is, or undefined when there is no Week B. */
  current?: WeekLetter;
  onPick: (letter: WeekLetter) => void;
  /** The seven days. */
  children: ReactNode;
}) {
  const { toast, confirm } = useFeedback();
  const [menu, setMenu] = useState(false);

  const add = async () => {
    await addWeekB();
    onPick('B');
    toast('Week B starts as a copy of Week A.');
  };
  const remove = async () => {
    setMenu(false);
    const ok = await confirm({
      title: 'Remove Week B?',
      body: 'Every week will be Week A. Routines and logged sessions are kept.',
      action: 'Remove Week B',
      danger: true,
    });
    if (!ok) return;
    await removeWeekB();
    onPick('A');
  };

  return (
    <div className="week-folder">
      <div className="week-tabs">
        {current ? (
          <>
            {WEEK_LETTERS.map((l) => (
              <button key={l} type="button" className={`week-tab${l === letter ? ' on' : ''}`} aria-pressed={l === letter} onClick={() => onPick(l)}>
                Week {l}
              </button>
            ))}
            <span className="week-tabs-end">
              {letter === current ? (
                <span className="week-now">This week</span>
              ) : (
                <button type="button" className="week-use" onClick={() => void switchWeek(letter)}>
                  Use now
                </button>
              )}
              <button type="button" className="icon-btn" aria-label="Week options" onClick={() => setMenu(true)}>
                {Icon.more}
              </button>
            </span>
          </>
        ) : (
          <>
            <h2 className="week-tab on">Week</h2>
            <button type="button" className="week-tab" aria-label="Add Week B" onClick={() => void add()}>
              {Icon.plus}
            </button>
          </>
        )}
      </div>
      {children}
      {menu && (
        <Sheet title="Week A and Week B" onClose={() => setMenu(false)}>
          <button className="btn ghost danger block" onClick={() => void remove()}>
            Remove Week B
          </button>
        </Sheet>
      )}
    </div>
  );
}
