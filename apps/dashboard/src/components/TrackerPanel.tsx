import { IconSearch } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { Freshness, TrackerFilter, TrackerSnapshot } from '../domain/types';

const FRESHNESS_LABEL: Record<Freshness, string> = {
  fresh: 'Fresh', delayed: 'Delayed', stale: 'Stale', offline: 'Offline', critical: 'Critical',
};

type Chip = { label: string; patch: Partial<TrackerFilter>; active: (f: TrackerFilter) => boolean };
const CHIPS: Chip[] = [
  { label: 'All', patch: { categoryId: 'all', status: 'all' }, active: (f) => f.categoryId === 'all' && f.status === 'all' },
  { label: 'Solo', patch: { categoryId: 'Solo', status: 'all' }, active: (f) => f.categoryId === 'Solo' },
  { label: 'Pairs', patch: { categoryId: 'Pairs', status: 'all' }, active: (f) => f.categoryId === 'Pairs' },
  { label: 'Crew', patch: { categoryId: 'Crew', status: 'all' }, active: (f) => f.categoryId === 'Crew' },
  { label: 'Issues', patch: { status: 'issues' }, active: (f) => f.status === 'issues' },
];

export function TrackerPanel() {
  const { trackers, totalCount, filter, selectedBib, actions } = useDashboard();
  return (
    <aside className="panel panel--tracker" aria-label="Tracker list">
      <div className="panel__head">
        <div className="panel__title">
          <h2>Tracker</h2>
          <span className="count">{trackers.length}/{totalCount}</span>
        </div>
        <div className="field">
          <IconSearch />
          <input
            className="input" type="search" placeholder="Search BIB, name, or device…" aria-label="Search trackers"
            value={filter.query}
            onChange={(e) => actions.setFilter({ query: e.target.value })}
          />
        </div>
        <div className="chips" role="group" aria-label="Tracker filters">
          {CHIPS.map((c) => (
            <button key={c.label} className="chip-btn" aria-pressed={c.active(filter)} onClick={() => actions.setFilter(c.patch)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="panel__body">
        {trackers.length === 0 ? (
          <p className="placeholder" style={{ padding: '12px 4px', color: 'var(--text-faint)', fontSize: 13 }}>
            No matching trackers. Press Play or change the filters.
          </p>
        ) : (
          <div className="tlist">
            {trackers.map((t) => (
              <TrackerRow key={t.id} t={t} selected={t.bib === selectedBib} onSelect={() => actions.select(t.bib)} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

function TrackerRow({ t, selected, onSelect }: { t: TrackerSnapshot; selected: boolean; onSelect: () => void }) {
  return (
    <button className="trow" aria-selected={selected} onClick={onSelect}>
      <span className="trow__bib">{t.bib}</span>
      <span>
        <span className="trow__name">{t.name}{t.offRoute && ' · off-route'}</span>
        <span className="trow__meta">
          <span>{t.categoryName}</span>
          {t.deviceIdentifier && <span>{t.deviceIdentifier}</span>}
          <span>{t.speedKmh} km/h · {Math.round(t.progress * 100)}%</span>
        </span>
        <span className="trow__progress" aria-label={`Progress ${Math.round(t.progress * 100)} percent`}><i style={{ width: `${Math.round(t.progress * 100)}%` }} /></span>
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
        <span className="trow__status">
          <span className={`sdot sdot--${t.freshness}`} />
          <span className="trow__batt">{FRESHNESS_LABEL[t.freshness]}</span>
        </span>
        <span className="trow__batt">{t.battery}%</span>
      </span>
    </button>
  );
}
