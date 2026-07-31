import type { RichDetail } from '../domain/trackerDetail';
import { ordinal, km, kmh, duration, seenAgo } from '../domain/trackerDetail';

// Presentational rich card — reused by Race Control and (later) the public map.
export function TrackerDetailCard({ detail, onClose, footer }: {
  detail: RichDetail; onClose?: () => void; footer?: React.ReactNode;
}) {
  const d = detail;
  const maps = `https://www.google.com/maps?q=${d.position.lat},${d.position.lng}`;
  const pct = (v: number) => `${Math.round(v)}%`;
  return <aside className="detail-card" aria-label={`Tracker details ${d.bib}`}>
    {onClose && <button className="btn btn--icon detail-card__close" onClick={onClose} aria-label="Close tracker details">×</button>}
    <header className="detail-card__head">
      <p className="eyebrow">{ordinal(d.rank)} of {d.peers} · {d.category}</p>
      <h2>{d.name}</h2>
      <p className="detail-card__sub">
        Start #{d.startNo ?? d.bib} · <span className="sdot-inline"><i className={`sdot sdot--${d.freshness}`} /> {d.deviceModel}</span>
      </p>
      <p className="detail-card__sub">Seen: {seenAgo(d.seenSeconds)} · <a href={maps} target="_blank" rel="noreferrer">Google Maps</a></p>
    </header>

    {d.nextCp && <p className="detail-card__next">Next CP: <strong>{d.nextCp.name}</strong> in {km(d.nextCp.distanceToKm)} <span>(ETA ~{duration(d.nextCp.etaHours)})</span></p>}

    <dl className="detail-card__grid">
      <Row label="Distance On Track" value={`${km(d.distanceOnTrackKm)} (${pct(d.progressPct)})`} />
      <Row label="Distance To Go" value={`${km(d.distanceToGoKm)} (${pct(100 - d.progressPct)})`} />
      <Row label="Daily AVG" value={km(d.dailyAvgKm)} />
      {d.distanceToLeaderKm != null && <Row label="To leader" value={km(d.distanceToLeaderKm)} />}
      {d.distanceToNextKm != null && <Row label="To next" value={km(d.distanceToNextKm)} />}
      <Row label="Speed On Track" value={kmh(d.speedOnTrackKmh)} />
      <Row label="AVG Moving Speed" value={kmh(d.avgMovingSpeedKmh)} />
      <Row label="AVG Route Speed" value={kmh(d.avgRouteSpeedKmh)} />
      <Row label="ETA" value={`~${duration(d.etaFinishHours)}`} />
      <Row label="Moving Time" value={`${duration(d.movingHours)} (${pct(100 - d.stoppedPct)})`} />
      <Row label="Stopped Time" value={`${duration(d.stoppedHours)} (${pct(d.stoppedPct)})`} />
      <Row label="Total Time" value={duration(d.totalHours)} />
    </dl>

    <div className="detail-card__weather">
      <span>{d.weather.tempC.toFixed(2)}°C {d.weather.condition}</span>
      <span>Wind: {d.weather.windMs.toFixed(2)} m/s</span>
      <span>Sunset in {duration(d.weather.sunsetInHours)}</span>
      <span>Batt: {d.battery}%</span>
    </div>

    {d.offRoute && <p className="detail-card__issue" role="alert">Attention required: off-route.</p>}
    {footer}
  </aside>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}
