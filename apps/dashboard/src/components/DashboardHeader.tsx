import { IconSatellite, IconPanel } from './icons';

type Props = {
  eventName: string;
  virtualClock: string;
  live: boolean;
  onToggleAlerts: () => void;
};

export function DashboardHeader({ eventName, virtualClock, live, onToggleAlerts }: Props) {
  return (
    <header className="header">
      <span className="header__brand"><IconSatellite /> GPS Tracker</span>
      <span className="header__sep" />
      <span className="header__event">{eventName}</span>
      <span className="header__spacer" />
      <div className="header__clock">
        {virtualClock}
        <small>Waktu Event</small>
      </div>
      <span className="header__sep" />
      <span className="rt">
        <span className={`sdot ${live ? 'sdot--fresh' : 'sdot--offline'}`} />
        {live ? 'Simulasi aktif' : 'Idle'}
      </span>
      <button className="btn btn--icon drawer-toggle" aria-label="Tampilkan peringatan" onClick={onToggleAlerts}>
        <IconPanel />
      </button>
    </header>
  );
}
