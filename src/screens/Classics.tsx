import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/schema';
import { CLASSICS } from '../data/routines';
import { addClassic } from '../actions';
import { ActivityIcon } from '../icons';
import { Chips, Icon, Page, SectionTitle, useBusy, useFeedback } from '../ui';

/** The classic routines that come with the app. `?space=` remembers the space it was opened from. */
export function ClassicList() {
  const [params] = useSearchParams();
  const space = params.get('space');
  return (
    <Page title="Classic routines" back>
      <div className="card flush">
        {CLASSICS.map((c) => (
          <Link key={c.key} to={`/classics/${c.key}${space ? `?space=${space}` : ''}`} className="row">
            <span className="space-ico">{ActivityIcon[c.activity]}</span>
            <div className="grow">
              <div className="title">{c.name}</div>
              <div className="sub">{c.sub}</div>
            </div>
            {Icon.chevRight}
          </Link>
        ))}
      </div>
    </Page>
  );
}

/** One classic: what is in it, and a button that puts a copy in a space. */
export function ClassicScreen() {
  const { key = '' } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { toast } = useFeedback();
  const { busy, run } = useBusy();
  const spaces = useLiveQuery(() => db.spaces.orderBy('order').toArray(), []);
  const [picked, setPicked] = useState(params.get('space') ?? undefined);
  const classic = CLASSICS.find((c) => c.key === key);
  if (!spaces) return null;
  if (!classic) {
    return (
      <Page title="Classic routines" back="/classics">
        <div className="empty">This routine no longer exists.</div>
      </Page>
    );
  }
  const space = spaces.find((s) => s.id === picked) ?? spaces[0];
  // With no space yet, one called Home is made (`ensureSpace`).
  const where = space?.name ?? 'Home';
  const add = run(async () => {
    const { spaceId, routineIds } = await addClassic(classic, space?.id);
    toast(`Added to ${where}`);
    nav(routineIds.length === 1 ? `/routine/${routineIds[0]}` : `/space/${spaceId}`, { replace: true });
  });

  return (
    <Page title={classic.name} back>
      <p className="muted" style={{ marginTop: -8 }}>{classic.how}</p>
      {classic.sessions.map((s) => (
        <div key={s.name} style={{ display: 'contents' }}>
          {classic.sessions.length > 1 && <SectionTitle>{s.name}</SectionTitle>}
          <div className="card flush">
            {s.items.map((i) => (
              <div key={i.exercise} className="row">
                <div className="grow">
                  <div className="title">{i.exercise}</div>
                </div>
                <span className="sub">{i.sets} × {i.reps}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      {spaces.length > 1 && (
        <Chips options={spaces.map((s) => s.id)} value={space?.id} onChange={(id) => id && setPicked(id)} label={(id) => spaces.find((s) => s.id === id)?.name ?? ''} />
      )}
      <button className="btn primary block" disabled={busy} onClick={() => void add()}>
        Add a copy to {where}
      </button>
    </Page>
  );
}
