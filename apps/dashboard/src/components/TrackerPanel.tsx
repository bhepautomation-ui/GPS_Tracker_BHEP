import { IconSearch } from './icons';
import { FRESHNESS_LABEL, sampleTrackers, type SampleTracker } from './sampleData';

type Props = {
  selectedBib: string | null;
  onSelect: (bib: string) => void;
};

const FILTERS = ['Semua', 'UCC 200K', 'UCC 100K', 'Bermasalah'];

// Task 2: daftar statis + kontrol filter/search (visual). Data live & filter aktif di Task 7.
export function TrackerPanel({ selectedBib, onSelect }: Props) {
  const trackers = sampleTrackers;
  return (
    <aside className="panel panel--tracker">
      <div className="panel__head">
        <div className="panel__title">
          <h2>Tracker</h2>
          <span className="count">{trackers.length} aktif</span>
        </div>
        <div className="field">
          <IconSearch />
          <input className="input" type="search" placeholder="Cari BIB atau nama…" aria-label="Cari tracker" />
        </div>
        <div className="chips" role="group" aria-label="Filter kategori">
          {FILTERS.map((f, i) => (
            <button key={f} className="chip-btn" aria-pressed={i === 0}>{f}</button>
          ))}
        </div>
      </div>
      <div className="panel__body">
        <div className="tlist">
          {trackers.map((t) => (
            <TrackerRow key={t.bib} t={t} selected={t.bib === selectedBib} onSelect={() => onSelect(t.bib)} />
          ))}
        </div>
      </div>
    </aside>
  );
}

function TrackerRow({ t, selected, onSelect }: { t: SampleTracker; selected: boolean; onSelect: () => void }) {
  return (
    <button className="trow" aria-selected={selected} onClick={onSelect}>
      <span className="trow__bib">{t.bib}</span>
      <span>
        <span className="trow__name">{t.name}</span>
        <span className="trow__meta">
          <span>{t.category}</span>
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
