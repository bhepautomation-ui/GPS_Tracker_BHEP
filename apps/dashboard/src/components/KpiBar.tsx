import { IconRadio, IconOffline, IconRoute, IconSiren, IconFlag } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { DashboardKpi } from '../domain/types';

type Cell = { key: keyof DashboardKpi; label: string; icon: (p: { className?: string }) => JSX.Element; tone: string };
const cells: Cell[] = [
  { key: 'online', label: 'Online', icon: IconRadio, tone: 'accent' },
  { key: 'delayedOffline', label: 'Delayed / Offline', icon: IconOffline, tone: 'warn' },
  { key: 'offRoute', label: 'Off-route', icon: IconRoute, tone: 'warn' },
  { key: 'emergency', label: 'Emergency', icon: IconSiren, tone: 'crit' },
  { key: 'finished', label: 'Finished', icon: IconFlag, tone: '' },
];

export function KpiBar() {
  const { kpis } = useDashboard();
  return (
    <div className="kpi" role="group" aria-label="Ringkasan KPI">
      {cells.map(({ key, label, icon: Icon, tone }) => (
        <div key={key} className={`kpi__cell ${tone ? `kpi--${tone}` : ''}`}>
          <span className="kpi__label"><Icon /> {label}</span>
          <span className="kpi__value">
            {kpis[key]}
            {key === 'online' && <small> / {kpis.total}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}
