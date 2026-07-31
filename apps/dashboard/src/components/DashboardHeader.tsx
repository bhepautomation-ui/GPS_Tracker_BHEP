import { IconSatellite, IconPanel } from './icons';
import { useDashboard } from '../state/dashboardContext';

const EVENT_NAME = 'Meridian Divide · Grand Traverse · Demo Event';

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return [hh, mm, ss].map((n) => String(n).padStart(2, '0')).join(':');
}

export function DashboardHeader({ onToggleAlerts }: { onToggleAlerts: () => void }) {
  const { status, virtualTimeMs } = useDashboard();
  const live = status === 'running';
  return (
    <header className="header">
      <span className="header__brand"><IconSatellite /> GPS Tracker</span>
      <span className="header__sep" />
      <span className="header__event">{EVENT_NAME}</span>
      <span className="header__spacer" />
      <div className="header__clock">
        {formatClock(virtualTimeMs)}
        <small>Event time</small>
      </div>
      <span className="header__sep" />
      <span className="rt">
        <span className={`sdot ${live ? 'sdot--fresh' : 'sdot--offline'}`} />
        {live ? 'Simulation active' : 'Idle'}
      </span>
      <button className="btn btn--icon drawer-toggle" aria-label="Show alerts" onClick={onToggleAlerts}>
        <IconPanel />
      </button>
    </header>
  );
}
