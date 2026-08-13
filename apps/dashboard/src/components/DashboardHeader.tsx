import { IconSatellite, IconPanel } from './icons';
import { useDashboard } from '../state/dashboardContext';

const DEMO_EVENT = 'Meridian Divide · Grand Traverse';

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return [hh, mm, ss].map((n) => String(n).padStart(2, '0')).join(':');
}

export function DashboardHeader({ onToggleAlerts }: { onToggleAlerts: () => void }) {
  const { status, virtualTimeMs, isSimulation, totalCount } = useDashboard();
  // Never present demo identity/state as live: the event name and status text depend on the mode.
  const eventLabel = isSimulation ? DEMO_EVENT : 'Live event';
  const ok = isSimulation ? status === 'running' : totalCount > 0;
  const stateText = isSimulation ? (status === 'running' ? 'Simulation active' : 'Idle') : (totalCount > 0 ? 'Live' : 'Awaiting data');
  return (
    <header className="header">
      {/* Brand lives in the persistent SiteNav above — this bar carries event context only. */}
      <span className="header__brand"><IconSatellite /> Race Control</span>
      <span className="header__sep" />
      <span className="header__event">{eventLabel}</span>
      <span className={`header__mode header__mode--${isSimulation ? 'sim' : 'live'}`}>{isSimulation ? 'SIMULATION' : 'LIVE'}</span>
      <span className="header__spacer" />
      <div className="header__clock">
        {formatClock(virtualTimeMs)}
        <small>Event time</small>
      </div>
      <span className="header__sep" />
      <span className="rt">
        <span className={`sdot ${ok ? 'sdot--fresh' : 'sdot--offline'}`} />
        {stateText}
      </span>
      <button className="btn btn--icon drawer-toggle" aria-label="Show alerts" onClick={onToggleAlerts}>
        <IconPanel />
      </button>
    </header>
  );
}
