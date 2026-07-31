import { useEffect, useMemo, useState } from 'react';
import type { TrackerSnapshot } from '../domain/types';
import { useSharedSource } from '../state/sourceContext';
import { demoRoute } from '../simulation/defaultScenario';
import { trackerDetail, km, kmh, duration, ordinal } from '../domain/trackerDetail';

// Participant app shown in a phone frame (CR-004 Increment 7). Reads the shared engine, so the
// emergency button round-trips to Race Control (alert) and the public map (critical marker).
export function ParticipantFrame() {
  const source = useSharedSource();
  const [trackers, setTrackers] = useState<TrackerSnapshot[]>([]);
  const initialBib = new URLSearchParams(window.location.search).get('bib');
  const [bib, setBib] = useState<string | null>(initialBib);
  const [confirming, setConfirming] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!source) return;
    source.start();
    return source.subscribe((frame) => setTrackers(frame.trackers));
  }, [source]);

  const me = useMemo(() => trackers.find((t) => t.bib === bib) ?? trackers[0], [trackers, bib]);
  const detail = me ? trackerDetail(me, trackers, demoRoute) : null;

  const sendEmergency = () => {
    if (!me || !source) return;
    source.triggerIncident('emergency', me.bib);
    setConfirming(false);
    setSent(true);
  };

  return <main className="participant-stage">
    <div className="phone" role="group" aria-label="Participant app preview">
      <div className="phone__notch" />
      <div className="phone__screen">
        <div className="phone__statusbar"><span>9:41</span><span>Meridian Divide</span><span>{me ? `${me.battery}%` : '—'}</span></div>

        {!me ? <p className="participant__empty">Connecting…</p> : <>
          <header className="participant__head">
            <p className="eyebrow">You are</p>
            <select className="participant__pick" value={me.bib} onChange={(e) => { setBib(e.target.value); setSent(false); }} aria-label="Choose participant">
              {trackers.map((t) => <option key={t.bib} value={t.bib}>#{t.startNo ?? t.bib} · {t.name}</option>)}
            </select>
            <p className="participant__cat">{me.categoryName} · <strong>{ordinal(detail!.rank)}</strong> of {detail!.peers}</p>
          </header>

          <div className="participant__progress" aria-label={`Progress ${Math.round(detail!.progressPct)} percent`}>
            <div style={{ width: `${Math.min(100, detail!.progressPct)}%` }} />
          </div>
          <p className="participant__progresslabel">{km(detail!.distanceOnTrackKm)} done · {km(detail!.distanceToGoKm)} to go ({Math.round(detail!.progressPct)}%)</p>

          {detail!.nextCp && <div className="participant__next">
            <span className="eyebrow">Next checkpoint</span>
            <strong>{detail!.nextCp.name}</strong>
            <span>{km(detail!.nextCp.distanceToKm)} · ETA ~{duration(detail!.nextCp.etaHours)}</span>
          </div>}

          <dl className="participant__stats">
            <div><dt>Speed</dt><dd>{kmh(detail!.speedOnTrackKmh)}</dd></div>
            <div><dt>Moving</dt><dd>{duration(detail!.movingHours)}</dd></div>
            <div><dt>Battery</dt><dd>{me.battery}%</dd></div>
          </dl>

          {sent
            ? <div className="participant__sent" role="status"><strong>Emergency sent</strong><span>Organisers have been notified. Stay where you are if it is safe.</span></div>
            : confirming
              ? <div className="participant__confirm">
                  <p>Send a medical emergency to organisers?</p>
                  <div><button className="btn" onClick={() => setConfirming(false)}>Cancel</button>
                    <button className="btn btn--danger" onClick={sendEmergency}>Confirm emergency</button></div>
                </div>
              : <button className="participant__sos" onClick={() => setConfirming(true)}>Emergency · Medical help</button>}

          <p className="participant__note">Demo · your position is simulated</p>
        </>}
      </div>
    </div>
  </main>;
}
