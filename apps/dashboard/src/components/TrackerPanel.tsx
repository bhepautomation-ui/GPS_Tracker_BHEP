import { IconSearch } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { Freshness, TrackerFilter, TrackerSnapshot } from '../domain/types';

const FRESHNESS_LABEL: Record<Freshness, string> = {
  fresh: 'Fresh', delayed: 'Delayed', stale: 'Stale', offline: 'Offline', critical: 'Critical',
};

type Chip = { label: string; patch: Partial<TrackerFilter>; active: (f: TrackerFilter) => boolean };
const CHIPS: Chip[] = [
  { label: 'Semua', patch: { categoryId: 'all', status: 'all' }, active: (f) => f.categoryId === 'all' && f.status === 'all' },
  { label: 'UCC 200K', patch: { categoryId: 'UCC 200K', status: 'all' }, active: (f) => f.categoryId === 'UCC 200K' },
  { label: 'UCC 100K', patch: { categoryId: 'UCC 100K', status: 'all' }, active: (f) => f.categoryId === 'UCC 100K' },
  { label: 'Bermasalah', patch: { status: 'issues' }, active: (f) => f.status === 'issues' },
];

export function TrackerPanel() {
  const { trackers, totalCount, filter, selectedBib, actions } = useDashboard();
  return (
    <aside className="panel panel--tracker">
      <div className="panel__head">
        <div className="panel__title">
          <h2>Tracker</h2>
          <span className="count">{trackers.length}/{totalCount}</span>
        </div>
        <div className="field">
          <IconSearch />
          <input
            className="input" type="search" placeholder="Cari BIB atau nama…" aria-label="Cari tracker"
            value={filter.query}
            onChange={(e) => actions.setFilter({ query: e.target.value })}
          />
        </div>
        <div className="chips" role="group" aria-label="Filter tracker">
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
            Tidak ada tracker cocok. Tekan Play atau ubah filter.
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
          <span>{t.speedKmh} km/j</span>
        </span>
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
