import { IconRadio, IconSatellite } from './icons';

const trackerSections = [
  {
    id: 'rent-trackers',
    title: 'Rent Trackers',
    eyebrow: 'Short-term event fleet',
    copy: 'Rent ready-to-assign GPS units for single events, multi-day races, and field validation runs.',
  },
  {
    id: 'purchase-trackers',
    title: 'Purchase Trackers',
    eyebrow: 'Owned inventory',
    copy: 'Build a permanent tracker fleet for organisers that run recurring events or manage multiple routes.',
  },
  {
    id: 'equipment',
    title: 'Equipment',
    eyebrow: 'Operational kits',
    copy: 'Prepare charging, mounts, labels, spares, and handover equipment around the tracker workflow.',
  },
  {
    id: 'm2m-sim-card',
    title: 'M2M SIM Card',
    eyebrow: 'Connectivity',
    copy: 'Plan SIM cards and device connectivity for live telemetry, roaming, and event-day support.',
  },
];

export function TrackersPage() {
  return <main className="catalog-page">
    <section className="catalog-hero">
      <p className="landing__eyebrow"><i className="sdot sdot--fresh" /> GPS TRACKERS</p>
      <h1>Tracker fleets for live event operations.</h1>
      <p>Choose the hardware path that fits the event: rent units for a race weekend, buy a fleet, or prepare SIM and equipment packages around the map workflow.</p>
    </section>
    <section className="catalog-grid" aria-label="GPS tracker options">
      {trackerSections.map((section) => <article id={section.id} className="catalog-card" key={section.id}>
        <IconSatellite />
        <span>{section.eyebrow}</span>
        <h2>{section.title}</h2>
        <p>{section.copy}</p>
        <a href="/signup">Request access <span>→</span></a>
      </article>)}
    </section>
    <section className="catalog-band" aria-label="Equipment readiness">
      <IconRadio />
      <div>
        <p className="landing__eyebrow">REUSE WITH WORKSPACE</p>
        <h2>Inventory connects back to Organizer Trackers.</h2>
        <p>The public catalog stays lightweight now; the signed-in workspace owns management, templates, SIM cards, and device assignment.</p>
      </div>
    </section>
  </main>;
}
