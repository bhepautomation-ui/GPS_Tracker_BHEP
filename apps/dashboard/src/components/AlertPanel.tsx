import { sampleAlerts, WF_LABEL, type SampleAlert } from './sampleData';

type Props = { open: boolean; onClose: () => void };

// Task 2: panel + kartu alert statis. Trigger insiden & transisi workflow di Task 9.
export function AlertPanel({ open, onClose }: Props) {
  const alerts = sampleAlerts;
  const unresolved = alerts.filter((a) => a.state !== 'resolved').length;
  return (
    <aside className={`panel panel--alerts ${open ? 'is-open' : ''}`} aria-label="Peringatan operasional">
      <div className="panel__head">
        <div className="panel__title">
          <h2>Peringatan</h2>
          <span className="count">{unresolved} belum selesai</span>
          <button className="btn btn--icon drawer-toggle" aria-label="Tutup peringatan" onClick={onClose} style={{ marginLeft: 8 }}>✕</button>
        </div>
      </div>
      <div className="panel__body">
        <div className="alist">
          {alerts.map((a) => <AlertCard key={a.id} a={a} />)}
        </div>
      </div>
    </aside>
  );
}

function AlertCard({ a }: { a: SampleAlert }) {
  return (
    <article className={`alert alert--${a.severity}`}>
      <div className="alert__top">
        <span className="alert__kind">{a.kind}</span>
        <span className="alert__time">{a.at}</span>
      </div>
      <p className="alert__msg">BIB {a.bib} · {a.message}</p>
      <div className="alert__foot">
        <span className={`wf wf--${a.state}`}>{WF_LABEL[a.state]}</span>
      </div>
    </article>
  );
}
