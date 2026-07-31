import { useDashboard } from '../state/dashboardContext';
import { trackerDetail } from '../domain/trackerDetail';
import { TrackerDetailCard } from './TrackerDetailCard';

export function TrackerDetailPanel() {
  const { trackers, selectedBib, actions, routes, isSimulation } = useDashboard();
  const tracker = trackers.find((item) => item.bib === selectedBib);
  if (!tracker) return null;
  const route = routes.find((r) => !r.categoryName || r.categoryName === tracker.categoryName) ?? routes[0];
  if (!route) return null;
  const detail = trackerDetail(tracker, trackers, route);

  const checkpoints = route.checkpoints;
  const footer = checkpoints.length > 0 ? (
    <div className="detail-card__checkpoints">
      <p className="eyebrow">Manual checkpoint</p>
      {checkpoints.map((checkpoint) => (
        <button key={checkpoint.id} className="btn" onClick={() => void actions.verifyCheckpoint(tracker.id, checkpoint.id)}>
          Verify {checkpoint.name}{isSimulation ? ' (demo)' : ''}
        </button>
      ))}
    </div>
  ) : undefined;

  return <TrackerDetailCard detail={detail} onClose={() => actions.select(null)} footer={footer} />;
}
