import { useEffect, useState } from 'react';
import { IconRoute, IconSiren, IconSatellite } from './icons';
import { Leaderboard } from './Leaderboard';
import { demoRoute } from '../simulation/defaultScenario';
import { useSharedSource } from '../state/sourceContext';
import type { TrackerSnapshot } from '../domain/types';

const capabilities = [
  { id: 'tracking-map', icon: IconSatellite, title: 'Tracking Map', copy: 'Monitor participant positions, freshness, and devices in one operational map.' },
  { id: 'leaderboard', icon: IconRoute, title: 'Leaderboard', copy: 'Follow rankings, checkpoint splits, distance to finish, and category movement from the live race frame.' },
  { id: 'safemap', icon: IconSiren, title: 'SafeMap', copy: 'Prioritise emergencies, off-route states, and response actions with a clear Race Control flow.' },
];

export function LandingPage() {
  const source = useSharedSource();
  const [trackers, setTrackers] = useState<TrackerSnapshot[]>([]);
  useEffect(() => {
    if (!source) return;
    return source.subscribe((frame) => setTrackers(frame.trackers));
  }, [source]);

  return <main className="landing">
    <section id="overview" className="landing__hero">
      <div className="landing__copy">
        <p className="landing__eyebrow"><i className="sdot sdot--fresh" /> EVENT OPERATIONS PLATFORM</p>
        <h1>Effortless live tracking<br /><em>for endurance events.</em></h1>
        <p className="landing__lede">Deliver a clear live view for every participant, route, checkpoint, and incident—so your team can make faster decisions from one map.</p>
        <div className="landing__actions"><a className="landing__cta" href="/dashboard">Explore the demo <span>→</span></a><a className="landing__secondary" href="/signup">Create an account</a></div>
        <p className="landing__note">Internal demo · simulated data · no login required</p>
      </div>
      <div className="landing__preview" aria-label="Preview Race Control">
        <div className="preview__top"><span><i className="sdot sdot--fresh" /> LIVE EVENT</span><strong>Jakarta UCC</strong><small>25 participants tracked</small></div>
        <div className="preview__search" aria-label="Search preview map">⌕</div>
        <div className="preview__map-tools" aria-label="Preview map controls"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Center map">⌖</button></div>
        <div className="preview__route"><i /><i /><i /><i /><i /></div>
        <div className="preview__pin preview__pin--one">101</div><div className="preview__pin preview__pin--two">118</div><div className="preview__pin preview__pin--three">204</div>
        <div className="preview__alert"><IconSiren /><span><b>Medical emergency</b><small>BIB 118 · requires attention</small></span></div>
        <div className="preview__stat"><b>22</b><span>online<br />now</span></div>
        <div className="preview__timeline" aria-label="Simulation timeline"><button type="button" aria-label="Pause simulation">Ⅱ</button><b>20×</b><div><span /><i /><i /><i /><i /><i /></div><small>01h 17m 23s</small></div>
      </div>
    </section>

    <section id="features" className="landing__capabilities"><p className="landing__eyebrow">BUILT FOR FIELD OPERATIONS</p><h2>Tracking is more than dots on a map.</h2><div className="landing__grid">{capabilities.map(({ id, icon: Icon, title, copy }) => <article id={id} key={title}><Icon /><h3>{title}</h3><p>{copy}</p></article>)}</div></section>

    <section className="landing__featureband" aria-labelledby="leaderboard-preview-heading">
      <div>
        <p className="landing__eyebrow">LEADERBOARD PREVIEW</p>
        <h2 id="leaderboard-preview-heading">Reusable race intelligence, not a static mockup.</h2>
        <p>The same leaderboard component used inside Race Control can be surfaced as a public-facing product feature.</p>
      </div>
      <div className="landing__leaderboard-preview">
        <Leaderboard trackers={trackers} route={demoRoute} />
      </div>
    </section>

    <section id="operations" className="landing__operation"><div><p className="landing__eyebrow">ONE SOURCE OF TRUTH</p><h2>From a participant’s device to a field decision.</h2></div><ol><li><b>01</b><span>Devices send position and telemetry status.</span></li><li><b>02</b><span>Race Control sees routes, progress, and live exceptions.</span></li><li><b>03</b><span>Staff respond to alerts with a clear audit trail.</span></li></ol></section>

    <footer className="landing__footer"><span>GPS Tracker BHEP</span><span className="landing__footer-links"><a href="#safemap">SafeMap</a><a href="#leaderboard">Leaderboard</a><a href="#tracking-map">Tracking Map</a><a href="/events">Live Events</a></span><span>Internal product demo · 2026</span></footer>
  </main>;
}
