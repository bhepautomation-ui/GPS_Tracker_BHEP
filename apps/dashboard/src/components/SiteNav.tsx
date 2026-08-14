import { IconSatellite } from './icons';
import { useRoutePath } from '../router';
import { useAuth, signOut } from '../lib/auth';

const FEATURE_LINKS = [
  { href: '/#safemap', label: 'SafeMap' },
  { href: '/#leaderboard', label: 'Leaderboard' },
  { href: '/#tracking-map', label: 'Tracking Map' },
];

const TRACKER_LINKS = [
  { href: '/trackers#rent-trackers', label: 'Rent Trackers' },
  { href: '/trackers#purchase-trackers', label: 'Purchase Trackers' },
  { href: '/trackers#equipment', label: 'Equipment' },
  { href: '/trackers#m2m-sim-card', label: 'M2M SIM Card' },
];

/** Persistent top bar on every desktop surface, so a selected menu always has a way back. */
export function SiteNav() {
  const path = useRoutePath();
  const { session, appUser } = useAuth();
  return <nav className="sitenav" aria-label="Main navigation">
    <div className="sitenav__inner">
      <a className="landing__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
      <div className="sitenav__links">
        <NavMenu label="Features" links={FEATURE_LINKS} />
        <NavMenu label="GPS Trackers" links={TRACKER_LINKS} active={path.startsWith('/trackers')} />
        <a className="sitenav__item" href="/events" aria-current={path.startsWith('/events') ? 'page' : undefined}>Live Events</a>
        {session
          ? <details className="sitenav__menu">
            <summary className="sitenav__item">{appUser?.full_name || session.user.email}</summary>
            <div className="sitenav__dropdown">
              <a href="/workspace">Workspace</a>
              <button type="button" onClick={() => signOut()}>Sign out</button>
            </div>
          </details>
          : <details className="sitenav__menu">
            <summary className="sitenav__item">Sign up / Log in</summary>
            <div className="sitenav__dropdown">
              <a href="/signup">Sign up</a>
              <a href="/login">Log in</a>
            </div>
          </details>}
      </div>
    </div>
  </nav>;
}

function NavMenu({ label, links, active = false }: {
  label: string; links: Array<{ href: string; label: string }>; active?: boolean;
}) {
  return <details className="sitenav__menu">
    <summary className="sitenav__item" aria-current={active ? 'page' : undefined}>{label}</summary>
    <div className="sitenav__dropdown">
      {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
    </div>
  </details>;
}
