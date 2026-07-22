import { IconRadio, IconOffline, IconRoute, IconSiren, IconFlag } from './icons';

export type Kpis = {
  online: number; total: number; delayedOffline: number;
  offRoute: number; emergency: number; finished: number;
};

const cells = [
  { key: 'online', label: 'Online', icon: IconRadio, tone: 'accent' },
  { key: 'delayedOffline', label: 'Delayed / Offline', icon: IconOffline, tone: 'warn' },
  { key: 'offRoute', label: 'Off-route', icon: IconRoute, tone: 'warn' },
  { key: 'emergency', label: 'Emergency', icon: IconSiren, tone: 'crit' },
  { key: 'finished', label: 'Finished', icon: IconFlag, tone: '' },
] as const;

export function KpiBar({ kpis }: { kpis: Kpis }) {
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
