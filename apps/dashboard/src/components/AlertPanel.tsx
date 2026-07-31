import { useDashboard } from '../state/dashboardContext';
import type { Alert, AlertKind, AlertState } from '../domain/types';

const KIND_LABEL: Record<AlertKind, string> = {
  off_route: 'Off-route', emergency: 'Emergency Medical', offline: 'Offline', telemetry_delay: 'Telemetry delay',
};
const WF_LABEL: Record<AlertState, string> = {
  new: 'New', acknowledged: 'Ack', in_progress: 'In Progress', resolved: 'Resolved',
};

function clock(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function AlertPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { alerts } = useDashboard();
  const unresolved = alerts.filter((a) => a.state !== 'resolved').length;
  return (
    <aside className={`panel panel--alerts ${open ? 'is-open' : ''}`} aria-label="Operational alerts">
      <div className="panel__head">
        <div className="panel__title">
          <h2>Alerts</h2>
          <span className="count">{unresolved} unresolved</span>
          <button className="btn btn--icon drawer-toggle" aria-label="Close alerts" onClick={onClose} style={{ marginLeft: 8 }}>✕</button>
        </div>
      </div>
      <div className="panel__body">
        {alerts.length === 0 ? (
          <p className="placeholder" style={{ padding: '12px 4px', color: 'var(--text-faint)', fontSize: 13 }}>
            No alerts yet. Select a tracker and trigger Off-route / Emergency to try it.
          </p>
        ) : (
          <div className="alist">
            {alerts.map((a) => <AlertCard key={a.id} a={a} />)}
          </div>
        )}
      </div>
    </aside>
  );
}

function nextAction(state: AlertState): { state: AlertState; label: string } | null {
  if (state === 'new') return { state: 'acknowledged', label: 'Ack' };
  if (state === 'acknowledged') return { state: 'in_progress', label: 'Handle' };
  if (state === 'in_progress') return { state: 'resolved', label: 'Resolve' };
  return null;
}

function AlertCard({ a }: { a: Alert }) {
  const { actions } = useDashboard();
  const action = nextAction(a.state);
  return (
    <article className={`alert alert--${a.severity}`}>
      <div className="alert__top">
        <span className="alert__kind">{KIND_LABEL[a.kind]}</span>
        <span className="alert__time">{clock(a.createdAtMs)}</span>
      </div>
      <p className="alert__msg">{a.message}</p>
      <div className="alert__foot">
        <span className={`wf wf--${a.state}`}>{WF_LABEL[a.state]}</span>
        {a.state === 'new' && <button className="btn" onClick={() => void actions.assignAlertToSelf(a.id)}>Take</button>}
        {action && <button className="btn" onClick={() => void actions.transitionAlert(a.id, action.state)}>
          {action.label}
        </button>}
      </div>
    </article>
  );
}
