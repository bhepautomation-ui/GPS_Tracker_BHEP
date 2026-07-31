import { Fragment, useMemo, useState } from 'react';
import type { Route, TrackerSnapshot } from '../domain/types';
import { leaderboardRows } from '../domain/leaderboard';
import { ordinal, km, kmh, duration, seenAgo } from '../domain/trackerDetail';

const pct = (v: number) => `${Math.round(v)}%`;
const cpShort = (name: string) => name.split('·').pop()!.trim();
const arrow = (delta: number) => (delta > 0 ? ` ↑${delta}` : delta < 0 ? ` ↓${-delta}` : '');

export function Leaderboard({ trackers, route, onSelect, selectedBib }: {
  trackers: TrackerSnapshot[]; route: Route; onSelect?: (bib: string) => void; selectedBib?: string | null;
}) {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(trackers.map((t) => t.categoryName)))],
    [trackers],
  );
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState<'overview' | 'splits'>('overview');
  const rows = useMemo(
    () => leaderboardRows(trackers, route, category === 'All' ? undefined : category),
    [trackers, route, category],
  );
  const cps = rows[0]?.segments ?? [];

  return <div className="leaderboard" aria-label="Leaderboard">
    <div className="leaderboard__tabs" role="tablist" aria-label="Category">
      {categories.map((c) => (
        <button key={c} role="tab" aria-selected={category === c} className="chip-btn" onClick={() => setCategory(c)}>{c}</button>
      ))}
      <span className="leaderboard__spacer" />
      <button className="chip-btn" aria-pressed={mode === 'overview'} onClick={() => setMode('overview')}>Overview</button>
      <button className="chip-btn" aria-pressed={mode === 'splits'} onClick={() => setMode('splits')}>Splits</button>
    </div>
    {mode === 'splits' ? <div className="leaderboard__scroll">
      <table className="leaderboard__table">
        <thead>
          <tr>
            <th rowSpan={2}>Pos</th><th rowSpan={2}>#</th><th rowSpan={2}>Name</th>
            {cps.map((c) => <th key={c.cpId} colSpan={3} className="leaderboard__cpgroup">{cpShort(c.cpName)}</th>)}
          </tr>
          <tr>{cps.map((c) => <Fragment key={c.cpId}><th>Time</th><th>Seg</th><th>Pos</th></Fragment>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.bib} className={r.bib === selectedBib ? 'is-selected' : undefined}
              onClick={onSelect ? () => onSelect(r.bib) : undefined} style={onSelect ? { cursor: 'pointer' } : undefined}>
              <td className="num">{ordinal(r.position)}</td>
              <td className="num">{r.startNo ?? r.bib}</td>
              <td className="leaderboard__name">{r.name}<small>{r.category}</small></td>
              {r.segments.map((s) => <Fragment key={s.cpId}>
                <td className="num">{s.arrivalClock ? s.arrivalClock.slice(0, 5) : '—'}</td>
                <td className="num">{s.segmentTime ?? '—'}</td>
                <td className="num">{s.position ?? '—'}<span className={s.delta > 0 ? 'up' : s.delta < 0 ? 'down' : ''}>{arrow(s.delta)}</span></td>
              </Fragment>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    : <div className="leaderboard__scroll">
      <table className="leaderboard__table">
        <thead><tr>
          <th>Pos</th><th>#</th><th>Name</th><th>Result</th><th>Cur</th><th>Avg</th><th>Mov</th>
          <th>Distance</th><th>DTF</th><th>To leader</th><th>To next</th>
          <th>Moving</th><th>Idle</th><th>Total</th><th>ETA</th><th>Alt</th><th>Ascent</th><th>CP</th><th>Batt</th><th>Last report</th>
        </tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.bib} className={r.bib === selectedBib ? 'is-selected' : undefined}
              onClick={onSelect ? () => onSelect(r.bib) : undefined} style={onSelect ? { cursor: 'pointer' } : undefined}>
              <td className="num">{ordinal(r.position)}</td>
              <td className="num">{r.startNo ?? r.bib}</td>
              <td className="leaderboard__name">{r.name}<small>{r.category}</small></td>
              <td>{r.result}</td>
              <td className="num">{kmh(r.currentSpeedKmh)}</td>
              <td className="num">{kmh(r.avgSpeedKmh)}</td>
              <td className="num">{kmh(r.avgMovingSpeedKmh)}</td>
              <td className="num">{km(r.distanceKm)} <span className="dim">({pct(r.progressPct)})</span></td>
              <td className="num">{km(r.dtfKm)}</td>
              <td className="num">{r.distanceToLeaderKm == null ? '—' : km(r.distanceToLeaderKm)}</td>
              <td className="num">{r.distanceToNextKm == null ? '—' : km(r.distanceToNextKm)}</td>
              <td className="num">{duration(r.movingHours)} <span className="dim">({pct(100 - (r.idleHours / (r.totalHours || 1)) * 100)})</span></td>
              <td className="num">{duration(r.idleHours)}</td>
              <td className="num">{duration(r.totalHours)}</td>
              <td className="num">~{duration(r.etaFinishHours)}</td>
              <td className="num">{r.altitudeM} m</td>
              <td className="num">{r.ascentM} m</td>
              <td className="num">{r.checkpointsPassed}/{r.checkpointsTotal}</td>
              <td className="num">{r.battery}%</td>
              <td className="num">{seenAgo(r.seenSeconds)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>}
  </div>;
}
