import { useDashboard } from '../state/dashboardContext';

export function TrackerDetailPanel() {
  const { trackers, selectedBib, actions, routes, isSimulation } = useDashboard();
  const tracker = trackers.find((item) => item.bib === selectedBib);
  if (!tracker) return null;
  const checkpoints = routes
    .filter((route) => !route.categoryName || route.categoryName === tracker.categoryName)
    .flatMap((route) => route.checkpoints);
  const updated = Number.isFinite(tracker.lastUpdateS) ? `${Math.round(tracker.lastUpdateS)} sec ago` : 'No location yet';
  return <aside className="tracker-detail" aria-label={`Tracker details ${tracker.bib}`}>
    <button className="btn btn--icon tracker-detail__close" onClick={() => actions.select(null)} aria-label="Close tracker details">×</button>
    <p className="eyebrow">Selected tracker</p>
    <h2>{tracker.bib} · {tracker.name}</h2>
    <p className="tracker-detail__category">{tracker.categoryName}</p>
    <dl className="tracker-detail__grid">
      <div><dt>Freshness</dt><dd><span className={`sdot sdot--${tracker.freshness}`} /> {tracker.freshness}</dd></div>
      <div><dt>Update</dt><dd>{updated}</dd></div>
      <div><dt>Speed</dt><dd>{tracker.speedKmh.toFixed(1)} km/h</dd></div>
      <div><dt>Battery</dt><dd>{tracker.battery}%</dd></div>
      <div><dt>Progress</dt><dd>{Math.round(tracker.progress * 100)}%</dd></div>
      <div><dt>Result</dt><dd>{tracker.resultStatus}</dd></div>
    </dl>
    {checkpoints.length > 0 && <div className="tracker-detail__checkpoints">
      <p className="eyebrow">Manual checkpoint</p>
      {checkpoints.map((checkpoint) => <button key={checkpoint.id} className="btn" onClick={() => void actions.verifyCheckpoint(tracker.id, checkpoint.id)}>
        Verify {checkpoint.name}{isSimulation ? ' (demo)' : ''}
      </button>)}
    </div>}
    {tracker.offRoute && <p className="tracker-detail__issue">Attention required: off-route.</p>}
  </aside>;
}
